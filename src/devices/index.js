// Device registry: one blueprint per device type, each in its own file with
// `key`, `deviceExternalId(gladys)`, `buildDevice(gladys, config)` and
// `sceneTriggers` (the manifest `scene_triggers` keys it fires).

import { healthExport } from './healthExport.js';

export const DEVICE_BLUEPRINTS = [healthExport];

// Every scene trigger key the code fires: each must be declared in the manifest.
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}
