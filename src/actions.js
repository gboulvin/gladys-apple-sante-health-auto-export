// Manifest `actions`: buttons of the Configuration screen. The message is
// shown under the button. It never carries the webhook URL (the secret).

import { buildDiscoveredDevices } from './devices/index.js';
import { sync } from './state.js';

export const ACTIONS = {
  async check_webhook(gladys, { config } = {}) {
    const { available, webhooks } = await gladys.getWebhooks();
    if (!available || webhooks.length === 0) {
      return {
        en: 'No Gladys Plus webhook yet: paste your Gladys Plus Open API key in the webhooks block above.',
        fr: "Pas encore de webhook Gladys Plus : collez votre clé d'API ouverte Gladys Plus dans le bloc des webhooks ci-dessus.",
        de: 'Noch kein Gladys-Plus-Webhook: Füge deinen Gladys-Plus-Open-API-Schlüssel im Webhook-Block oben ein.',
        es: 'Aún no hay webhook de Gladys Plus: pega tu clave de API abierta de Gladys Plus en el bloque de webhooks de arriba.',
      };
    }
    if (!sync.receivedAt) {
      return {
        en: 'The webhook is ready, but no export has arrived yet. Run the automation in Health Auto Export: the device appears once data arrives.',
        fr: "Le webhook est prêt, mais aucun export n'est encore arrivé. Lancez l'automatisation dans Health Auto Export : l'appareil apparaît dès l'arrivée des données.",
        de: 'Der Webhook ist bereit, aber es ist noch kein Export angekommen. Starte die Automatisierung in Health Auto Export: das Gerät erscheint, sobald Daten ankommen.',
        es: 'El webhook está listo, pero aún no ha llegado ninguna exportación. Ejecuta la automatización en Health Auto Export: el dispositivo aparece cuando llegan datos.',
      };
    }
    // Verified: offer the device in the discovered devices (idempotent).
    await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
    const when = sync.receivedAt.toISOString();
    return {
      en: `The webhook works: last export received on ${when}. The Apple Santé device is now in the discovered devices.`,
      fr: `Le webhook fonctionne : dernier export reçu le ${when}. L'appareil Apple Santé est maintenant dans les appareils découverts.`,
      de: `Der Webhook funktioniert: letzter Export empfangen am ${when}. Das Gerät Apple Santé ist jetzt unter den gefundenen Geräten.`,
      es: `El webhook funciona: última exportación recibida el ${when}. El dispositivo Apple Santé ya está en los dispositivos descubiertos.`,
    };
  },
};
