// -----------------------------------------------------------------------------
// Device: the Apple Santé data of the user, filled by the Health Auto Export
// webhook (see src/webhook.js). One read-only sensor feature per known metric.
// -----------------------------------------------------------------------------

import { METRICS } from '../metrics.js';

const DEVICE_TYPE = 'health-export';
// One export source per Gladys: the id is fixed and must never change.
const PLATFORM_DEVICE_ID = 'health-auto-export';

export const SCENE_TRIGGERS = {
  METRIC_UPDATED: 'metric_updated',
  WORKOUT_FINISHED: 'workout_finished',
};

export const healthExport = {
  key: DEVICE_TYPE,
  sceneTriggers: Object.values(SCENE_TRIGGERS),

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  featureExternalId(gladys, metricKey) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).feature(metricKey);
  },

  buildDevice(gladys, config = {}) {
    const lang = config.language ?? 'fr';
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Apple Santé',
      external_id: ids.device,
      // Data is pushed by the webhook: Gladys never polls.
      should_poll: false,
      features: METRICS.map((metric) => ({
        name: metric.names[lang] ?? metric.names.en,
        external_id: ids.feature(metric.key),
        category: metric.category,
        type: metric.type,
        ...(metric.unit ? { unit: metric.unit } : {}),
        min: metric.min,
        max: metric.max,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      })),
    };
  },
};
