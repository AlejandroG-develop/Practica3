const { postJson } = require('./http.service');

const ACQUISITION_URL = process.env.ACQUISITION_URL;

/**
 * Pide a acquisition-service una muestra nueva.
 * Devuelve { dataId, features, featureCount, createdAt }.
 */
async function requestSample(options) {

    const sample = await postJson(`${ACQUISITION_URL}/samples`, {}, options);

    if (!sample?.dataId || !Array.isArray(sample.features)) {
        const error = new Error('acquisition-service devolvió una muestra inválida');
        error.code = 'UPSTREAM_ERROR';
        throw error;
    }

    return sample;
}

module.exports = {
    requestSample
};
