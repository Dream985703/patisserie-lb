const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const db = require('../db').promise();
const { creerJeton, exigerAdmin, limiteConnexion } = require('../securite');

// Hash bidon : quand l'identifiant n'existe pas, on compare quand même
// le mot de passe à quelque chose. Sinon la réponse serait plus rapide
// et un attaquant pourrait deviner quels identifiants existent.
const HASH_BIDON = bcrypt.hashSync('mot-de-passe-bidon', 12);

const CATEGORIES = ['patisserie', 'boisson'];
const STATUTS = ['en_attente', 'confirmee', 'annulee'];

function erreurServeur(res, err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
}

// ---------- Connexion ----------

router.post('/connexion', limiteConnexion, async (req, res) => {
    const { identifiant, mot_de_passe } = req.body || {};
    if (typeof identifiant !== 'string' || typeof mot_de_passe !== 'string') {
        return res.status(400).json({ error: 'Identifiant et mot de passe requis.' });
    }
    try {
        const [lignes] = await db.query('SELECT id, identifiant, mot_de_passe_hash FROM admins WHERE identifiant = ?', [identifiant]);
        const admin = lignes[0];
        const ok = await bcrypt.compare(mot_de_passe, admin ? admin.mot_de_passe_hash : HASH_BIDON);
        if (!admin || !ok) {
            // Même message dans les deux cas : on ne dit pas si c'est l'identifiant ou le mot de passe.
            return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect.' });
        }
        res.json({ jeton: creerJeton(admin), identifiant: admin.identifiant });
    } catch (err) {
        erreurServeur(res, err);
    }
});

// Toutes les routes ci-dessous exigent d'être connecté.
router.use(exigerAdmin);

// ---------- Commandes ----------

router.get('/commandes', async (req, res) => {
    try {
        const [commandes] = await db.query('SELECT * FROM reservations ORDER BY date_reservation DESC');
        const [lignes] = await db.query(`
            SELECT rp.reservation_id, rp.quantite, p.id AS produit_id, p.nom, p.prix
            FROM reservation_produits rp
            JOIN produits p ON p.id = rp.produit_id`);
        const resultat = commandes.map((c) => {
            const produits = lignes.filter((l) => l.reservation_id === c.id);
            const total = produits.reduce((s, l) => s + Number(l.prix) * l.quantite, 0);
            return { ...c, produits, total };
        });
        res.json(resultat);
    } catch (err) {
        erreurServeur(res, err);
    }
});

router.patch('/commandes/:id', async (req, res) => {
    const { statut } = req.body || {};
    if (!STATUTS.includes(statut)) {
        return res.status(400).json({ error: 'Statut invalide.' });
    }
    try {
        const [r] = await db.query('UPDATE reservations SET statut = ? WHERE id = ?', [statut, req.params.id]);
        if (r.affectedRows === 0) return res.status(404).json({ error: 'Commande introuvable.' });
        res.json({ message: 'Statut mis à jour' });
    } catch (err) {
        erreurServeur(res, err);
    }
});

// ---------- Messages du formulaire de contact ----------

router.get('/contacts', async (req, res) => {
    try {
        const [messages] = await db.query('SELECT * FROM contacts ORDER BY created_at DESC');
        res.json(messages);
    } catch (err) {
        erreurServeur(res, err);
    }
});

router.delete('/contacts/:id', async (req, res) => {
    try {
        const [r] = await db.query('DELETE FROM contacts WHERE id = ?', [req.params.id]);
        if (r.affectedRows === 0) return res.status(404).json({ error: 'Message introuvable.' });
        res.json({ message: 'Message supprimé' });
    } catch (err) {
        erreurServeur(res, err);
    }
});

// ---------- Produits ----------

function lireProduit(body) {
    const { nom, description, prix, image_url, categorie, disponible } = body || {};
    if (typeof nom !== 'string' || nom.trim() === '' || nom.length > 100) {
        return { erreur: 'Le nom est obligatoire (100 caractères max).' };
    }
    const prixNombre = Number(prix);
    if (!Number.isFinite(prixNombre) || prixNombre < 0 || prixNombre > 9999.99) {
        return { erreur: 'Le prix doit être un nombre entre 0 et 9999,99.' };
    }
    if (!CATEGORIES.includes(categorie)) {
        return { erreur: 'Catégorie invalide.' };
    }
    if (image_url != null && (typeof image_url !== 'string' || image_url.length > 255)) {
        return { erreur: "L'URL de l'image est invalide." };
    }
    return {
        valeurs: [
            nom.trim(),
            typeof description === 'string' ? description.trim() : null,
            Math.round(prixNombre * 100) / 100,
            image_url ? image_url.trim() : null,
            categorie,
            disponible === false ? 0 : 1,
        ],
    };
}

router.get('/produits', async (req, res) => {
    try {
        const [produits] = await db.query('SELECT * FROM produits ORDER BY categorie, nom');
        res.json(produits);
    } catch (err) {
        erreurServeur(res, err);
    }
});

router.post('/produits', async (req, res) => {
    const { erreur, valeurs } = lireProduit(req.body);
    if (erreur) return res.status(400).json({ error: erreur });
    try {
        const [r] = await db.query(
            'INSERT INTO produits (nom, description, prix, image_url, categorie, disponible) VALUES (?, ?, ?, ?, ?, ?)',
            valeurs
        );
        res.status(201).json({ message: 'Produit ajouté', id: r.insertId });
    } catch (err) {
        erreurServeur(res, err);
    }
});

router.put('/produits/:id', async (req, res) => {
    const { erreur, valeurs } = lireProduit(req.body);
    if (erreur) return res.status(400).json({ error: erreur });
    try {
        const [r] = await db.query(
            'UPDATE produits SET nom = ?, description = ?, prix = ?, image_url = ?, categorie = ?, disponible = ? WHERE id = ?',
            [...valeurs, req.params.id]
        );
        if (r.affectedRows === 0) return res.status(404).json({ error: 'Produit introuvable.' });
        res.json({ message: 'Produit modifié' });
    } catch (err) {
        erreurServeur(res, err);
    }
});

router.delete('/produits/:id', async (req, res) => {
    try {
        // La table reservation_produits est en ON DELETE CASCADE : supprimer un produit
        // déjà commandé effacerait des lignes de commandes. On le refuse.
        const [[{ nb }]] = await db.query('SELECT COUNT(*) AS nb FROM reservation_produits WHERE produit_id = ?', [req.params.id]);
        if (nb > 0) {
            return res.status(409).json({
                error: 'Ce produit figure dans des commandes : rendez-le plutôt indisponible pour le retirer de la vente.',
            });
        }
        const [r] = await db.query('DELETE FROM produits WHERE id = ?', [req.params.id]);
        if (r.affectedRows === 0) return res.status(404).json({ error: 'Produit introuvable.' });
        res.json({ message: 'Produit supprimé' });
    } catch (err) {
        erreurServeur(res, err);
    }
});

module.exports = router;
