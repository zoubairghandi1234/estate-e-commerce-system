export const APP_NAME = 'MAROC IMMO';

export const DEMO_PASSWORD = 'demo1234';

export const DEMO_ACCOUNTS = [
  {
    role: 'admin',
    label: 'Admin',
    name: 'Nadia Tazi',
    email: 'admin@marocimmo.ma',
    description: 'Modération & plateforme',
  },
  {
    role: 'client',
    label: 'Client',
    name: 'Salma Bennani',
    email: 'client@marocimmo.ma',
    description: 'Recherche & favoris',
  },
  {
    role: 'owner',
    label: 'Propriétaire',
    name: 'Karim El Mansouri',
    email: 'owner@marocimmo.ma',
    description: 'Annonces & demandes',
  },
];

export const TRANSACTIONS = [
  { value: 'sale', label: 'Achat', param: 'achat' },
  { value: 'rent', label: 'Location', param: 'location' },
];

export const CATEGORIES = [
  { id: 'appartement', label: 'Appartement', plural: 'Appartements', icon: 'apartment', description: 'Appartements modernes et familiaux' },
  { id: 'villa', label: 'Villa', plural: 'Villas', icon: 'villa', description: 'Villas avec jardin et piscine' },
  { id: 'maison-riad', label: 'Maison / Riad', plural: 'Maisons & Riads', icon: 'house', description: 'Maisons de caractère et riads' },
  { id: 'terrain', label: 'Terrain', plural: 'Terrains', icon: 'landscape', description: 'Terrains constructibles et agricoles' },
  { id: 'local-commercial', label: 'Local commercial', plural: 'Commerces', icon: 'storefront', description: 'Locaux commerciaux bien situés' },
  { id: 'bureau', label: 'Bureau', plural: 'Bureaux', icon: 'corporate_fare', description: 'Plateaux et bureaux professionnels' },
];

export const CITIES = [
  {
    id: 'casablanca',
    name: 'Casablanca',
    region: 'Casablanca-Settat',
    image: '/images/cities/casablanca.jpg',
    listings: 4280,
    districts: ['Anfa / Racine', 'Maarif', 'Casablanca Finance City', 'Ain Diab', 'Bouskoura', 'Californie', 'Gauthier'],
  },
  {
    id: 'rabat',
    name: 'Rabat',
    region: 'Rabat-Salé-Kénitra',
    image: '/images/cities/rabat.jpg',
    listings: 2140,
    districts: ['Agdal', 'Souissi', 'Hassan', 'Hay Riad', 'Océan'],
  },
  {
    id: 'marrakech',
    name: 'Marrakech',
    region: 'Marrakech-Safi',
    image: '/images/cities/marrakech.jpg',
    listings: 1890,
    districts: ['Médina', 'Guéliz', 'Hivernage', 'Route de l’Ourika'],
  },
  {
    id: 'tanger',
    name: 'Tanger',
    region: 'Tanger-Tétouan-Al Hoceïma',
    image: '/images/cities/tanger.jpg',
    listings: 1520,
    districts: ['Malabata', 'Centre-ville', 'Marshan', 'Iberia'],
  },
  {
    id: 'agadir',
    name: 'Agadir',
    region: 'Souss-Massa',
    image: '/images/cities/agadir.jpg',
    listings: 940,
    districts: ['Marina', 'Founty', 'Sonaba'],
  },
  {
    id: 'fes',
    name: 'Fès',
    region: 'Fès-Meknès',
    image: '/images/cities/fes.jpg',
    listings: 780,
    districts: ['Médina', 'Ville Nouvelle', 'Saïss'],
  },
  {
    id: 'mohammedia',
    name: 'Mohammedia',
    region: 'Casablanca-Settat',
    image: '/images/cities/mohammedia.jpg',
    listings: 620,
    districts: ['Centre', 'Plage', 'Al Alia'],
  },
  {
    id: 'essaouira',
    name: 'Essaouira',
    region: 'Marrakech-Safi',
    image: '/images/cities/casablanca.jpg',
    listings: 310,
    districts: ['Médina', 'Plage', 'Diabat'],
  },
];

export const AMENITIES = [
  { id: 'ascenseur', label: 'Ascenseur' },
  { id: 'parking', label: 'Parking / Garage' },
  { id: 'terrasse', label: 'Terrasse' },
  { id: 'climatisation', label: 'Climatisation' },
  { id: 'piscine', label: 'Piscine' },
  { id: 'jardin', label: 'Jardin' },
  { id: 'meuble', label: 'Meublé' },
  { id: 'concierge', label: 'Concierge 24/7' },
  { id: 'securite', label: 'Sécurité 24/7' },
  { id: 'double-vitrage', label: 'Double vitrage' },
  { id: 'cuisine-equipee', label: 'Cuisine équipée' },
  { id: 'cheminee', label: 'Cheminée' },
];

export const STATUS_META = {
  draft: { label: 'Brouillon', short: 'Brouillon', className: 'bg-primary-container text-on-primary-container' },
  pending: { label: 'En attente de validation', short: 'En attente', className: 'bg-warning-container text-on-warning-container' },
  approved: { label: 'Approuvée', short: 'Approuvée', className: 'bg-success-container text-on-success-container' },
  published: { label: 'Publiée', short: 'Publiée', className: 'bg-success-container text-on-success-container' },
  rejected: { label: 'Rejetée', short: 'Rejetée', className: 'bg-error-container text-on-error-container' },
  changes_requested: { label: 'Modifications demandées', short: 'Modifications', className: 'bg-warning-container text-on-warning-container' },
  sold: { label: 'Vendu', short: 'Vendu', className: 'bg-surface-container text-on-surface-variant' },
  rented: { label: 'Loué', short: 'Loué', className: 'bg-surface-container text-on-surface-variant' },
  suspended: { label: 'Suspendue', short: 'Suspendue', className: 'bg-error-container text-on-error-container' },
};

export const INQUIRY_STATUS_META = {
  sent: { label: 'Envoyée', ownerLabel: 'Nouveau', className: 'bg-warning-container text-on-warning-container' },
  viewed: { label: 'Vue', ownerLabel: 'Vue', className: 'bg-primary-container text-on-primary-container' },
  replied: { label: 'Répondue', ownerLabel: 'Répondu', className: 'bg-success-container text-on-success-container' },
  closed: { label: 'Clôturée', ownerLabel: 'Clôturée', className: 'bg-surface-container text-on-surface-variant' },
};

export const VISIT_STATUS_META = {
  pending: { label: 'En attente', className: 'bg-warning-container text-on-warning-container' },
  confirmed: { label: 'Confirmée', className: 'bg-success-container text-on-success-container' },
  declined: { label: 'Refusée', className: 'bg-error-container text-on-error-container' },
  cancelled: { label: 'Annulée', className: 'bg-surface-container text-on-surface-variant' },
  completed: { label: 'Effectuée', className: 'bg-primary-container text-on-primary-container' },
};

export const PROPERTY_STATUS_FILTERS = [
  { id: 'all', label: 'Toutes' },
  { id: 'published', label: 'Publiées' },
  { id: 'pending', label: 'En attente' },
  { id: 'rejected', label: 'Rejetées' },
  { id: 'draft', label: 'Brouillons' },
];

export const SORT_OPTIONS = [
  { value: 'recent', label: 'Plus récentes' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' },
  { value: 'surface-desc', label: 'Surface décroissante' },
];

export const PAGE_SIZE = 9;

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

export const LANGUAGE_OPTIONS = ['FR', 'AR', 'EN'];
