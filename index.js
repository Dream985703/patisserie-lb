const express = require('express');
const cors = require('cors');

const produitsRoutes = require('./routes/produits');
const reservationsRoutes = require('./routes/reservations');

const app = express();
app.use(cors(process.env.FRONT_URL ? { origin: process.env.FRONT_URL } : undefined));
app.use(express.json());

app.use('/api/produits', produitsRoutes);
app.use('/api/reservations', reservationsRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});