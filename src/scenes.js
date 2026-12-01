// Scene actions, keyed like the manifest `scene_actions`. Triggers need no
// handler: src/webhook.js fires them. An action never fires a scene event
// (a scene bound to it would loop).

import { METRIC_KEYS } from './metrics.js';
import { lastValues } from './state.js';

export const SCENE_ACTIONS = {
  // Read the last value an export gave for a metric, for the next actions.
  async get_metric(gladys, { fields }) {
    if (!METRIC_KEYS.includes(fields.metric)) {
      throw new Error(`Unknown metric: ${fields.metric}`);
    }
    const last = lastValues.get(fields.metric);
    return {
      available: last !== undefined,
      value: last?.value ?? 0,
      measured_at: last?.date ?? '',
    };
  },
};
