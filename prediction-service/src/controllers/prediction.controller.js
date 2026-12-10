const predictionService = require("../services/prediction.service");
const predictionStorage = require("../services/predictionStorage.service");

// Comprobar que el servicio está en funcionamiento
function health(req, res) {
    res.status(200).json({
        status: "ok",
        service: "prediction-service"
    });
}

// Comprobar que el modelo está cargado y se pueden hacer predicciones
function ready(req, res) {
    const modelVersion = predictionService.getModelVersion();

    if (predictionService.isReady()) {
        return res.status(200).json({ ready: true, modelVersion });
    }

    res.status(503).json({
        ready: false,
        modelVersion,
        message: "Model is not ready"
    });
}

// Consultar características
function getFeatures(req, res) {
    res.json({
        features: predictionService.getFeatures()
    });
}

// Procesar petición de predicción y guardarla en MongoDB
async function predict(req, res) {
    try {
        const { features, meta } = req.body || {};

        // featureCount (opcional) debe coincidir con el número de features del modelo
        if (
            meta?.featureCount !== undefined &&
            meta.featureCount !== predictionService.getFeatures().length
        ) {
            return res.status(400).json({
                error: `featureCount debe ser ${predictionService.getFeatures().length}`
            });
        }

        // Medir el tiempo que tarda el modelo
        const inicio = performance.now();
        const prediccion = await predictionService.predict(features);
        const latencyMs = Math.round(performance.now() - inicio);

        // Guardar la predicción en la base de datos
        const guardada = await predictionStorage.guardarPrediccion({
            dataId: meta?.dataId ?? null,
            features,
            prediction: prediccion,
            meta: {
                featureCount: features.length,
                source: meta?.source ?? "api",
                correlationId: meta?.correlationId ?? null
            },
            latencyMs
        });

        res.status(201).json({
            predictionId: guardada._id,
            prediction: prediccion,
            timestamp: guardada.createdAt,
            latencyMs
        });
    } catch (error) {
        console.error(error);

        if (error.status === 400 || error.status === 503) {
            return res.status(error.status).json({ error: error.message });
        }

        res.status(500).json({ error: "Error al ejecutar la predicción" });
    }
}

// Listar todas las predicciones guardadas
async function getPredictions(req, res) {
    try {
        const predicciones = await predictionStorage.obtenerPredicciones();
        res.json({ predictions: predicciones });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
}

// Obtener una predicción guardada por su id
async function getPredictionById(req, res) {
    try {
        const prediccion = await predictionStorage.obtenerPrediccionPorId(req.params.id);

        if (!prediccion) {
            return res.status(404).json({ error: "La predicción no existe" });
        }

        res.json({ prediction: prediccion });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
}

module.exports = {
    health,
    ready,
    getFeatures,
    predict,
    getPredictions,
    getPredictionById
};
