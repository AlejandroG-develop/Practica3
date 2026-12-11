const orchestratorService = require('../services/orchestrator.service');

function health(req, res) {

    res.status(200).json({
        status: 'ok',
        service: 'orchestrator-service'
    });
}

async function createExecution(req, res) {

    try {

        const result = await orchestratorService.execute();

        res.status(200).json(result);

    } catch (error) {

        console.error(error);

        // Códigos de error del contrato
        switch (error.code) {
            case 'UPSTREAM_TIMEOUT':
                return res.status(504).json({ message: error.message });
            case 'UPSTREAM_ERROR':
                return res.status(502).json({ message: error.message });
            default:
                return res.status(500).json({
                    message: 'Internal server error'
                });
        }
    }
}

module.exports = {
    health,
    createExecution
};
