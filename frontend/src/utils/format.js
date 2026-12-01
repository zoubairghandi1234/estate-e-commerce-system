const numberFormatter = new Intl.NumberFormat('fr-FR');

export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return numberFormatter.format(Number(value)).replace(/\u202f|\u00a0/g, ' ');
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return Number(count) > 1 ? plural : singular;
}

export function formatMAD(value) {
  return `${formatNumber(value)} MAD`;
}

export function formatPrice(property) {
  if (!property || !property.price) return '—';
  return property.transaction === 'rent'
    ? `${formatMAD(property.price)} / mois`
    : formatMAD(property.price);
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(date)
    .replace('.', '.');
}

export function formatShortDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function formatRelativeDate(value) {
  if (!value) return '';
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return "Aujourd'hui";
  if (days === 1) return 'Hier';
  if (days < 7) return `Il y a ${days} jours`;
  if (days < 30) return `Il y a ${Math.floor(days / 7)} sem.`;
  return formatDate(value);
}

export function propertySpecs(property, { short = false } = {}) {
  if (!property) return '';
  const parts = [];
  if (property.category !== 'terrain' && property.category !== 'bureau') {
    parts.push(`${property.bedrooms} ch`);
  } else if (property.bedrooms > 0) {
    parts.push(`${property.bedrooms} ch`);
  }
  parts.push(`${property.bathrooms} sdb`);
  parts.push(`${formatNumber(property.surface)} m²`);
  return parts.join(short ? ' • ' : ' • ');
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function slugify(value = '') {
  return value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}
