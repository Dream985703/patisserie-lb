import { useState, useEffect } from 'react';

function Catalogue({ categorie, titre, ajouterAuPanier }) {
    const [produits, setProduits] = useState([]);
    const [chargement, setChargement] = useState(true);

    useEffect(() => {
        let annule = false;

        fetch(`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:3001'}/api/produits`)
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
                        <button className="btn-action" onClick={() => ajouterAuPanier(produit)}>
                            Ajouter
                        </button>
                    </article>
                ))}
            </div>
        </div>
    );
}

export default Catalogue;