
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
