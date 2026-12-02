// -----------------------------------------------------------------------------
// The Health Auto Export webhook, relayed by Gladys Plus (manifest `webhooks`).
// Whoever knows the URL can post: the URL is the secret, so never log it.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { parsePayload } from './metrics.js';
import { healthExport, SCENE_TRIGGERS } from './devices/healthExport.js';
import { buildDiscoveredDevices } from './devices/index.js';
import { lastValues, rememberWorkout, sync } from './state.js';

const logger = createLogger({ name: 'webhook' });

export const WEBHOOK_KEY = 'health_export';

/**
 * Handle one export: publish the states, then fire the scene triggers.
 * @returns {Promise<{ readings: number, workouts: number }>}
 */
export async function handleExport(gladys, { body, config }) {
  const { readings, workouts } = parsePayload(body, config);
  const firstExport = !sync.receivedAt;
  sync.receivedAt = new Date();
  // The webhook is proven to work: offer the device, before the states.
  if (firstExport) await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));

  if (readings.length > 0) {
    await gladys.publishStates(
      readings.map(({ key, value }) => ({
        device_feature_external_id: healthExport.featureExternalId(gladys, key),
        state: value,
      })),
    );
  }
  for (const { key, value, date } of readings) {
    lastValues.set(key, { value, date });
    await gladys.publishSceneEvent(SCENE_TRIGGERS.METRIC_UPDATED, { metric: key, value });
  }

  const fresh = workouts.filter((workout) => rememberWorkout(workout.id));
  for (const data of fresh) {
    await gladys.publishSceneEvent(SCENE_TRIGGERS.WORKOUT_FINISHED, {
      workout: data.name,
      duration_minutes: data.duration_minutes,
      distance_km: data.distance_km,
      energy_kcal: data.energy_kcal,
    });
  }
  logger.info(`Export received: ${readings.length} metric(s), ${fresh.length} new workout(s)`);
  return { readings: readings.length, workouts: fresh.length };
}
