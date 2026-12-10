require('dotenv').config();

const app = require('./src/app');

const PORT = process.env.PORT || 8080;

// Arrancar el servidor HTTP
app.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
});
