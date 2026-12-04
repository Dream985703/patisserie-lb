import { useState } from 'react';
import { API_URL, emailValide, telephoneValide, dateDansLeFutur, maintenantPourInput } from './validation';

function MaCommande({ panier, changerQuantite, retirerDuPanier, viderPanier, allerAuCatalogue }) {
    const [nomClient, setNomClient] = useState('');
    const [emailClient, setEmailClient] = useState('');
    const [telephoneClient, setTelephoneClient] = useState('');
    const [dateReservation, setDateReservation] = useState('');
    const [message, setMessage] = useState('');
    const [envoiEnCours, setEnvoiEnCours] = useState(false);

    const total = panier.reduce(
        (somme, ligne) => somme + Number(ligne.produit.prix) * ligne.quantite,
        0
    );

    const verifierFormulaire = () => {
        const erreurs = [];
        if (panier.length === 0) erreurs.push('Votre panier est vide.');
        if (nomClient.trim() === '') erreurs.push('Le nom est obligatoire.');
        if (!emailValide(emailClient)) erreurs.push("L'adresse email n'est pas valide.");
        if (!telephoneValide(telephoneClient)) {
            erreurs.push('Le numéro de téléphone n\'est pas valide (ex : 06 12 34 56 78).');
        }
        if (!dateDansLeFutur(dateReservation)) erreurs.push('La date de retrait doit être dans le futur.');
        return erreurs;
    };

    const handleValider = (event) => {
        event.preventDefault();
        setMessage('');

        const erreurs = verifierFormulaire();
        if (erreurs.length > 0) {
            setMessage(erreurs.join(' '));
            return;
        }

        setEnvoiEnCours(true);

        fetch(`${API_URL}/api/reservations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nom_client: nomClient,
                email_client: emailClient,
                telephone_client: telephoneClient,
                date_reservation: dateReservation,
                produits: panier.map(({ produit, quantite }) => ({
                    produit_id: produit.id,
                    quantite,
                })),
            }),
        })
            .then(async (response) => {
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Erreur inconnue');
                return data;
            })
            .then((data) => {
                setMessage(`Réservation confirmée ! (n°${data.reservationId})`);
                setNomClient('');
                setEmailClient('');
                setTelephoneClient('');
                setDateReservation('');
                viderPanier();
            })
            .catch((error) => {
                console.error('Erreur lors de la réservation :', error);
                setMessage(error.message || 'Une erreur est survenue, réessaie.');
            })
            .finally(() => setEnvoiEnCours(false));
    };

    if (panier.length === 0) {
        return (
            <div>
                <h1 className="titre-section">Ma commande</h1>
                {message ? (
                    <p className="commande-vide">{message}</p>
                ) : (
                    <p className="commande-vide">Votre commande est vide pour le moment.</p>
                )}
                <div className="commande-vide">
                    <button className="btn-action" onClick={allerAuCatalogue}>
                        Voir les pâtisseries
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <h1 className="titre-section">Ma commande</h1>

            <div className="liste-commande">
                {panier.map(({ produit, quantite }) => (
                    <div key={produit.id} className="ligne-commande">
                        <img src={produit.image_url} alt={produit.nom} className="miniature-commande" />

                        <div className="infos-commande">
                            <p className="nom-produit">{produit.nom}</p>
                            <p className="prix-produit">{produit.prix} € l'unité</p>
                        </div>

                        <div className="quantite-commande">
                            <button onClick={() => changerQuantite(produit.id, -1)}>−</button>
                            <span>{quantite}</span>
                            <button onClick={() => changerQuantite(produit.id, 1)}>+</button>
                        </div>

                        <p className="sous-total">{(Number(produit.prix) * quantite).toFixed(2)} €</p>

                        <button
                            className="btn-retirer"
                            onClick={() => retirerDuPanier(produit.id)}
                            aria-label={`Retirer ${produit.nom}`}
                        >
                            ✕
                        </button>
                    </div>
                ))}
            </div>

            <p className="total-commande">Total : {total.toFixed(2)} €</p>

            <form className="form-validation" onSubmit={handleValider} noValidate>
                <h2>Vos coordonnées</h2>
                <div>
                    <label htmlFor="nom">Nom : </label>
                    <input id="nom" type="text" value={nomClient} onChange={(e) => setNomClient(e.target.value)} required />
                </div>
                <div>
                    <label htmlFor="email">Email : </label>
                    <input id="email" type="email" value={emailClient} onChange={(e) => setEmailClient(e.target.value)} required />
                </div>
                <div>
                    <label htmlFor="telephone">Téléphone : </label>
                    <input
                        id="telephone"
                        type="tel"
                        placeholder="06 12 34 56 78"
                        value={telephoneClient}
                        onChange={(e) => setTelephoneClient(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="date-retrait">Date de retrait : </label>
                    <input
                        id="date-retrait"
                        type="datetime-local"
                        min={maintenantPourInput()}
                        value={dateReservation}
                        onChange={(e) => setDateReservation(e.target.value)}
                        required
                    />
                </div>

                <button className="btn-action" type="submit" disabled={envoiEnCours}>
                    {envoiEnCours ? 'Envoi...' : 'Valider ma commande'}
                </button>
            </form>

            {message && <p className="message-commande">{message}</p>}
        </div>
    );
}

export default MaCommande;
