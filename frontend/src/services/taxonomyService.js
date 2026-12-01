import { getDb, saveDb, withDelay } from './db';
import { slugify } from '../utils/format';

export const taxonomyService = {
  async getCategories() {
    const db = getDb();
    const categories = db.categories.map((category) => ({
      ...category,
      count: db.properties.filter(
        (property) => property.category === category.id && property.status === 'published',
      ).length,
    }));
    return withDelay(categories);
  },

  async getCities() {
    const db = getDb();
    const cities = db.cities.map((city) => ({
      ...city,
      count: db.properties.filter(
        (property) => property.cityId === city.id && property.status === 'published',
      ).length,
    }));
    return withDelay(cities);
  },

  async addCategory(payload) {
    const db = getDb();
    const id = slugify(payload.label);
    if (db.categories.some((category) => category.id === id)) {
      throw new Error('Cette catégorie existe déjà.');
    }
    const category = {
      id,
      label: payload.label,
      plural: payload.plural || `${payload.label}s`,
      icon: payload.icon || 'home',
      description: payload.description || '',
    };
    db.categories.push(category);
    saveDb(db);
    return withDelay(category);
  },

  async removeCategory(id) {
    const db = getDb();
    db.categories = db.categories.filter((category) => category.id !== id);
    saveDb(db);
    return withDelay({ id });
  },

  async addCity(payload) {
    const db = getDb();
    const id = slugify(payload.name);
    if (db.cities.some((city) => city.id === id)) {
      throw new Error('Cette ville existe déjà.');
    }
    const city = {
      id,
      name: payload.name,
      region: payload.region || 'Maroc',
      image: payload.image || '/images/cities/casablanca.jpg',
      listings: 0,
      districts: (payload.districts || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    };
    db.cities.push(city);
    saveDb(db);
    return withDelay(city);
  },

  async removeCity(id) {
    const db = getDb();
    db.cities = db.cities.filter((city) => city.id !== id);
    saveDb(db);
    return withDelay({ id });
  },
};
