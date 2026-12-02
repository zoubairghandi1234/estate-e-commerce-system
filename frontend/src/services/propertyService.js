import api from './api';

const PUBLIC_STATUSES = ['published'];

export function normalizeTransaction(value) {
  if (value === 'achat' || value === 'sale') return 'sale';
  if (value === 'location' || value === 'rent') return 'rent';
  return '';
}

function byRecent(a, b) {
  return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
}

/**
 * Client-side filtering kept for the existing search page. The backend exposes
 * the same filters through GET /properties and remains the source of truth.
 */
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

function queryParams(params = {}) {
  const query = {
    transaction: params.transaction || undefined,
    city: params.city || undefined,
    district: params.district || undefined,
    category: params.category || undefined,
    minPrice: params.minPrice || undefined,
    maxPrice: params.maxPrice || undefined,
    bedrooms: params.bedrooms || undefined,
    bathrooms: params.bathrooms || undefined,
    minSurface: params.minSurface || undefined,
    maxSurface: params.maxSurface || undefined,
    furnished: params.furnished === true ? true : undefined,
    parking: params.parking === true ? true : undefined,
    amenities: Array.isArray(params.amenities) ? params.amenities.join(',') || undefined : params.amenities || undefined,
    q: params.q || undefined,
    sort: params.sort || 'recent',
    page: params.page || 1,
    perPage: params.perPage || 12,
    featured: params.featured === true ? true : undefined,
  };
  Object.keys(query).forEach((key) => query[key] === undefined && delete query[key]);
  return query;
}

export const propertyService = {
  async getAllAdmin() {
    const { data } = await api.get('/admin/properties', { params: { perPage: 100 } });
    return data.items;
  },

  async getPublished() {
    const { data } = await api.get('/properties', { params: { perPage: 100, sort: 'recent' } });
    return data.items;
  },

  async getFeatured(limit = 3) {
    const { data } = await api.get('/properties', { params: { featured: true, perPage: limit } });
    return data.items;
  },

  async getById(id) {
    try {
      const { data } = await api.get(`/properties/${id}`);
      return data;
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }
  },

  async getByOwner() {
    const { data } = await api.get('/owner/properties');
    return data;
  },

  async search(params = {}) {
    const endpoint = params.publicOnly === false ? '/admin/properties' : '/properties';
    const { data } = await api.get(endpoint, { params: queryParams(params) });
    return data;
  },

  async create(payload, _ownerId, status = 'draft') {
    const { data } = await api.post('/properties', payload, { params: { status } });
    return data;
  },

  async update(id, patch) {
    const { data } = await api.put(`/properties/${id}`, patch);
    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/properties/${id}`);
    return { id, ...data };
  },

  async submit(id) {
    const { data } = await api.post(`/properties/${id}/submit`);
    return data;
  },

  async approve(id, note) {
    const { data } = await api.post(`/admin/properties/${id}/approve`, { note: note || null });
    return data;
  },

  async reject(id, reason) {
    const { data } = await api.post(`/admin/properties/${id}/reject`, { reason });
    return data;
  },

  async requestChanges(id, message) {
    const { data } = await api.post(`/admin/properties/${id}/request-changes`, { message });
    return data;
  },

  async setStatus(id, status) {
    const { data } = await api.patch(`/properties/${id}/status`, { status });
    return data;
  },

  async incrementViews(id) {
    const { data } = await api.post(`/properties/${id}/view`);
    return data;
  },

  async uploadImages(files) {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('files', file));
    const { data } = await api.post('/uploads', formData);
    return data.files.map((file) => file.url);
  },

  async countByStatus() {
    const { data } = await api.get('/owner/stats');
    return data;
  },

  async getAdminStats() {
    const { data } = await api.get('/admin/stats');
    return data;
  },
};
