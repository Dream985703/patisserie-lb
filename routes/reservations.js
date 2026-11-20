const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', (req, res) => {
    const { nom_client, email_client, telephone_client, date_reservation, produits } = req.body;

    if (!nom_client || !email_client || !date_reservation) {
        return res.status(400).json({ error: 'Nom, email et date de retrait sont obligatoires.' });
    }
    if (!Array.isArray(produits) || produits.length === 0) {
        return res.status(400).json({ error: 'La commande doit contenir au moins un produit.' });
    }
    const produitsValides = produits.every(
        (p) => Number.isInteger(p.produit_id) && Number.isInteger(p.quantite) && p.quantite > 0
    );
    if (!produitsValides) {
        return res.status(400).json({ error: 'Produits invalides dans la commande.' });
    }

    const sqlReservation = `INSERT INTO reservations (nom_client, email_client, telephone_client, date_reservation) VALUES (?, ?, ?, ?)`;

    db.query(sqlReservation, [nom_client, email_client, telephone_client, date_reservation], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }

        const reservationId = result.insertId;
        const sqlLiaison = `INSERT INTO reservation_produits (reservation_id, produit_id, quantite) VALUES ?`;
        const valeurs = produits.map(p => [reservationId, p.produit_id, p.quantite]);

        db.query(sqlLiaison, [valeurs], (err2) => {
            if (err2) {
                console.error(err2);
                return res.status(500).json({ error: 'Erreur serveur' });
            }
            res.status(201).json({ message: 'Réservation créée', reservationId });
        });
    });
});

module.exports = router;