import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Catalogue from './Catalogue';
import MaCommande from './MaCommande';
import Contact from './Contact';
import Admin from './Admin';
import './App.css';

// L'administration s'ouvre avec l'adresse du site suivie de #admin
const estPageAdmin = () => window.location.hash === '#admin';

function App() {
    const [vueActive, setVueActive] = useState('patisseries');
    const [modeAdmin, setModeAdmin] = useState(estPageAdmin());

    const [panier, setPanier] = useState([]);

    useEffect(() => {
        const surChangement = () => setModeAdmin(estPageAdmin());
        window.addEventListener('hashchange', surChangement);
        return () => window.removeEventListener('hashchange', surChangement);
    }, []);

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

    if (modeAdmin) {
        return <Admin />;
    }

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
                        panier={panier}
                        ajouterAuPanier={ajouterAuPanier}
                        changerQuantite={changerQuantite}
                    />
                )}
                {vueActive === 'boisson' && (
                    <Catalogue
                        categorie="boisson"
                        titre="NOS BOISSONS"
                        panier={panier}
                        ajouterAuPanier={ajouterAuPanier}
                        changerQuantite={changerQuantite}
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
                {vueActive === 'contact' && <Contact />}
            </main>
        </div>
    );
}

export default App;
