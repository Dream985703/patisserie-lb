USE patisserie_db;

INSERT INTO produits (nom, description, prix, image_url, disponible, categorie) VALUES
('Éclair au chocolat', 'Pâte à choux garnie de crème pâtissière au chocolat et glaçage chocolat.', 3.50, '/images/eclair.jpg', 1, 'patisserie'),
('Tarte aux fraises', 'Pâte sablée, crème pâtissière à la vanille et fraises fraîches.', 22.00, '/images/tarte.jpg', 1, 'patisserie'),
('Macaron framboise', 'Coques amandes et ganache à la framboise.', 2.00, '/images/macaron.jpg', 1, 'patisserie'),
('Fraisier', 'Biscuit génoise, crème mousseline et fraises fraîches.', 28.00, '/images/fraisier.jpg', 1, 'patisserie'),
('Croissant', 'Viennoiserie pur beurre, feuilletée et dorée.', 1.50, '/images/croissant.jpg', 1, 'patisserie'),
('Café', 'Café chaud préparé sur place.', 2.50, '/images/cafe.jpg', 1, 'boisson'),
('Thé', 'Thé chaud, plusieurs parfums au choix.', 2.50, '/images/the.jpg', 1, 'boisson'),
('Chocolat chaud', 'Chocolat chaud onctueux.', 3.50, '/images/chocolat-chaud.jpg', 1, 'boisson'),
('Limonade artisanale', 'Limonade maison, servie fraîche.', 3.00, '/images/limonade.jpg', 1, 'boisson');

INSERT INTO reservations (nom_client, email_client, telephone_client, date_reservation, statut) VALUES
('Jean Dupont', 'jean.dupont@example.com', '0600000001', '2026-12-05 10:00:00', 'en_attente'),
('Camille Martin', 'camille.martin@example.com', '0600000002', '2026-12-06 15:30:00', 'confirmee');

INSERT INTO reservation_produits (reservation_id, produit_id, quantite) VALUES
(1, 1, 2),
(1, 5, 4),
(2, 4, 1),
(2, 3, 6);