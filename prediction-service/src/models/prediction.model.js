'use strict';

const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PredictionSchema = new Schema({
    // ID del dato origen para trazabilidad (meta.dataId)
    dataId: { type: String, default: null },
    // Features usadas para la predicción
    features: { type: [Number], required: true },
    // Resultado del modelo
    prediction: { type: Number, required: true },
    // Información adicional de metadatos
    meta: {
        featureCount: { type: Number, required: true },
        source: { type: String, default: "api" },
        // Id para trazar la petición entre servicios
        correlationId: { type: String, default: null }
    },
    // Info técnica útil
    latencyMs: { type: Number, required: true }
}, {
    // Añade createdAt y updatedAt automáticamente
    timestamps: true
});

module.exports = mongoose.model("Prediction", PredictionSchema);
