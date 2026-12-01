import { getDb, saveDb, clone, withDelay, updateDb } from './db';

const CITY_PREFIX = {
  casablanca: 'CAS',
  rabat: 'RAB',
  marrakech: 'MAR',
  tanger: 'TAN',
  agadir: 'AGA',
  fes: 'FES',
  mohammedia: 'MOH',
};

const PUBLIC_STATUSES = ['published'];

export function normalizeTransaction(value) {
  if (value === 'achat' || value === 'sale') return 'sale';
  if (value === 'location' || value === 'rent') return 'rent';
  return '';
}

function byRecent(a, b) {
  return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
}

export function filterProperties(properties, params = {}) {
  const transaction = normalizeTransaction(params.transaction);
  const city = (params.city || '').toLowerCase().trim();
  const district = (params.district || '').toLowerCase().trim();
  const category = (params.category || '').trim();
  const minPrice = Number(params.minPrice) || 0;
  const maxPrice = Number(params.maxPrice) || 0;
  const minBedrooms = Number(params.bedrooms) || 0;
  const minBathrooms = Number(params.bathrooms) || 0;
  const minSurface = Number(params.minSurface) || 0;
  const query = (params.q || '').toLowerCase().trim();
  const amenities = Array.isArray(params.amenities)
    ? params.amenities
    : (params.amenities || '').split(',').filter(Boolean);
  const sort = params.sort || 'recent';

  const filtered = properties.filter((property) => {
    if (params.publicOnly && !PUBLIC_STATUSES.includes(property.status)) return false;
    if (transaction && property.transaction !== transaction) return false;
    if (city) {
      const cityMatch =
        property.cityId === city ||
        property.city.toLowerCase() === city ||
        property.city.toLowerCase().includes(city) ||
        city.includes(property.cityId);
      if (!cityMatch) return false;
    }
    if (district && !property.district.toLowerCase().includes(district)) return false;
    if (category && property.category !== category) return false;
    if (minPrice && property.price < minPrice) return false;
    if (maxPrice && property.price > maxPrice) return false;
    if (minBedrooms && property.bedrooms < minBedrooms) return false;
    if (minBathrooms && property.bathrooms < minBathrooms) return false;
    if (minSurface && property.surface < minSurface) return false;
    if (amenities.length && !amenities.every((amenity) => property.amenities?.includes(amenity))) return false;
    if (query) {
      const haystack = `${property.title} ${property.city} ${property.district} ${property.reference} ${property.description} ${property.category}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'surface-desc':
      sorted.sort((a, b) => b.surface - a.surface);
      break;
    default:
      sorted.sort(byRecent);
  }

  return sorted;
}

function buildReference(cityId) {
  const prefix = CITY_PREFIX[cityId] || 'MAR';
  const suffix = Math.floor(100 + Math.random() * 900);
  return `REF-${prefix}-${suffix}`;
}

export const propertyService = {
  async getAll() {
    return withDelay(getDb().properties);
  },

  async getPublished() {
    const properties = getDb().properties.filter((property) => property.status === 'published');
    return withDelay(properties.sort(byRecent));
  },

  async getFeatured(limit = 3) {
    const properties = getDb().properties.filter(
      (property) => property.status === 'published' && property.featured,
    );
    return withDelay(properties.slice(0, limit));
  },

  async getById(id) {
    return withDelay(getDb().properties.find((property) => property.id === id) || null);
  },

  async getByOwner(ownerId) {
    const properties = getDb()
      .properties.filter((property) => property.ownerId === ownerId)
      .sort(byRecent);
    return withDelay(properties);
  },

  async search(params = {}) {
    const publicOnly = params.publicOnly !== false;
    const page = Math.max(1, Number(params.page) || 1);
    const perPage = Math.max(1, Number(params.perPage) || 9);
    const filtered = filterProperties(getDb().properties, { ...params, publicOnly });
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const safePage = Math.min(page, totalPages);
    const items = filtered.slice((safePage - 1) * perPage, safePage * perPage);
    return withDelay({ items, total, page: safePage, perPage, totalPages });
  },

  async create(payload, ownerId, status = 'draft') {
    const db = getDb();
    const now = new Date().toISOString().slice(0, 10);
    const property = {
      id: `p-${Date.now()}`,
      reference: buildReference(payload.cityId),
      views: 0,
      verified: false,
      featured: false,
      rejectionReason: null,
      adminMessage: null,
      createdAt: now,
      submittedAt: status === 'pending' ? now : null,
      ...payload,
      ownerId,
      status,
    };
    db.properties.unshift(property);
    saveDb(db);
    return withDelay(property);
  },

  async update(id, patch) {
    const db = getDb();
    const index = db.properties.findIndex((property) => property.id === id);
    if (index === -1) throw new Error('Bien introuvable');
    db.properties[index] = {
      ...db.properties[index],
      ...patch,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    saveDb(db);
    return withDelay(db.properties[index]);
  },

  async remove(id) {
    const db = getDb();
    db.properties = db.properties.filter((property) => property.id !== id);
    db.favorites = Object.fromEntries(
      Object.entries(db.favorites).map(([userId, ids]) => [userId, ids.filter((propertyId) => propertyId !== id)]),
    );
    saveDb(db);
    return withDelay({ id });
  },

  async submit(id) {
    const db = getDb();
    const property = db.properties.find((item) => item.id === id);
    if (!property) throw new Error('Bien introuvable');
    property.status = 'pending';
    property.submittedAt = new Date().toISOString().slice(0, 10);
    property.rejectionReason = null;
    property.adminMessage = null;
    saveDb(db);
    return withDelay(property);
  },

  async approve(id) {
    const db = getDb();
    const property = db.properties.find((item) => item.id === id);
    if (!property) throw new Error('Bien introuvable');
    property.status = 'published';
    property.publishedAt = new Date().toISOString().slice(0, 10);
    property.verified = true;
    property.rejectionReason = null;
    property.adminMessage = null;
    saveDb(db);
    return withDelay(property);
  },

  async reject(id, reason) {
    const db = getDb();
    const property = db.properties.find((item) => item.id === id);
    if (!property) throw new Error('Bien introuvable');
    property.status = 'rejected';
    property.rejectionReason = reason;
    property.adminMessage = null;
    saveDb(db);
    return withDelay(property);
  },

  async requestChanges(id, message) {
    const db = getDb();
    const property = db.properties.find((item) => item.id === id);
    if (!property) throw new Error('Bien introuvable');
    property.status = 'changes_requested';
    property.adminMessage = message;
    saveDb(db);
    return withDelay(property);
  },

  async setStatus(id, status) {
    return this.update(id, { status });
  },

  async incrementViews(id) {
    const db = getDb();
    const property = db.properties.find((item) => item.id === id);
    if (property) {
      property.views = (property.views || 0) + 1;
      saveDb(db);
    }
    return property || null;
  },

  async countByStatus(ownerId) {
    const properties = getDb().properties.filter((property) => property.ownerId === ownerId);
    return withDelay(
      properties.reduce((acc, property) => {
        acc[property.status] = (acc[property.status] || 0) + 1;
        return acc;
      }, {}),
    );
  },

  async getAdminStats() {
    const db = getDb();
    const properties = db.properties;
    return withDelay({
      users: db.users.length,
      owners: db.users.filter((user) => user.role === 'owner').length,
      clients: db.users.filter((user) => user.role === 'client').length,
      properties: properties.length,
      published: properties.filter((property) => property.status === 'published').length,
      pending: properties.filter((property) => property.status === 'pending').length,
      rejected: properties.filter((property) => property.status === 'rejected').length,
      inquiries: db.inquiries.length,
      views: properties.reduce((sum, property) => sum + (property.views || 0), 0),
    });
  },

  async getByIdSync(id) {
    return clone(getDb().properties.find((property) => property.id === id) || null);
  },
};

export { updateDb };
