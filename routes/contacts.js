const express = require('express');
const router = express.Router();
const db = require('../db');
const { emailValide } = require('../validation');
const { limiteFormulaires } = require('../securite');

// Formulaire de contact public.
router.post('/', limiteFormulaires, (req, res) => {
    const { nom, email, message } = req.body || {};

    if (typeof nom !== 'string' || nom.trim() === '' || nom.length > 100) {
        return res.status(400).json({ error: 'Le nom est obligatoire (100 caractères max).' });
    }
    if (!emailValide(email)) {
        return res.status(400).json({ error: "L'adresse email n'est pas valide." });
    }
    if (typeof message !== 'string' || message.trim() === '' || message.length > 2000) {
        return res.status(400).json({ error: 'Le message est obligatoire (2000 caractères max).' });
    }

    db.query(
        'INSERT INTO contacts (nom, email, message) VALUES (?, ?, ?)',
        [nom.trim(), email.trim(), message.trim()],
        (err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Erreur serveur' });
            }
            res.status(201).json({ message: 'Message envoyé' });
        }
    );
});

module.exports = router;
