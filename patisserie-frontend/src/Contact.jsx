import { useState } from 'react';
import { API_URL, emailValide } from './validation';

function Contact() {
    const [nom, setNom] = useState('');
    const [email, setEmail] = useState('');
    const [texte, setTexte] = useState('');
    const [message, setMessage] = useState('');
    const [envoiEnCours, setEnvoiEnCours] = useState(false);

    const handleEnvoyer = (event) => {
        event.preventDefault();
        setMessage('');

        const erreurs = [];
        if (nom.trim() === '') erreurs.push('Le nom est obligatoire.');
        if (!emailValide(email)) erreurs.push("L'adresse email n'est pas valide.");
        if (texte.trim() === '') erreurs.push('Le message est obligatoire.');
        if (erreurs.length > 0) {
            setMessage(erreurs.join(' '));
            return;
        }

        setEnvoiEnCours(true);
        fetch(`${API_URL}/api/contacts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nom, email, message: texte }),
        })
            .then(async (response) => {
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Erreur inconnue');
                setMessage('Merci, votre message a bien été envoyé !');
                setNom('');
                setEmail('');
                setTexte('');
            })
            .catch((error) => setMessage(error.message || 'Une erreur est survenue, réessaie.'))
            .finally(() => setEnvoiEnCours(false));
    };

    return (
        <div>
            <h1 className="titre-section">Contact</h1>
            <p className="commande-vide">Une question, une commande spéciale ? Écrivez-nous.</p>

            <form className="form-validation" onSubmit={handleEnvoyer} noValidate>
                <div>
                    <label htmlFor="contact-nom">Nom : </label>
                    <input id="contact-nom" type="text" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={100} required />
                </div>
                <div>
                    <label htmlFor="contact-email">Email : </label>
                    <input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div>
                    <label htmlFor="contact-message">Message : </label>
                    <textarea
                        id="contact-message"
                        rows={6}
                        value={texte}
                        onChange={(e) => setTexte(e.target.value)}
                        maxLength={2000}
                        required
                    />
                </div>
                <button className="btn-action" type="submit" disabled={envoiEnCours}>
                    {envoiEnCours ? 'Envoi...' : 'Envoyer'}
                </button>
            </form>

            {message && <p className="message-commande">{message}</p>}
        </div>
    );
}

export default Contact;
