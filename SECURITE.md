# Sécurité de l'application L&B

## Avant ces changements

- Il n'y avait **aucun compte** ni mot de passe : pas d'espace admin, donc rien à protéger… mais rien pour gérer le site non plus.
- L'API acceptait n'importe quelle donnée (email invalide, date passée, téléphone fantaisiste) et n'avait aucune limite de requêtes : un script pouvait envoyer des milliers de fausses commandes.

## Comment sont stockés les mots de passe

Les comptes admin sont dans la table `admins`. Le mot de passe **n'est jamais stocké en clair** : on stocke seulement son **hash bcrypt** (colonne `mot_de_passe_hash`).

- **Hashage** : transformation à sens unique. À partir du hash on ne peut pas retrouver le mot de passe. À la connexion, on hashe ce que tape l'utilisateur et on compare.
- **Sel (salt)** : bcrypt ajoute une valeur aléatoire à chaque mot de passe. Deux admins avec le même mot de passe ont donc des hash différents, et les « tables arc-en-ciel » (listes de hash précalculés) ne servent à rien.
- **Coût 12** : bcrypt est volontairement lent (environ 0,2 s par essai). Pour nous c'est invisible, mais un attaquant qui vole la base ne peut tester que quelques essais par seconde au lieu de milliards (ce qui serait le cas avec MD5 ou SHA-256).
- Mot de passe de 12 caractères minimum imposé par le script de création.

Créer un admin :

```
node scripts/creer-admin.js <identifiant> <mot_de_passe>
```

(avec Docker : `docker compose exec api node scripts/creer-admin.js <identifiant> <mot_de_passe>`)

## Comment empêcher le vol d'un compte

| Protection | Où | Contre quoi |
|---|---|---|
| **Rate limit connexion** : 5 essais ratés / 15 min par IP | `securite.js` → `limiteConnexion` | Brute force (tester des milliers de mots de passe) |
| **Rate limit formulaires** : 10 envois / 15 min par IP | `limiteFormulaires` sur `/api/reservations` et `/api/contacts` | Spam, fausses commandes |
| **Rate limit général** : 200 requêtes / min par IP | `limiteGenerale` sur `/api` | Surcharge de l'API |
| **Message d'erreur identique** (« Identifiant ou mot de passe incorrect ») | `routes/admin.js` | Deviner quels identifiants existent |
| **Temps de réponse identique** (comparaison avec un hash bidon si l'identifiant n'existe pas) | `routes/admin.js` | Deviner les identifiants en mesurant le temps |
| **Jeton JWT signé, valable 2 h** | `securite.js` | Un jeton volé ne sert pas longtemps ; impossible à fabriquer sans `JWT_SECRET` |
| **Jeton en `sessionStorage`** | `Admin.jsx` | Supprimé à la fermeture de l'onglet |
| **Toutes les routes `/api/admin/*` vérifient le jeton** (`exigerAdmin`) | `routes/admin.js` | Accès à l'admin sans être connecté |
| **Requêtes SQL préparées** (`?`) | toutes les routes | Injection SQL |
| **Validation côté API** (email, téléphone, date future, panier non vide) | `validation.js` | Données invalides envoyées sans passer par le site |
| **Corps JSON limité à 100 ko**, en-tête `X-Powered-By` masqué | `index.js` | Requêtes énormes, indice sur la techno du serveur |

## À configurer

Ajouter dans le fichier `.env` une clé longue et aléatoire :

```
JWT_SECRET=une-longue-chaine-aleatoire
```

On peut en générer une avec : `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Sans elle, l'API en génère une au démarrage (les admins sont déconnectés à chaque redémarrage).

## Pistes pour aller plus loin

- Servir le site en **HTTPS** en production (sinon le mot de passe circule en clair sur le réseau).
- Double authentification (code par email ou application).
- Si l'API est derrière un proxy (Nginx, hébergeur), régler `app.set('trust proxy', 1)` pour que le rate limit voie la vraie IP des visiteurs.
