'use strict';

const Prediction = require("../models/prediction.model");

// Guardar una predicción en la base de datos
async function guardarPrediccion(datosPrediccion) {
    try {
        const prediction = new Prediction(datosPrediccion);
        return await prediction.save();
    } catch (err) {
        throw new Error(`Error al guardar la predicción: ${err}`);
    }
}

// Obtener todas las predicciones (las más recientes primero)
async function obtenerPredicciones() {
    try {
        return await Prediction.find().sort({ createdAt: -1 });
    } catch (err) {
        throw new Error(`Error al obtener las predicciones: ${err}`);
    }
}

// Obtener una predicción por su id
async function obtenerPrediccionPorId(id) {
    try {
        return await Prediction.findById(id);
    } catch (err) {
        throw new Error(`Error al obtener la predicción: ${err}`);
    }
}

module.exports = {
    guardarPrediccion,
    obtenerPredicciones,
    obtenerPrediccionPorId
};
