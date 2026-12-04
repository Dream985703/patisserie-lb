const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');

// Clé qui signe les jetons de connexion admin. À définir dans .env (JWT_SECRET).
// Sans elle, on en génère une au démarrage : ça marche, mais les admins
// sont déconnectés à chaque redémarrage du serveur.
let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    JWT_SECRET = crypto.randomBytes(48).toString('hex');
    console.warn('JWT_SECRET absent du .env : clé temporaire générée (sessions admin perdues au redémarrage).');
}

const DUREE_SESSION = '2h';

function creerJeton(admin) {
    return jwt.sign({ id: admin.id, identifiant: admin.identifiant }, JWT_SECRET, { expiresIn: DUREE_SESSION });
}

// Middleware : bloque la requête si elle n'a pas un jeton admin valide.
function exigerAdmin(req, res, next) {
    const entete = req.headers.authorization || '';
    const [type, jeton] = entete.split(' ');
    if (type !== 'Bearer' || !jeton) {
        return res.status(401).json({ error: 'Connexion requise.' });
    }
    try {
        req.admin = jwt.verify(jeton, JWT_SECRET, { algorithms: ['HS256'] });
        next();
    } catch {
        return res.status(401).json({ error: 'Session expirée ou invalide, reconnectez-vous.' });
    }
}

// --- Rate limits (limites de requêtes par adresse IP) ---

const options = { standardHeaders: 'draft-7', legacyHeaders: false };

// Connexion admin : 5 essais ratés par 15 minutes, contre le "brute force"
// (essayer des milliers de mots de passe jusqu'à trouver le bon).
const limiteConnexion = rateLimit({
    ...options,
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    message: { error: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.' },
});

// Formulaires publics (commande, contact) : évite le spam.
const limiteFormulaires = rateLimit({
    ...options,
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { error: 'Trop de demandes envoyées. Réessayez un peu plus tard.' },
});

// Limite générale sur toute l'API.
const limiteGenerale = rateLimit({
    ...options,
    windowMs: 60 * 1000,
    limit: 200,
    message: { error: 'Trop de requêtes. Réessayez dans une minute.' },
});

module.exports = { creerJeton, exigerAdmin, limiteConnexion, limiteFormulaires, limiteGenerale };
