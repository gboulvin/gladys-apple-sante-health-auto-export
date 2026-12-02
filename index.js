// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration.
//
// Role of this file: wire the SDK to the Health Auto Export webhook, the device,
// the scene actions and the widget. The logic lives in src/.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { ACTIONS } from './src/actions.js';
import { normalizeConfig } from './src/config.js';
import { buildDiscoveredDevices } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WEBHOOK_KEY, handleExport } from './src/webhook.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

// Empty until the webhook has received an export (see buildDiscoveredDevices).
async function publishDevices() {
  const devices = buildDiscoveredDevices(gladys, config);
  if (devices.length > 0) await gladys.publishDiscoveredDevices(devices);
}

// Discovery: Gladys asks for the list of devices.
gladys.onScanRequest(async () => {
  await publishDevices();
});

// Health Auto Export posts here, through the Gladys Plus relay. Fire-and-forget:
// the return value is ignored and errors are swallowed by the SDK, so log them.
gladys.onWebhook(WEBHOOK_KEY, async ({ body }) => {
  try {
    await handleExport(gladys, { body, config });
    refreshWidgets(gladys);
  } catch (err) {
    logger.error('Export handling failed', err);
  }
});

// Manifest actions (buttons of the Configuration screen).
for (const [actionKey, handler] of Object.entries(ACTIONS)) {
  gladys.onAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

// Scene actions.
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

// Dashboard widgets.
for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
}

gladys.onConfigUpdated(async (newConfig) => {
  config = normalizeConfig(newConfig);
  await publishDevices();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await publishDevices();
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, siehe Logs der Integration.',
        es: 'La inicialización falló, consulta los registros de la integración.',
      })
      .catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Apple Santé integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
