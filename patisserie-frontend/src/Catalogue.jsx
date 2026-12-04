import { useState, useEffect } from 'react';
import { API_URL } from './validation';

function Catalogue({ categorie, titre, panier, ajouterAuPanier, changerQuantite }) {
    const [produits, setProduits] = useState([]);
    const [chargement, setChargement] = useState(true);

    const quantiteDansPanier = (produitId) => {
        const ligne = panier.find((l) => l.produit.id === produitId);
        return ligne ? ligne.quantite : 0;
    };

    useEffect(() => {
        let annule = false;

        fetch(`${API_URL}/api/produits`)
        .then((response) => response.json())
        .then((data) => {
            const filtres = data.filter((p) => p.categorie === categorie);

            const precharger = (url) => new Promise((resolve) => {
                const img = new Image();
                img.onload = resolve;
                img.onerror = resolve;
                img.src = url;
            });

            Promise.all(filtres.map((p) => precharger(p.image_url))).then(() => {
                if (annule) return;
                setProduits(filtres);
                setChargement(false);
            });
        })
        .catch((error) => {
            console.error('Erreur lors du chargement des produits :', error);
            if (!annule) setChargement(false);
        });

        return () => { annule = true; };
    }, [categorie]);

    if (chargement) {
        return <p>Chargement...</p>;
    }

    return (
        <div>
            <h1 className="titre-section">{titre}</h1>
            <div className="grille-produits">
                {produits.map((produit) => (
                    <article key={produit.id} className="carte-produit">
                        <img src={produit.image_url} alt={produit.nom} className="image-produit" />
                        <p className="nom-produit">{produit.nom}</p>
                        <p className="prix-produit">{produit.prix} €</p>
                        <div className="quantite-commande quantite-catalogue">
                            <button
                                onClick={() => changerQuantite(produit.id, -1)}
                                disabled={quantiteDansPanier(produit.id) === 0}
                                aria-label={`Retirer un ${produit.nom}`}
                            >
                                −
                            </button>
                            <span>{quantiteDansPanier(produit.id)}</span>
                            <button onClick={() => ajouterAuPanier(produit)} aria-label={`Ajouter un ${produit.nom}`}>
                                +
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}

export default Catalogue;