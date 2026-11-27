const predictionService = require("../services/prediction.service");
const predictionStorage = require("../services/predictionStorage.service");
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
// Medir el tiempo que tarda el modelo
const inicio = performance.now();
const prediccion =
await predictionService.predict(features);
const latencyMs = performance.now() - inicio;
// Guardar la predicción en la base de datos
const guardada = await predictionStorage.guardarPrediccion({
dataId: meta?.dataId ?? null,
features,
prediction: prediccion,
meta: {
featureCount: features.length,
source: meta?.source ?? "api"
},
latencyMs
});
res.json({
id: guardada._id,
prediction: prediccion
});
} catch (error) {
console.error(error);
res.status(error.status || 500).json({
error: error.status === 400
? error.message
: "Error al ejecutar la predicción"
});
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
getFeatures,
predict,
getPredictions,
getPredictionById
};
