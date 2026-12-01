// -----------------------------------------------------------------------------
// Health Auto Export payload: which metrics we know and how to read them.
//
// The iOS app POSTs `{ "data": { "metrics": [...], "workouts": [...] } }`. A
// metric is `{ name, units, data: [{ date, qty | Avg | systolic... }] }`, with
// `date` like "2024-05-01 08:30:00 +0200".
//
// `key` is the feature key: it is part of the external ids, so it never changes
// (see CLAUDE.md). The units Gladys has no constant for (bpm, kg, kcal) are
// left to the feature name.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES as CATEGORY,
  DEVICE_FEATURE_TYPES as TYPE,
  DEVICE_FEATURE_UNITS as UNIT,
} from '@gladysassistant/integration-sdk';

// Conversions to the unit the feature publishes, keyed by the unit the app says.
const TO_KCAL = { kcal: 1, kj: 1 / 4.184, cal: 1 / 1000 };
const TO_KM = { km: 1, mi: 1.609344, m: 0.001 };
const TO_KG = { kg: 1, lb: 0.45359237, lbs: 0.45359237, g: 0.001 };
const TO_HOURS = { hr: 1, h: 1, min: 1 / 60 };

export const METRICS = [
  {
    key: 'steps',
    name: 'Steps',
    source: 'step_count',
    category: CATEGORY.COUNTER_SENSOR,
    type: TYPE.SENSOR.INTEGER,
    min: 0,
    max: 1000000,
    cumulative: true,
  },
  {
    key: 'active_energy',
    name: 'Active energy (kcal)',
    source: 'active_energy',
    category: CATEGORY.COUNTER_SENSOR,
    type: TYPE.SENSOR.DECIMAL,
    min: 0,
    max: 100000,
    cumulative: true,
    conversions: TO_KCAL,
  },
  {
    key: 'distance',
    name: 'Walking + running distance',
    source: 'walking_running_distance',
    category: CATEGORY.DISTANCE_SENSOR,
    type: TYPE.SENSOR.DECIMAL,
    unit: UNIT.KM,
    min: 0,
    max: 1000,
    cumulative: true,
    conversions: TO_KM,
  },
  {
    key: 'exercise_minutes',
    name: 'Exercise time',
    source: 'apple_exercise_time',
    category: CATEGORY.DURATION,
    type: TYPE.SENSOR.INTEGER,
    unit: UNIT.MINUTES,
    min: 0,
    max: 1440,
    cumulative: true,
  },
  {
    key: 'flights_climbed',
    name: 'Flights climbed',
    source: 'flights_climbed',
    category: CATEGORY.COUNTER_SENSOR,
    type: TYPE.SENSOR.INTEGER,
    min: 0,
    max: 10000,
    cumulative: true,
  },
  {
    key: 'sleep_hours',
    name: 'Sleep (hours)',
    source: 'sleep_analysis',
    fields: ['totalSleep', 'asleep', 'qty'],
    category: CATEGORY.DURATION,
    type: TYPE.SENSOR.DECIMAL,
    unit: UNIT.HOURS,
    min: 0,
    max: 24,
    conversions: TO_HOURS,
  },
  {
    key: 'heart_rate',
    name: 'Heart rate (bpm)',
    source: 'heart_rate',
    // Aggregated exports carry Min / Avg / Max: the `heart_rate_mode` config.
    fields: (config) => [config.heart_rate_mode, 'qty'],
    category: CATEGORY.UNKNOWN,
    type: TYPE.SENSOR.DECIMAL,
    min: 0,
    max: 300,
  },
  {
    key: 'resting_heart_rate',
    name: 'Resting heart rate (bpm)',
    source: 'resting_heart_rate',
    category: CATEGORY.UNKNOWN,
    type: TYPE.SENSOR.DECIMAL,
    min: 0,
    max: 300,
  },
  {
    key: 'blood_oxygen',
    name: 'Blood oxygen',
    source: 'blood_oxygen_saturation',
    category: CATEGORY.UNKNOWN,
    type: TYPE.SENSOR.DECIMAL,
    unit: UNIT.PERCENT,
    min: 0,
    max: 100,
  },
  {
    key: 'respiratory_rate',
    name: 'Respiratory rate (breaths/min)',
    source: 'respiratory_rate',
    category: CATEGORY.UNKNOWN,
    type: TYPE.SENSOR.DECIMAL,
    min: 0,
    max: 100,
  },
  {
    key: 'weight',
    name: 'Weight (kg)',
    source: 'weight_body_mass',
    category: CATEGORY.UNKNOWN,
    type: TYPE.SENSOR.DECIMAL,
    min: 0,
    max: 500,
    conversions: TO_KG,
  },
  {
    key: 'body_fat',
    name: 'Body fat',
    source: 'body_fat_percentage',
    category: CATEGORY.UNKNOWN,
    type: TYPE.SENSOR.DECIMAL,
    unit: UNIT.PERCENT,
    min: 0,
    max: 100,
  },
  {
    key: 'blood_pressure_systolic',
    name: 'Systolic blood pressure (mmHg)',
    source: 'blood_pressure',
    fields: ['systolic'],
    category: CATEGORY.UNKNOWN,
    type: TYPE.SENSOR.DECIMAL,
    min: 0,
    max: 300,
  },
  {
    key: 'blood_pressure_diastolic',
    name: 'Diastolic blood pressure (mmHg)',
    source: 'blood_pressure',
    fields: ['diastolic'],
    category: CATEGORY.UNKNOWN,
    type: TYPE.SENSOR.DECIMAL,
    min: 0,
    max: 300,
  },
];

export const METRIC_KEYS = METRICS.map((metric) => metric.key);

const round = (value) => Math.round(value * 100) / 100;

function convert(value, units, conversions) {
  if (!conversions || typeof units !== 'string') return value;
  const factor = conversions[units.trim().toLowerCase()];
  return factor === undefined ? value : value * factor;
}

function toNumber(value) {
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  return typeof number === 'number' && Number.isFinite(number) ? number : undefined;
}

// First usable numeric field of a data point, in the order of `fields`.
function readPoint(point, fields) {
  if (point === null || typeof point !== 'object') return undefined;
  for (const field of fields) {
    const value = toNumber(point[field]);
    if (value !== undefined) return value;
  }
  return undefined;
}

/**
 * Reduce the data points of one metric to ONE value.
 * A cumulative metric (steps...) sums the points of the latest day, so an
 * export aggregated by hour or minute still gives the day total; any other
 * metric takes the latest point. Dates sort as text within one time zone.
 * @returns {{ value: number, date: string } | undefined}
 */
export function reduceMetric(definition, metric, config) {
  const fields =
    typeof definition.fields === 'function'
      ? definition.fields(config)
      : (definition.fields ?? ['qty']);
  const points = (Array.isArray(metric.data) ? metric.data : [])
    .map((point) => ({ date: String(point?.date ?? ''), value: readPoint(point, fields) }))
    .filter((point) => point.value !== undefined)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (points.length === 0) return undefined;
  const latest = points.at(-1);
  let value = latest.value;
  if (definition.cumulative) {
    const day = latest.date.slice(0, 10);
    value = points.filter((p) => p.date.slice(0, 10) === day).reduce((sum, p) => sum + p.value, 0);
  }
  value = round(convert(value, metric.units, definition.conversions));
  // A value outside the feature range is a corrupt export, not a measure.
  if (value < definition.min || value > definition.max) return undefined;
  return { value, date: latest.date };
}

function quantity(field, conversions) {
  const qty = toNumber(field?.qty);
  return qty === undefined ? null : round(convert(qty, field.units, conversions));
}

/**
 * Parse a Health Auto Export body (object or JSON text).
 * Never throws: whatever is not understood is ignored.
 * @returns {{ readings: Array<{key, value, date}>, workouts: Array<object> }}
 */
export function parsePayload(body, config) {
  let payload = body;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch {
      return { readings: [], workouts: [] };
    }
  }
  const data = payload?.data ?? {};
  const metrics = Array.isArray(data.metrics) ? data.metrics : [];
  const readings = [];
  for (const metric of metrics) {
    for (const definition of METRICS.filter((d) => d.source === metric?.name)) {
      const reading = reduceMetric(definition, metric, config);
      if (reading) readings.push({ key: definition.key, ...reading });
    }
  }
  const workouts = (Array.isArray(data.workouts) ? data.workouts : [])
    .filter((workout) => workout && typeof workout === 'object')
    .map((workout) => ({
      id: String(workout.id ?? `${workout.name}|${workout.start}`),
      name: String(workout.name ?? 'Workout'),
      end: String(workout.end ?? workout.start ?? ''),
      duration_minutes:
        toNumber(workout.duration) === undefined ? null : round(toNumber(workout.duration) / 60),
      distance_km: quantity(workout.distance, TO_KM),
      energy_kcal: quantity(workout.activeEnergyBurned, TO_KCAL),
    }));
  return { readings, workouts };
}
