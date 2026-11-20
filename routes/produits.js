const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
    db.query('SELECT * FROM produits WHERE disponible = TRUE', (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        res.json(results);
    });
});

router.get('/:id', (req, res) => {
    db.query('SELECT * FROM produits WHERE id = ?', [req.params.id], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        if (results.length === 0) return res.status(404).json({ message: 'Produit non trouvé' });
        res.json(results[0]);
    });
});

module.exports = router;