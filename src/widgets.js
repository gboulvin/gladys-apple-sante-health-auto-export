// Dashboard widget: the day at a glance, on live device tiles.

import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { healthExport } from './devices/healthExport.js';
import { sync } from './state.js';

export const HEALTH_SUMMARY_WIDGET = 'health_summary';

// Metrics shown as live tiles, with their label and icon.
const TILES = [
  {
    key: 'steps',
    icon: 'activity',
    label: { en: 'Steps', fr: 'Pas', de: 'Schritte', es: 'Pasos' },
  },
  {
    key: 'heart_rate',
    icon: 'heart',
    label: {
      en: 'Heart rate',
      fr: 'Rythme cardiaque',
      de: 'Herzfrequenz',
      es: 'Frecuencia cardíaca',
    },
  },
  {
    key: 'sleep_hours',
    icon: 'moon',
    label: { en: 'Sleep (h)', fr: 'Sommeil (h)', de: 'Schlaf (h)', es: 'Sueño (h)' },
  },
  {
    key: 'weight',
    icon: 'scale',
    label: { en: 'Weight (kg)', fr: 'Poids (kg)', de: 'Gewicht (kg)', es: 'Peso (kg)' },
  },
];

export const WIDGETS = {
  [HEALTH_SUMMARY_WIDGET]: {
    async get(gladys) {
      return {
        // The tiles are live; only the sync row below needs a refresh.
        ttl_seconds: 300,
        components: [
          ...TILES.map(({ key, icon, label }) => ({
            type: 'value',
            label,
            icon,
            device_feature: healthExport.featureExternalId(gladys, key),
          })),
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'Last export',
                  fr: 'Dernier export',
                  de: 'Letzter Export',
                  es: 'Última exportación',
                },
                icon: 'refresh-cw',
                value: sync.receivedAt
                  ? sync.receivedAt.toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
                  : { en: 'None yet', fr: 'Aucun', de: 'Noch keiner', es: 'Ninguna aún' },
                color: sync.receivedAt ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
        ],
      };
    },
  },
};

/** Nudge the core to re-pull the widgets now (fire-and-forget, rate-limited). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
