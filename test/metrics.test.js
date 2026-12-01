import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePayload, METRICS } from '../src/metrics.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig();
const metric = (name, units, data) => ({ data: { metrics: [{ name, units, data }] } });
const valueOf = (payload, key, cfg = config) =>
  parsePayload(payload, cfg).readings.find((r) => r.key === key)?.value;

test('cumulative metrics sum the latest day, whatever the aggregation', () => {
  const payload = metric('step_count', 'count', [
    { date: '2024-05-01 23:00:00 +0200', qty: 900 },
    { date: '2024-05-02 08:00:00 +0200', qty: 1000 },
    { date: '2024-05-02 09:00:00 +0200', qty: 500 },
  ]);
  assert.equal(valueOf(payload, 'steps'), 1500);
});

test('a non-cumulative metric takes the latest point, in any order', () => {
  const payload = metric('resting_heart_rate', 'count/min', [
    { date: '2024-05-02 00:00:00 +0200', qty: 55 },
    { date: '2024-05-01 00:00:00 +0200', qty: 60 },
  ]);
  assert.equal(valueOf(payload, 'resting_heart_rate'), 55);
});

test('units are converted: kJ, miles, pounds', () => {
  const day = '2024-05-02 00:00:00 +0200';
  assert.equal(
    valueOf(metric('active_energy', 'kJ', [{ date: day, qty: 418.4 }]), 'active_energy'),
    100,
  );
  assert.equal(
    valueOf(metric('walking_running_distance', 'mi', [{ date: day, qty: 1 }]), 'distance'),
    1.61,
  );
  assert.equal(
    valueOf(metric('weight_body_mass', 'lb', [{ date: day, qty: 150 }]), 'weight'),
    68.04,
  );
});

test('the heart rate follows heart_rate_mode', () => {
  const payload = metric('heart_rate', 'count/min', [
    { date: '2024-05-02 08:00:00 +0200', Min: 50, Avg: 70, Max: 120 },
  ]);
  assert.equal(valueOf(payload, 'heart_rate'), 70);
  assert.equal(valueOf(payload, 'heart_rate', normalizeConfig({ heart_rate_mode: 'Max' })), 120);
});

test('blood pressure and sleep give their own fields', () => {
  const day = '2024-05-02 08:00:00 +0200';
  const bp = metric('blood_pressure', 'mmHg', [{ date: day, systolic: 120, diastolic: 80 }]);
  assert.equal(valueOf(bp, 'blood_pressure_systolic'), 120);
  assert.equal(valueOf(bp, 'blood_pressure_diastolic'), 80);
  assert.equal(
    valueOf(metric('sleep_analysis', 'hr', [{ date: day, totalSleep: 7.5 }]), 'sleep_hours'),
    7.5,
  );
});

test('garbage is ignored, never thrown', () => {
  const day = '2024-05-02 08:00:00 +0200';
  for (const body of [
    null,
    'not json',
    42,
    {},
    { data: { metrics: 'x' } },
    '{"data":{"metrics":[null]}}',
  ]) {
    assert.deepEqual(parsePayload(body, config), { readings: [], workouts: [] });
  }
  assert.equal(
    valueOf(metric('step_count', 'count', [{ date: day, qty: 'abc' }]), 'steps'),
    undefined,
  );
  assert.equal(
    valueOf(metric('step_count', 'count', [{ date: day, qty: -5 }]), 'steps'),
    undefined,
  );
  assert.equal(valueOf(metric('unknown_metric', 'x', [{ date: day, qty: 1 }]), 'steps'), undefined);
});

test('a JSON text body is parsed, and workouts are normalized', () => {
  const body = JSON.stringify({
    data: {
      workouts: [
        {
          id: 'w1',
          name: 'Running',
          end: '2024-05-02 09:00:00 +0200',
          duration: 1800,
          distance: { qty: 5, units: 'km' },
          activeEnergyBurned: { qty: 300, units: 'kcal' },
        },
      ],
    },
  });
  const { workouts } = parsePayload(body, config);
  assert.deepEqual(workouts, [
    {
      id: 'w1',
      name: 'Running',
      end: '2024-05-02 09:00:00 +0200',
      duration_minutes: 30,
      distance_km: 5,
      energy_kcal: 300,
    },
  ]);
});

test('feature keys are unique', () => {
  assert.equal(new Set(METRICS.map((m) => m.key)).size, METRICS.length);
});
