require('dotenv').config();
const express = require('express');
const cors = require('cors');

const db = require('./db');
const { limiteGenerale } = require('./securite');
const produitsRoutes = require('./routes/produits');
const reservationsRoutes = require('./routes/reservations');
const contactsRoutes = require('./routes/contacts');
const adminRoutes = require('./routes/admin');

// Crée les tables ajoutées après coup si la base existe déjà.
const TABLES = [
    `CREATE TABLE IF NOT EXISTS admins (
        id INT NOT NULL AUTO_INCREMENT,
        identifiant VARCHAR(50) NOT NULL UNIQUE,
        mot_de_passe_hash VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
    )`,
    `CREATE TABLE IF NOT EXISTS contacts (
        id INT NOT NULL AUTO_INCREMENT,
        nom VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
    )`,
];
for (const sql of TABLES) {
    db.query(sql, (err) => { if (err) console.error('Création de table impossible :', err.message); });
}

const app = express();
app.disable('x-powered-by');
app.use(cors(process.env.FRONT_URL ? { origin: process.env.FRONT_URL } : undefined));
app.use(express.json({ limit: '100kb' }));
app.use('/api', limiteGenerale);

app.use('/api/produits', produitsRoutes);
app.use('/api/reservations', reservationsRoutes);
app.use('/api/contacts', contactsRoutes);
app.use('/api/admin', adminRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});
