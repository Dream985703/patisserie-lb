function Sidebar({ vueActive, setVueActive, nombreArticles }) {
    return (
        <aside className="sidebar">
            <img src="/images/logo-LB.png" alt="L&B Pâtisserie artisanale" className="logo-sidebar" />
            <button
                className={`nav-btn ${vueActive === 'patisseries' ? 'active' : ''}`}
                onClick={() => setVueActive('patisseries')}
            >
                Pâtisseries
            </button>
            <button
                className={`nav-btn ${vueActive === 'boisson' ? 'active' : ''}`}
                onClick={() => setVueActive('boisson')}
            >
                Boisson
            </button>
            <button
                className={`nav-btn ${vueActive === 'commande' ? 'active' : ''}`}
                onClick={() => setVueActive('commande')}
            >
                Ma commande{nombreArticles > 0 && ` (${nombreArticles})`}
            </button>
            <button
                className={`nav-btn contact-btn ${vueActive === 'contact' ? 'active' : ''}`}
                onClick={() => setVueActive('contact')}
            >
                Contact
            </button>
            <a href="#admin" className="lien-espace-admin">Espace admin</a>
        </aside>
    );
}

export default Sidebar;
