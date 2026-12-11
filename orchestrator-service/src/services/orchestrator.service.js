const { randomUUID } = require('crypto');

const acquisitionService = require('./acquisition.service');
const predictionService = require('./prediction.service');

const REQUEST_TIMEOUT_MS = Number(process.env.REQUEST_TIMEOUT_MS) || 15000;

/**
 * Ejecuta el flujo completo:
 *   1. POST acquisition-service/samples  -> { dataId, features }
 *   2. POST prediction-service/predictions con las features y meta.dataId
 *   3. Devuelve una respuesta compacta para el frontend
 */
async function execute() {

    // Id para trazar la ejecución en los logs de todos los servicios
    const correlationId = randomUUID();

    // Límite de tiempo para el flujo completo
    const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
    const options = { signal, correlationId };

    console.log(`[${correlationId}] Solicitando muestra a acquisition-service`);
    const sample = await acquisitionService.requestSample(options);

    console.log(`[${correlationId}] Solicitando predicción para dataId=${sample.dataId}`);
    const prediction = await predictionService.requestPrediction(
        sample.features,
        {
            featureCount: sample.featureCount ?? sample.features.length,
            dataId: sample.dataId,
            source: 'orchestrator',
            correlationId
        },
        options
    );

    console.log(`[${correlationId}] Predicción ${prediction.predictionId} = ${prediction.prediction}`);

    return {
        dataId: sample.dataId,
        predictionId: prediction.predictionId,
        prediction: prediction.prediction,
        timestamp: prediction.timestamp
    };
}

module.exports = {
    execute
};
