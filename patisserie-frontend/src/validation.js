// Mêmes règles que dans l'API (validation.js à la racine du projet).

export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3001';

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_TELEPHONE = /^(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/;

export const emailValide = (email) => REGEX_EMAIL.test(email.trim());

export const telephoneValide = (telephone) => REGEX_TELEPHONE.test(telephone.trim());

export const dateDansLeFutur = (date) => {
    const d = new Date(date);
    return date !== '' && !Number.isNaN(d.getTime()) && d.getTime() > Date.now();
};

// Valeur "min" pour un <input type="datetime-local"> : maintenant, à l'heure locale.
export const maintenantPourInput = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
};
