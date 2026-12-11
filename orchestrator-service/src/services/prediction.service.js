const { postJson } = require('./http.service');

const PREDICTION_URL = process.env.PREDICTION_URL;

/**
 * Pide a prediction-service una predicción para las features dadas.
 * Devuelve { predictionId, prediction, timestamp, latencyMs }.
 */
async function requestPrediction(features, meta, options) {

    const body = {
        features,
        meta
    };

    const result = await postJson(`${PREDICTION_URL}/predictions`, body, options);

    if (!result?.predictionId || typeof result.prediction !== 'number') {
        const error = new Error('prediction-service devolvió una predicción inválida');
        error.code = 'UPSTREAM_ERROR';
        throw error;
    }

    return result;
}

module.exports = {
    requestPrediction
};
