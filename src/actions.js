// Manifest `actions`: buttons of the Configuration screen. The message is
// shown under the button. It never carries the webhook URL (the secret).

import { sync } from './state.js';

export const ACTIONS = {
  async check_webhook(gladys) {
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
        en: 'The webhook is ready, but no export has arrived yet. Run the automation in Health Auto Export.',
        fr: "Le webhook est prêt, mais aucun export n'est encore arrivé. Lancez l'automatisation dans Health Auto Export.",
        de: 'Der Webhook ist bereit, aber es ist noch kein Export angekommen. Starte die Automatisierung in Health Auto Export.',
        es: 'El webhook está listo, pero aún no ha llegado ninguna exportación. Ejecuta la automatización en Health Auto Export.',
      };
    }
    const when = sync.receivedAt.toISOString();
    return {
      en: `The webhook works: last export received on ${when}.`,
      fr: `Le webhook fonctionne : dernier export reçu le ${when}.`,
      de: `Der Webhook funktioniert: letzter Export empfangen am ${when}.`,
      es: `El webhook funciona: última exportación recibida el ${when}.`,
    };
  },
};
