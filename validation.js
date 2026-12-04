// Règles de validation partagées par les routes de l'API.
// Le front fait les mêmes vérifications, mais on ne doit jamais faire
// confiance au client : n'importe qui peut appeler l'API directement.

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Numéro français : 0X XX XX XX XX ou +33 X XX XX XX XX
// (espaces, points ou tirets acceptés entre les paires de chiffres).
const REGEX_TELEPHONE = /^(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/;

function emailValide(email) {
    return typeof email === 'string' && email.length <= 150 && REGEX_EMAIL.test(email.trim());
}

function telephoneValide(telephone) {
    return typeof telephone === 'string' && REGEX_TELEPHONE.test(telephone.trim());
}

function dateDansLeFutur(date) {
    if (typeof date !== 'string' || date.trim() === '') return false;
    const d = new Date(date);
    return !Number.isNaN(d.getTime()) && d.getTime() > Date.now();
}

module.exports = { emailValide, telephoneValide, dateDansLeFutur };
