import { getDb, withDelay } from './db';

const WEEK = [
  { day: 'Lun', factor: 0.62 },
  { day: 'Mar', factor: 0.84 },
  { day: 'Mer', factor: 1.12 },
  { day: 'Jeu', factor: 0.74 },
  { day: 'Ven', factor: 1.28 },
  { day: 'Sam', factor: 1.05 },
  { day: 'Dim', factor: 0.78 },
];

export const dashboardService = {
  async getClientOverview(clientId) {
    const db = getDb();
    const favorites = db.favorites[clientId] || [];
    const inquiries = db.inquiries.filter((inquiry) => inquiry.clientId === clientId);
    const visits = db.visits.filter((visit) => visit.clientId === clientId);
    return withDelay({
      favoritesCount: favorites.length,
      activeInquiries: inquiries.filter((inquiry) => inquiry.status !== 'closed').length,
      replies: inquiries.filter((inquiry) => inquiry.status === 'replied').length,
      visitsCount: visits.filter((visit) => ['pending', 'confirmed'].includes(visit.status)).length,
      upcomingVisits: visits
        .filter((visit) => ['pending', 'confirmed'].includes(visit.status))
        .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`))
        .slice(0, 3),
      recentIds: db.recentViews[clientId] || [],
    });
  },

  async getOwnerOverview(ownerId) {
    const db = getDb();
    const properties = db.properties.filter((property) => property.ownerId === ownerId);
    const inquiries = db.inquiries.filter((inquiry) => inquiry.ownerId === ownerId);
    const visits = db.visits.filter((visit) => visit.ownerId === ownerId);
    const totalViews = properties.reduce((sum, property) => sum + (property.views || 0), 0);
    const maxFactor = Math.max(...WEEK.map((item) => item.factor));
    const weeklyViews = WEEK.map((item) => ({
      day: item.day,
      views: Math.round(((totalViews || 1000) / 12) * (item.factor / maxFactor) + 0.1),
    }));
    return withDelay({
      total: properties.length,
      published: properties.filter((property) => property.status === 'published').length,
      pending: properties.filter((property) => property.status === 'pending').length,
      rejected: properties.filter((property) => property.status === 'rejected').length,
      draft: properties.filter((property) => property.status === 'draft').length,
      inquiries: inquiries.length,
      newInquiries: inquiries.filter((inquiry) => inquiry.status === 'sent').length,
      visits: visits.length,
      pendingVisits: visits.filter((visit) => visit.status === 'pending').length,
      views: totalViews,
      weeklyViews,
      recentProperties: [...properties].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4),
    });
  },

  async getAdminOverview() {
    const db = getDb();
    const properties = db.properties;
    const cities = db.cities;
    const published = properties.filter((property) => property.status === 'published');
    const totalPublished = published.length || 1;
    const cityDistribution = cities
      .map((city) => {
        const count = published.filter((property) => property.cityId === city.id).length;
        return { name: city.name, count, percent: Math.round((count / totalPublished) * 100) };
      })
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count);

    const transactionSplit = [
      {
        name: 'Achat',
        value: published.filter((property) => property.transaction === 'sale').length,
      },
      {
        name: 'Location',
        value: published.filter((property) => property.transaction === 'rent').length,
      },
    ];

    const latestSubmissions = properties
      .filter((property) => ['pending', 'published', 'rejected', 'changes_requested'].includes(property.status))
      .sort((a, b) => new Date(b.submittedAt || b.createdAt) - new Date(a.submittedAt || a.createdAt))
      .slice(0, 4);

    return withDelay({
      users: db.users.length,
      owners: db.users.filter((user) => user.role === 'owner').length,
      clients: db.users.filter((user) => user.role === 'client').length,
      properties: properties.length,
      published: published.length,
      pending: properties.filter((property) => property.status === 'pending').length,
      rejected: properties.filter((property) => property.status === 'rejected').length,
      inquiries: db.inquiries.length,
      visits: db.visits.length,
      reports: db.reports.filter((report) => report.status === 'open').length,
      cityDistribution,
      transactionSplit,
      latestSubmissions,
    });
  },
};
