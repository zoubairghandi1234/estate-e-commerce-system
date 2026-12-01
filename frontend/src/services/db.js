import { createSeedDatabase } from '../data/mockData';
import { CATEGORIES, CITIES } from '../utils/constants';
import { readStored, writeStored, removeStored } from '../utils/storage';

const DB_KEY = 'db';
const DB_VERSION = 2;

function buildDatabase() {
  const seed = createSeedDatabase();
  return {
    ...seed,
    version: DB_VERSION,
    categories: CATEGORIES.map((category) => ({ ...category })),
    cities: CITIES.map((city) => ({ ...city, districts: [...city.districts] })),
  };
}

export function getDb() {
  const stored = readStored(DB_KEY, null);
  if (!stored || stored.version !== DB_VERSION) {
    const fresh = buildDatabase();
    writeStored(DB_KEY, fresh);
    return fresh;
  }
  if (!stored.categories) stored.categories = CATEGORIES.map((category) => ({ ...category }));
  if (!stored.cities) stored.cities = CITIES.map((city) => ({ ...city, districts: [...city.districts] }));
  return stored;
}

export function saveDb(db) {
  writeStored(DB_KEY, db);
  return db;
}

export function updateDb(mutator) {
  const db = getDb();
  const result = mutator(db);
  saveDb(db);
  return result;
}

export function resetDb() {
  removeStored(DB_KEY);
  return getDb();
}

export function clone(value) {
  return structuredClone(value);
}

export async function withDelay(value, ms = 140) {
  await new Promise((resolve) => setTimeout(resolve, ms));
  return clone(value);
}
