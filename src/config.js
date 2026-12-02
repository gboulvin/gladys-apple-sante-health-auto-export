// Defaults mirror the `default` values of the manifest `config_schema`.
export const DEFAULT_CONFIG = {
  // Which of the Min / Avg / Max heart rate of an aggregated export is kept.
  heart_rate_mode: 'Avg',
  // Language of the sensor names (the SDK takes plain strings for features).
  language: 'fr',
};

export const LANGUAGES = ['en', 'fr', 'de', 'es'];

const HEART_RATE_MODES = ['Min', 'Avg', 'Max'];

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    heart_rate_mode: HEART_RATE_MODES.includes(raw.heart_rate_mode)
      ? raw.heart_rate_mode
      : DEFAULT_CONFIG.heart_rate_mode,
    language: LANGUAGES.includes(raw.language) ? raw.language : DEFAULT_CONFIG.language,
  };
}
