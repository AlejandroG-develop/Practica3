const express = require('express');
const controller = require('../controllers/orchestrator.controller');

const router = express.Router();

// Comprobar el estado del orquestador
router.get('/health', controller.health);

module.exports = router;
