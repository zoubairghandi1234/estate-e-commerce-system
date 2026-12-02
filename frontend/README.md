# MAROC IMMO — Frontend

Interface complète de la plateforme immobilière MAROC IMMO : site public, espaces Client / Propriétaire / Admin, tunnel de dépôt d’annonce en 8 étapes et workflow de modération.

## Stack

- React 18 + JavaScript (Vite)
- React Router DOM 6
- Tailwind CSS 3 (design tokens Stitch)
- React Hook Form + Zod
- Axios
- Lucide React
- Recharts

## Prérequis

Le frontend consomme l’API FastAPI du dossier `backend/`. Démarrez d’abord PostgreSQL, les migrations et le seed, puis le backend sur `http://localhost:8000` (voir le [`README` racine](../README.md)).

## Démarrage

```bash
cd frontend
npm install
npm run dev
```

L’application est servie par défaut sur `http://localhost:5173`. Vite proxifie `/api` et `/uploads` vers `http://localhost:8000`, donc le navigateur reste en same-origin en développement.

Pour appeler directement une autre instance de l’API :

```bash
VITE_API_URL=http://localhost:8000/api/v1 npm run dev
```

```bash
npm run build    # build de production dans dist/
npm run preview  # prévisualiser le build
```

## Comptes de démonstration

Mot de passe commun : `demo1234`

| Rôle | Email |
| --- | --- |
| Admin | `admin@marocimmo.ma` |
| Client | `client@marocimmo.ma` |
| Propriétaire | `owner@marocimmo.ma` |

Les boutons de la section « Comptes de démonstration » de la page de connexion préremplissent le formulaire.

## Parcours principal

- **Public** : accueil, achat/location, recherche filtrée, détail d’un bien, catégories, villes, dépôt d’annonce.
- **Client** : aperçu, favoris, demandes envoyées, demandes de visite, biens consultés récemment, profil, paramètres.
- **Propriétaire** : tableau de bord, annonces (brouillons, en attente, publiées, rejetées), demandes clients, visites, profil, paramètres, assistant de publication en 8 étapes.
- **Admin** : vue d’ensemble, file de modération (approuver / rejeter / demander des modifications), tous les biens, utilisateurs, propriétaires, clients, catégories, villes, demandes, signalements, paramètres.

Le site public n’affiche que les annonces au statut `published`. Un propriétaire peut prévisualiser ses propres annonces ; l’admin peut prévisualiser tous les statuts.

## Données et authentification

Toutes les données viennent de l’API (`backend/`, base PostgreSQL). Aucune couche de données mock ou `localStorage` ne subsiste : le jeu de démonstration est chargé par le seed backend (`backend/app/seed_data.json`).

- `services/api.js` : instance Axios, injection du bearer, rafraîchissement automatique du token sur `401`, messages d’erreur lisibles.
- `AuthContext` : restaure la session via `/auth/me`, expose `initializing` pour éviter les redirections prématurées, puis gère login / register / logout / profil / mot de passe.
- `DataContext` : charge les données selon le rôle (admin : tout ; propriétaire : ses annonces + le catalogue publié ; client/visiteur : catalogue publié + favoris, demandes et visites personnels) tout en conservant l’API utilisée par les pages.
- `ImageUploader` : envoi multipart réel vers `POST /uploads` (JPG/PNG/WebP, 5 Mo max, 10 photos par annonce).

Les tokens sont conservés dans `localStorage` (`marocimmo_access`, `marocimmo_refresh`). La déconnexion révoque le refresh token côté serveur. Le backend peut également utiliser un cookie HttpOnly `marocimmo_refresh`.

Pour repartir d’une base propre, relancez le seed backend :

```bash
cd ../backend
uv run python -m app.seed
```

## Organisation

```
src/
  components/     # UI commune, formulaires, cartes et tableaux
  context/        # Auth, données, toasts
  layouts/        # Coquilles Client / Propriétaire / Admin
  pages/          # Pages publiques, auth, dashboards
  routes/         # Arbre de routes et garde par rôle
  services/       # Clients Axios par domaine
  utils/          # Constantes, formatage, helpers
public/images/    # Visuels locaux (biens, villes, avatars)
```

Les services de `src/services/` exposent une API asynchrone (`list`, `get`, `create`, `update`, …) et centralisent les règles métier (statuts, filtres, favoris). Chaque service appelle `/api/v1` et renvoie les DTO camelCase attendus par les pages.

## Crédits

Voir [`IMAGE_CREDITS.md`](../IMAGE_CREDITS.md) pour les photographies de villes.
