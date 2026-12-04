-- Tables ajoutées pour l'administration et le formulaire de contact.
-- L'API les crée aussi toute seule au démarrage (CREATE TABLE IF NOT EXISTS).
USE patisserie_db;

CREATE TABLE IF NOT EXISTS admins (
  id INT NOT NULL AUTO_INCREMENT,
  identifiant VARCHAR(50) NOT NULL UNIQUE,
  -- Jamais le mot de passe en clair : uniquement son hash bcrypt.
  mot_de_passe_hash VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS contacts (
  id INT NOT NULL AUTO_INCREMENT,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);
