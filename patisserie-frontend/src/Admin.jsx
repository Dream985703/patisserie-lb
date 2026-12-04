import { useState, useEffect, useCallback } from 'react';
import { API_URL } from './validation';

// Le jeton est gardé dans sessionStorage : il disparaît à la fermeture de l'onglet.
const lireJeton = () => {
    try { return sessionStorage.getItem('jeton_admin') || ''; } catch { return ''; }
};
const ecrireJeton = (jeton) => {
    try {
        if (jeton) sessionStorage.setItem('jeton_admin', jeton);
        else sessionStorage.removeItem('jeton_admin');
    } catch { /* stockage indisponible */ }
};

const LIBELLES_STATUT = { en_attente: 'En attente', confirmee: 'Confirmée', annulee: 'Annulée' };

const formaterDate = (date) => new Date(date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

const PRODUIT_VIDE = { nom: '', description: '', prix: '', image_url: '', categorie: 'patisserie', disponible: true };

function Connexion({ surConnexion }) {
    const [identifiant, setIdentifiant] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [erreur, setErreur] = useState('');
    const [envoi, setEnvoi] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setErreur('');
        setEnvoi(true);
        fetch(`${API_URL}/api/admin/connexion`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifiant, mot_de_passe: motDePasse }),
        })
            .then(async (r) => {
                const data = await r.json();
                if (!r.ok) throw new Error(data.error || 'Connexion impossible');
                surConnexion(data.jeton);
            })
            .catch((err) => setErreur(err.message))
            .finally(() => { setEnvoi(false); setMotDePasse(''); });
    };

    return (
        <div className="admin-page">
            <h1 className="titre-section">Administration</h1>
            <form className="form-validation" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="admin-identifiant">Identifiant : </label>
                    <input id="admin-identifiant" autoComplete="username" value={identifiant} onChange={(e) => setIdentifiant(e.target.value)} required />
                </div>
                <div>
                    <label htmlFor="admin-mdp">Mot de passe : </label>
                    <input id="admin-mdp" type="password" autoComplete="current-password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} required />
                </div>
                <button className="btn-action" type="submit" disabled={envoi}>{envoi ? 'Connexion...' : 'Se connecter'}</button>
            </form>
            {erreur && <p className="message-commande">{erreur}</p>}
            <p className="commande-vide"><a href="#" className="lien-admin">← Retour au site</a></p>
        </div>
    );
}

function Commandes({ appeler }) {
    const [commandes, setCommandes] = useState(null);

    const charger = useCallback(() => appeler('/commandes').then(setCommandes), [appeler]);
    useEffect(() => { charger(); }, [charger]);

    const changerStatut = (id, statut) =>
        appeler(`/commandes/${id}`, { method: 'PATCH', body: { statut } }).then(charger);

    if (!commandes) return <p>Chargement...</p>;
    if (commandes.length === 0) return <p>Aucune commande.</p>;

    return (
        <div className="admin-table-scroll">
            <table className="admin-table">
                <thead>
                    <tr><th>N°</th><th>Retrait</th><th>Client</th><th>Produits</th><th>Total</th><th>Statut</th></tr>
                </thead>
                <tbody>
                    {commandes.map((c) => (
                        <tr key={c.id}>
                            <td>{c.id}</td>
                            <td>{formaterDate(c.date_reservation)}</td>
                            <td>
                                {c.nom_client}<br />
                                <small>{c.email_client}<br />{c.telephone_client}</small>
                            </td>
                            <td>
                                <ul className="admin-liste">
                                    {c.produits.map((p) => <li key={p.produit_id}>{p.quantite} × {p.nom}</li>)}
                                </ul>
                            </td>
                            <td>{c.total.toFixed(2)} €</td>
                            <td>
                                <select value={c.statut} onChange={(e) => changerStatut(c.id, e.target.value)}>
                                    {Object.entries(LIBELLES_STATUT).map(([valeur, libelle]) => (
                                        <option key={valeur} value={valeur}>{libelle}</option>
                                    ))}
                                </select>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Messages({ appeler }) {
    const [messages, setMessages] = useState(null);

    const charger = useCallback(() => appeler('/contacts').then(setMessages), [appeler]);
    useEffect(() => { charger(); }, [charger]);

    const supprimer = (id) => {
        if (!window.confirm('Supprimer ce message ?')) return;
        appeler(`/contacts/${id}`, { method: 'DELETE' }).then(charger);
    };

    if (!messages) return <p>Chargement...</p>;
    if (messages.length === 0) return <p>Aucun message.</p>;

    return (
        <div className="admin-messages">
            {messages.map((m) => (
                <article key={m.id} className="admin-carte">
                    <p><strong>{m.nom}</strong> — <a href={`mailto:${m.email}`}>{m.email}</a></p>
                    <p><small>{formaterDate(m.created_at)}</small></p>
                    <p className="admin-texte">{m.message}</p>
                    <button className="btn-secondaire" onClick={() => supprimer(m.id)}>Supprimer</button>
                </article>
            ))}
        </div>
    );
}

function FormulaireProduit({ initial, surEnregistrer, surAnnuler }) {
    const [produit, setProduit] = useState(initial);
    const maj = (champ) => (e) =>
        setProduit({ ...produit, [champ]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    return (
        <form className="form-validation admin-form-produit" onSubmit={(e) => { e.preventDefault(); surEnregistrer(produit); }}>
            <h2>{initial.id ? 'Modifier le produit' : 'Nouveau produit'}</h2>
            <div>
                <label htmlFor="p-nom">Nom : </label>
                <input id="p-nom" value={produit.nom} onChange={maj('nom')} maxLength={100} required />
            </div>
            <div>
                <label htmlFor="p-description">Description : </label>
                <textarea id="p-description" rows={3} value={produit.description || ''} onChange={maj('description')} />
            </div>
            <div>
                <label htmlFor="p-prix">Prix (€) : </label>
                <input id="p-prix" type="number" step="0.01" min="0" value={produit.prix} onChange={maj('prix')} required />
            </div>
            <div>
                <label htmlFor="p-image">Image (ex : /images/eclair.jpg) : </label>
                <input id="p-image" value={produit.image_url || ''} onChange={maj('image_url')} maxLength={255} />
            </div>
            <div>
                <label htmlFor="p-categorie">Catégorie : </label>
                <select id="p-categorie" value={produit.categorie} onChange={maj('categorie')}>
                    <option value="patisserie">Pâtisserie</option>
                    <option value="boisson">Boisson</option>
                </select>
            </div>
            <label className="admin-case">
                <input type="checkbox" checked={!!produit.disponible} onChange={maj('disponible')} /> En vente
            </label>
            <div className="admin-actions">
                <button className="btn-action" type="submit">Enregistrer</button>
                <button className="btn-secondaire" type="button" onClick={surAnnuler}>Annuler</button>
            </div>
        </form>
    );
}

function Produits({ appeler, setErreur }) {
    const [produits, setProduits] = useState(null);
    const [enEdition, setEnEdition] = useState(null);

    const charger = useCallback(() => appeler('/produits').then(setProduits), [appeler]);
    useEffect(() => { charger(); }, [charger]);

    const enregistrer = (p) => {
        const body = { ...p, prix: Number(p.prix), disponible: !!p.disponible };
        const requete = p.id
            ? appeler(`/produits/${p.id}`, { method: 'PUT', body })
            : appeler('/produits', { method: 'POST', body });
        requete.then(() => { setEnEdition(null); charger(); }).catch(() => {});
    };

    const supprimer = (p) => {
        if (!window.confirm(`Supprimer « ${p.nom} » ?`)) return;
        appeler(`/produits/${p.id}`, { method: 'DELETE' }).then(charger).catch(() => {});
    };

    if (!produits) return <p>Chargement...</p>;

    if (enEdition) {
        return (
            <FormulaireProduit
                initial={enEdition}
                surEnregistrer={enregistrer}
                surAnnuler={() => { setEnEdition(null); setErreur(''); }}
            />
        );
    }

    return (
        <div>
            <button className="btn-action" onClick={() => setEnEdition(PRODUIT_VIDE)}>+ Ajouter un produit</button>
            <div className="admin-table-scroll">
                <table className="admin-table">
                    <thead>
                        <tr><th></th><th>Nom</th><th>Catégorie</th><th>Prix</th><th>En vente</th><th></th></tr>
                    </thead>
                    <tbody>
                        {produits.map((p) => (
                            <tr key={p.id} className={p.disponible ? '' : 'admin-indisponible'}>
                                <td>{p.image_url && <img src={p.image_url} alt="" className="admin-miniature" />}</td>
                                <td>{p.nom}</td>
                                <td>{p.categorie === 'boisson' ? 'Boisson' : 'Pâtisserie'}</td>
                                <td>{Number(p.prix).toFixed(2)} €</td>
                                <td>{p.disponible ? 'Oui' : 'Non'}</td>
                                <td className="admin-actions">
                                    <button className="btn-secondaire" onClick={() => setEnEdition({ ...p, disponible: !!p.disponible })}>Modifier</button>
                                    <button className="btn-secondaire" onClick={() => supprimer(p)}>Supprimer</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function Admin() {
    const [jeton, setJeton] = useState(lireJeton());
    const [onglet, setOnglet] = useState('commandes');
    const [erreur, setErreur] = useState('');

    const deconnecter = useCallback(() => { ecrireJeton(''); setJeton(''); }, []);

    // Appelle l'API admin avec le jeton. Déconnecte si le jeton est expiré.
    const appeler = useCallback(async (chemin, { method = 'GET', body } = {}) => {
        setErreur('');
        const r = await fetch(`${API_URL}/api/admin${chemin}`, {
            method,
            headers: {
                Authorization: `Bearer ${jeton}`,
                ...(body ? { 'Content-Type': 'application/json' } : {}),
            },
            body: body ? JSON.stringify(body) : undefined,
        });
        const data = await r.json().catch(() => ({}));
        if (r.status === 401) {
            deconnecter();
            throw new Error(data.error);
        }
        if (!r.ok) {
            setErreur(data.error || 'Erreur');
            throw new Error(data.error);
        }
        return data;
    }, [jeton, deconnecter]);

    if (!jeton) {
        return <Connexion surConnexion={(j) => { ecrireJeton(j); setJeton(j); }} />;
    }

    const onglets = { commandes: 'Commandes', messages: 'Messages', produits: 'Produits' };

    return (
        <div className="admin-page">
            <header className="admin-entete">
                <h1 className="titre-section">Administration</h1>
                <div className="admin-actions">
                    <a href="#" className="lien-admin">Voir le site</a>
                    <button className="btn-secondaire" onClick={deconnecter}>Se déconnecter</button>
                </div>
            </header>

            <nav className="admin-onglets">
                {Object.entries(onglets).map(([cle, libelle]) => (
                    <button
                        key={cle}
                        className={`nav-btn ${onglet === cle ? 'active' : ''}`}
                        onClick={() => { setOnglet(cle); setErreur(''); }}
                    >
                        {libelle}
                    </button>
                ))}
            </nav>

            {erreur && <p className="message-commande">{erreur}</p>}

            {onglet === 'commandes' && <Commandes appeler={appeler} />}
            {onglet === 'messages' && <Messages appeler={appeler} />}
            {onglet === 'produits' && <Produits appeler={appeler} setErreur={setErreur} />}
        </div>
    );
}

export default Admin;
