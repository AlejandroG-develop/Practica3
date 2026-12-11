/**
 * Hace un POST con JSON a otro microservicio y devuelve la respuesta parseada.
 * Errores:
 *   - UPSTREAM_TIMEOUT: el servicio no ha respondido a tiempo (504)
 *   - UPSTREAM_ERROR:   el servicio no responde, responde con error o con JSON inválido (502)
 */
async function postJson(url, body, { signal, correlationId } = {}) {

    let response;

    try {
        response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-correlation-id': correlationId
            },
            body: JSON.stringify(body),
            signal
        });
    } catch (err) {
        if (err.name === 'TimeoutError' || err.name === 'AbortError') {
            const error = new Error(`Timeout esperando a ${url}`);
            error.code = 'UPSTREAM_TIMEOUT';
            throw error;
        }
        const error = new Error(`No se puede conectar con ${url}`);
        error.code = 'UPSTREAM_ERROR';
        throw error;
    }

    let json;

    try {
        json = await response.json();
    } catch (err) {
        const error = new Error(`Respuesta no válida de ${url}`);
        error.code = err.name === 'TimeoutError' ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_ERROR';
        throw error;
    }

    if (!response.ok) {
        const detalle = json?.message || json?.error || '';
        const error = new Error(`${url} respondió ${response.status} ${detalle}`.trim());
        error.code = 'UPSTREAM_ERROR';
        throw error;
    }

    return json;
}

module.exports = {
    postJson
};
