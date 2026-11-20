import { useState } from 'react';
import Sidebar from './Sidebar';
import Catalogue from './Catalogue';
import MaCommande from './MaCommande';
import './App.css';

function App() {
    const [vueActive, setVueActive] = useState('patisseries');

    const [panier, setPanier] = useState([]);

    const ajouterAuPanier = (produit) => {
        const dejaDedans = panier.find((ligne) => ligne.produit.id === produit.id);

        if (dejaDedans) {
            setPanier(panier.map((ligne) =>
                ligne.produit.id === produit.id
                    ? { ...ligne, quantite: ligne.quantite + 1 }
                    : ligne
            ));
        } else {
            setPanier([...panier, { produit, quantite: 1 }]);
        }
    };

    const changerQuantite = (produitId, delta) => {
        setPanier(
            panier
                .map((ligne) =>
                    ligne.produit.id === produitId
                        ? { ...ligne, quantite: ligne.quantite + delta }
                        : ligne
                )
                .filter((ligne) => ligne.quantite > 0)
        );
    };

    const retirerDuPanier = (produitId) => {
        setPanier(panier.filter((ligne) => ligne.produit.id !== produitId));
    };

    const viderPanier = () => setPanier([]);

    const nombreArticles = panier.reduce((total, ligne) => total + ligne.quantite, 0);

    return (
        <div className="app-layout">
            <Sidebar
                vueActive={vueActive}
                setVueActive={setVueActive}
                nombreArticles={nombreArticles}
            />
            <main className="contenu-principal">
                {vueActive === 'patisseries' && (
                    <Catalogue
                        categorie="patisserie"
                        titre="NOS PÂTISSERIES"
                        ajouterAuPanier={ajouterAuPanier}
                    />
                )}
                {vueActive === 'boisson' && (
                    <Catalogue
                        categorie="boisson"
                        titre="NOS BOISSONS"
                        ajouterAuPanier={ajouterAuPanier}
                    />
                )}
                {vueActive === 'commande' && (
                    <MaCommande
                        panier={panier}
                        changerQuantite={changerQuantite}
                        retirerDuPanier={retirerDuPanier}
                        viderPanier={viderPanier}
                        allerAuCatalogue={() => setVueActive('patisseries')}
                    />
                )}
                {vueActive === 'contact' && (
                    <div>
                        <h1>Contact</h1>
                        <p>Retrouvez-nous sur nos réseaux sociaux pour toute question.</p>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;
