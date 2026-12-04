// Crée (ou met à jour) un compte administrateur.
// Utilisation : node scripts/creer-admin.js <identifiant> <mot_de_passe>
// Avec Docker  : docker compose exec api node scripts/creer-admin.js <identifiant> <mot_de_passe>
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../db').promise();

async function main() {
    const [identifiant, motDePasse] = process.argv.slice(2);
    if (!identifiant || !motDePasse) {
        console.log('Utilisation : node scripts/creer-admin.js <identifiant> <mot_de_passe>');
        process.exit(1);
    }
    if (motDePasse.length < 12) {
        console.log('Le mot de passe doit faire au moins 12 caractères.');
        process.exit(1);
    }

    await db.query(`CREATE TABLE IF NOT EXISTS admins (
        id INT NOT NULL AUTO_INCREMENT,
        identifiant VARCHAR(50) NOT NULL UNIQUE,
        mot_de_passe_hash VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
    )`);

    // bcrypt ajoute un "sel" aléatoire et est volontairement lent (coût 12),
    // ce qui rend les mots de passe très longs à retrouver même si la base fuit.
    const hash = await bcrypt.hash(motDePasse, 12);
    await db.query(
        'INSERT INTO admins (identifiant, mot_de_passe_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE mot_de_passe_hash = VALUES(mot_de_passe_hash)',
        [identifiant, hash]
    );
    console.log(`Compte admin "${identifiant}" prêt.`);
    process.exit(0);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
