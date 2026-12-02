// Device registry: one blueprint per device type, each in its own file with
// `key`, `deviceExternalId(gladys)`, `buildDevice(gladys, config)` and
// `sceneTriggers` (the manifest `scene_triggers` keys it fires).

import { healthExport } from './healthExport.js';
import { sync } from '../state.js';

export const DEVICE_BLUEPRINTS = [healthExport];

// Every scene trigger key the code fires: each must be declared in the manifest.
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

// Nothing is offered before a first export has reached the webhook: the user
// then knows the chain works, and is not surprised by an empty device.
export function buildDiscoveredDevices(gladys, config) {
  if (!sync.receivedAt) return [];
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}
