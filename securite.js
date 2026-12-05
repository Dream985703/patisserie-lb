const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');

let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    JWT_SECRET = crypto.randomBytes(48).toString('hex');
    console.warn('JWT_SECRET absent du .env : clé temporaire générée (sessions admin perdues au redémarrage).');
}

const DUREE_SESSION = '2h';

function creerJeton(admin) {
    return jwt.sign({ id: admin.id, identifiant: admin.identifiant }, JWT_SECRET, { expiresIn: DUREE_SESSION });
}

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


const options = { standardHeaders: 'draft-7', legacyHeaders: false };

const limiteConnexion = rateLimit({
    ...options,
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    message: { error: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.' },
});

const limiteFormulaires = rateLimit({
    ...options,
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { error: 'Trop de demandes envoyées. Réessayez un peu plus tard.' },
});

const limiteGenerale = rateLimit({
    ...options,
    windowMs: 60 * 1000,
    limit: 200,
    message: { error: 'Trop de requêtes. Réessayez dans une minute.' },
});

module.exports = { creerJeton, exigerAdmin, limiteConnexion, limiteFormulaires, limiteGenerale };
