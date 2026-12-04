const express = require('express');
const router = express.Router();
const db = require('../db');
const { getJournal } = require('../mongo');
const { emailValide, telephoneValide, dateDansLeFutur } = require('../validation');
const { limiteFormulaires } = require('../securite');

function enregistrerDansLeJournal(reservationId, dateRetrait, produits) {
    const ids = produits.map((p) => p.produit_id);
    db.query('SELECT id, nom, prix FROM produits WHERE id IN (?)', [ids], async (err, lignes) => {
        if (err) return console.error('Journal : lecture des produits impossible', err);
        try {
            const detail = produits.map((p) => {
                const produit = lignes.find((l) => l.id === p.produit_id);
                return {
                    produit_id: p.produit_id,
                    nom: produit ? produit.nom : null,
                    prix_unitaire: produit ? Number(produit.prix) : null,
                    quantite: p.quantite
                };
            });
            const total = detail.reduce((somme, l) => somme + (l.prix_unitaire || 0) * l.quantite, 0);
            const journal = await getJournal();
            await journal.insertOne({
                reservation_id: reservationId,
                date_retrait: new Date(dateRetrait),
                produits: detail,
                total,
                cree_le: new Date()
            });
        } catch (e) {
            console.error('Journal MongoDB :', e);
        }
    });
}

router.post('/', limiteFormulaires, (req, res) => {
    const { nom_client, email_client, telephone_client, date_reservation, produits } = req.body || {};

    if (typeof nom_client !== 'string' || nom_client.trim() === '' || nom_client.length > 100) {
        return res.status(400).json({ error: 'Le nom est obligatoire (100 caractères max).' });
    }
    if (!emailValide(email_client)) {
        return res.status(400).json({ error: "L'adresse email n'est pas valide." });
    }
    if (!telephoneValide(telephone_client)) {
        return res.status(400).json({ error: "Le numéro de téléphone n'est pas valide." });
    }
    if (!dateDansLeFutur(date_reservation)) {
        return res.status(400).json({ error: 'La date de retrait doit être dans le futur.' });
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

    db.query(sqlReservation, [nom_client.trim(), email_client.trim(), telephone_client.trim(), date_reservation], (err, result) => {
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
            enregistrerDansLeJournal(reservationId, date_reservation, produits);
        });
    });
});

module.exports = router;