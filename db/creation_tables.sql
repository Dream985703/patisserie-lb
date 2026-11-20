CREATE DATABASE IF NOT EXISTS patisserie_db CHARACTER SET utf8mb4;
USE patisserie_db;

CREATE TABLE IF NOT EXISTS produits (
  id INT NOT NULL AUTO_INCREMENT,
  nom VARCHAR(100) NOT NULL,
  description TEXT,
  prix DECIMAL(6,2) NOT NULL,
  image_url VARCHAR(255),
  disponible TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  categorie VARCHAR(50) DEFAULT 'patisserie',
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS reservations (
  id INT NOT NULL AUTO_INCREMENT,
  nom_client VARCHAR(100) NOT NULL,
  email_client VARCHAR(150) NOT NULL,
  telephone_client VARCHAR(20),
  date_reservation DATETIME NOT NULL,
  statut ENUM('en_attente','confirmee','annulee') DEFAULT 'en_attente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS reservation_produits (
  id INT NOT NULL AUTO_INCREMENT,
  reservation_id INT NOT NULL,
  produit_id INT NOT NULL,
  quantite INT NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE,
  FOREIGN KEY (produit_id) REFERENCES produits(id) ON DELETE CASCADE
);
