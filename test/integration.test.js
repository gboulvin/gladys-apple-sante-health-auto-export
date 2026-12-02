import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { handleExport } from '../src/webhook.js';
import { ACTIONS } from '../src/actions.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { HEALTH_SUMMARY_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { lastValues, seenWorkouts, sync } from '../src/state.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();

const body = {
  data: {
    metrics: [
      {
        name: 'step_count',
        units: 'count',
        data: [{ date: '2024-05-02 08:00:00 +0200', qty: 4200 }],
      },
      {
        name: 'weight_body_mass',
        units: 'kg',
        data: [{ date: '2024-05-02 07:00:00 +0200', qty: 70.5 }],
      },
    ],
    workouts: [{ id: 'w1', name: 'Running', end: '2024-05-02 09:00:00 +0200', duration: 600 }],
  },
};

function reset() {
  lastValues.clear();
  seenWorkouts.clear();
  sync.receivedAt = null;
}

test('the device is accepted by the fake Gladys, with every mandatory feature field', async () => {
  reset();
  sync.receivedAt = new Date();
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const f of device.features) {
      for (const field of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(f[field], undefined, `${f.external_id}: ${field}`);
      }
    }
  }
});

test('an export publishes the states and fires one metric event each, then the workout once', async () => {
  reset();
  const gladys = createFakeGladys();
  const first = await handleExport(gladys, { body, config });
  assert.deepEqual(first, { readings: 2, workouts: 1 });
  assert.equal(gladys.fake.states.length, 2);
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.deepEqual(keys, ['metric_updated', 'metric_updated', 'workout_finished']);
  assert.deepEqual(gladys.fake.sceneEvents[0].data, { metric: 'steps', value: 4200 });
  assert.equal(gladys.fake.sceneEvents[2].data.workout, 'Running');

  // HAE resends: the metrics are republished, the known workout is not.
  const second = await handleExport(gladys, { body, config });
  assert.deepEqual(second, { readings: 2, workouts: 0 });
  assert.equal(gladys.fake.sceneEvents.filter((e) => e.key === 'workout_finished').length, 1);
});

test('every fired event is declared in the manifest with the data it carries', async () => {
  reset();
  const gladys = createFakeGladys();
  await handleExport(gladys, { body, config });
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((t) => t.key === key);
    assert.ok(trigger, `${key} declared`);
    const variables = trigger.variables.map((v) => v.key);
    for (const k of Object.keys(data)) assert.ok(variables.includes(k), `${key}.${k}`);
  }
});

test('a garbage export publishes nothing', async () => {
  reset();
  const gladys = createFakeGladys();
  assert.deepEqual(await handleExport(gladys, { body: 'nope', config }), {
    readings: 0,
    workouts: 0,
  });
  assert.equal(gladys.fake.states.length, 0);
});

test('get_metric returns the last value, or says it is unknown', async () => {
  reset();
  const gladys = createFakeGladys();
  assert.deepEqual(await SCENE_ACTIONS.get_metric(gladys, { fields: { metric: 'steps' } }), {
    available: false,
    value: 0,
    measured_at: '',
  });
  await handleExport(gladys, { body, config });
  const out = await SCENE_ACTIONS.get_metric(gladys, { fields: { metric: 'steps' } });
  assert.deepEqual(out, { available: true, value: 4200, measured_at: '2024-05-02 08:00:00 +0200' });
  const events = gladys.fake.sceneEvents.length;
  await SCENE_ACTIONS.get_metric(gladys, { fields: { metric: 'steps' } });
  assert.equal(gladys.fake.sceneEvents.length, events, 'an action never fires an event');
  await assert.rejects(SCENE_ACTIONS.get_metric(gladys, { fields: { metric: 'nope' } }));
});

test('check_webhook tells the three states, without leaking the URL', async () => {
  reset();
  const none = createFakeGladys();
  assert.match((await ACTIONS.check_webhook(none)).en, /No Gladys Plus webhook/);

  const url = 'https://plus.example/secret-token';
  const ready = createFakeGladys({
    webhooks: {
      available: true,
      webhooks: [{ key: 'health_export', mode: 'fire_and_forget', url }],
    },
  });
  assert.match((await ACTIONS.check_webhook(ready)).en, /no export has arrived/);
  sync.receivedAt = new Date('2024-05-02T08:00:00Z');
  const message = await ACTIONS.check_webhook(ready);
  assert.match(message.en, /2024-05-02/);
  assert.ok(!JSON.stringify(message).includes('secret-token'));
  // Verified: the device is now offered.
  assert.equal(ready.fake.discoveredDevices?.length ?? 0, 1);
});

test('the widget content is valid and its tiles are published features', async () => {
  reset();
  const gladys = createFakeGladys();
  const content = await WIDGETS[HEALTH_SUMMARY_WIDGET].get(gladys, { config });
  assert.deepEqual(validateWidgetContent(content), []);
  sync.receivedAt = new Date(); // the device is offered only once data has arrived
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = content.components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) assert.ok(featureIds.has(tile.device_feature));

  assert.deepEqual(
    validateWidgetContent(await WIDGETS[HEALTH_SUMMARY_WIDGET].get(gladys, { config })),
    [],
  );
  refreshWidgets(gladys);
  assert.ok(gladys.fake.widgetRefreshes.length >= 1);
});

test('config defaults mirror the manifest and bad values fall back', () => {
  for (const field of manifest.config_schema.filter((f) => f.default !== undefined)) {
    assert.equal(config[field.key], field.default);
  }
  assert.equal(normalizeConfig({ heart_rate_mode: 'x' }).heart_rate_mode, 'Avg');
});

test('no device is offered before the webhook has received an export', async () => {
  reset();
  assert.deepEqual(buildDiscoveredDevices(createFakeGladys(), config), []);

  const gladys = createFakeGladys();
  await handleExport(gladys, { body, config });
  assert.equal(gladys.fake.discoveredDevices.length, 1, 'offered by the first export');
});

test('sensor names follow the language option, English as the fallback', () => {
  reset();
  sync.receivedAt = new Date();
  const gladys = createFakeGladys();
  const nameOf = (language) =>
    buildDiscoveredDevices(gladys, normalizeConfig({ language }))[0].features[0].name;
  assert.equal(nameOf('fr'), 'Pas');
  assert.equal(nameOf('de'), 'Schritte');
  assert.equal(nameOf('es'), 'Pasos');
  assert.equal(nameOf('en'), 'Steps');
  assert.equal(nameOf('xx'), 'Pas', 'unknown language falls back to the default');
});
