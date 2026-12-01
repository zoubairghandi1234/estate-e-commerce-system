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

## Démarrage

```bash
cd frontend
npm install
npm run dev
```

L’application est servie par défaut sur `http://localhost:5173`.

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

## Données de démonstration

Aucun backend n’est requis. Les données sont persistées dans `localStorage` et amorcées depuis `src/data/mockData.js` (20 biens, utilisateurs, demandes, visites, favoris, signalements, paramètres).

Pour réinitialiser la démonstration, vider les clés `marocimmo_*` du `localStorage` puis recharger la page.

## Organisation

```
src/
  components/     # UI commune, formulaires, cartes et tableaux
  context/        # Auth, données, toasts
  data/           # Jeu de données de démonstration
  layouts/        # Coquilles Client / Propriétaire / Admin
  pages/          # Pages publiques, auth, dashboards
  routes/         # Arbre de routes et garde par rôle
  services/       # Services asynchrones prêts à brancher sur FastAPI
  utils/          # Constantes, formatage, helpers
public/images/    # Visuels locaux (biens, villes, avatars)
```

Les services de `src/services/` exposent une API asynchrone (`list`, `get`, `create`, `update`, …) et centralisent les règles métier (statuts, filtres, favoris). Ils peuvent être remplacés par des appels Axios vers FastAPI sans modifier les pages.

## Crédits

Voir [`IMAGE_CREDITS.md`](../IMAGE_CREDITS.md) pour les photographies de villes.
