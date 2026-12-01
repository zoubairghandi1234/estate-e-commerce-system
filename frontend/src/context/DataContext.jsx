import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { propertyService } from '../services/propertyService';
import { inquiryService } from '../services/inquiryService';
import { visitService } from '../services/visitService';
import { favoriteService } from '../services/favoriteService';
import { userService } from '../services/userService';
import { taxonomyService } from '../services/taxonomyService';
import { reportService } from '../services/reportService';
import { recentService } from '../services/recentService';
import { useAuth } from './AuthContext';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [reports, setReports] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [recentIds, setRecentIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const loadedOnce = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [nextProperties, nextInquiries, nextVisits, nextUsers, nextCategories, nextCities, nextReports] =
        await Promise.all([
          propertyService.getAll(),
          inquiryService.getAll(),
          visitService.getAll(),
          userService.list(),
          taxonomyService.getCategories(),
          taxonomyService.getCities(),
          reportService.list(),
        ]);
      setProperties(nextProperties);
      setInquiries(nextInquiries);
      setVisits(nextVisits);
      setUsers(nextUsers);
      setCategories(nextCategories);
      setCities(nextCities);
      setReports(nextReports);
    } finally {
      setLoading(false);
      loadedOnce.current = true;
    }
  }, []);

  const loadUserCollections = useCallback(async () => {
    if (!user) {
      setFavoriteIds([]);
      setRecentIds([]);
      return;
    }
    const [ids, recents] = await Promise.all([
      favoriteService.getIds(user.id),
      recentService.getIds(user.id),
    ]);
    setFavoriteIds(ids);
    setRecentIds(recents);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    loadUserCollections();
  }, [loadUserCollections]);

  const replaceProperty = useCallback((property) => {
    setProperties((current) => {
      const exists = current.some((item) => item.id === property.id);
      return exists ? current.map((item) => (item.id === property.id ? property : item)) : [property, ...current];
    });
  }, []);

  const createProperty = useCallback(async (payload, status = 'draft') => {
    if (!user) throw new Error('Vous devez être connecté.');
    const property = await propertyService.create(payload, user.id, status);
    setProperties((current) => [property, ...current]);
    return property;
  }, [user]);

  const updateProperty = useCallback(async (id, patch) => {
    const updated = await propertyService.update(id, patch);
    replaceProperty(updated);
    return updated;
  }, [replaceProperty]);

  const deleteProperty = useCallback(async (id) => {
    await propertyService.remove(id);
    setProperties((current) => current.filter((property) => property.id !== id));
    setFavoriteIds((current) => current.filter((propertyId) => propertyId !== id));
  }, []);

  const submitProperty = useCallback(async (id) => {
    const updated = await propertyService.submit(id);
    replaceProperty(updated);
    return updated;
  }, [replaceProperty]);

  const approveProperty = useCallback(async (id) => {
    const updated = await propertyService.approve(id);
    replaceProperty(updated);
    return updated;
  }, [replaceProperty]);

  const rejectProperty = useCallback(async (id, reason) => {
    const updated = await propertyService.reject(id, reason);
    replaceProperty(updated);
    return updated;
  }, [replaceProperty]);

  const requestPropertyChanges = useCallback(async (id, message) => {
    const updated = await propertyService.requestChanges(id, message);
    replaceProperty(updated);
    return updated;
  }, [replaceProperty]);

  const setPropertyStatus = useCallback(async (id, status) => {
    const updated = await propertyService.update(id, { status });
    replaceProperty(updated);
    return updated;
  }, [replaceProperty]);

  const recordView = useCallback((propertyId) => {
    if (!user) return;
    recentService.record(user.id, propertyId);
    setRecentIds((current) => [propertyId, ...current.filter((id) => id !== propertyId)].slice(0, 8));
  }, [user]);

  const toggleFavorite = useCallback(async (propertyId) => {
    if (!user) return { favorited: false, requiresAuth: true };
    const result = await favoriteService.toggle(user.id, propertyId);
    setFavoriteIds(result.ids);
    return result;
  }, [user]);

  const removeFavorite = useCallback(async (propertyId) => {
    if (!user) return;
    const ids = await favoriteService.remove(user.id, propertyId);
    setFavoriteIds(ids);
  }, [user]);

  const createInquiry = useCallback(async (payload) => {
    const inquiry = await inquiryService.create(payload);
    setInquiries((current) => [inquiry, ...current]);
    return inquiry;
  }, []);

  const replyToInquiry = useCallback(async (id, message) => {
    const updated = await inquiryService.reply(id, message);
    setInquiries((current) => current.map((item) => (item.id === id ? updated : item)));
    return updated;
  }, []);

  const setInquiryStatus = useCallback(async (id, status) => {
    const updated = await inquiryService.setStatus(id, status);
    setInquiries((current) => current.map((item) => (item.id === id ? updated : item)));
    return updated;
  }, []);

  const createVisit = useCallback(async (payload) => {
    const visit = await visitService.create(payload);
    setVisits((current) => [visit, ...current]);
    return visit;
  }, []);

  const setVisitStatus = useCallback(async (id, status) => {
    const updated = await visitService.setStatus(id, status);
    setVisits((current) => current.map((item) => (item.id === id ? updated : item)));
    return updated;
  }, []);

  const updateUserStatus = useCallback(async (id, status) => {
    const updated = await userService.setStatus(id, status);
    setUsers((current) => current.map((item) => (item.id === id ? updated : item)));
    return updated;
  }, []);

  const updateUserRole = useCallback(async (id, role) => {
    const updated = await userService.setRole(id, role);
    setUsers((current) => current.map((item) => (item.id === id ? updated : item)));
    return updated;
  }, []);

  const setReportStatus = useCallback(async (id, status) => {
    const updated = await reportService.setStatus(id, status);
    setReports((current) =>
      current.map((item) =>
        item.id === id ? { ...item, ...updated, property: item.property } : item,
      ),
    );
    return updated;
  }, []);

  const addCategory = useCallback(async (payload) => {
    const created = await taxonomyService.addCategory(payload);
    const withCount = { ...created, count: 0 };
    setCategories((current) => [...current, withCount]);
    return withCount;
  }, []);

  const removeCategory = useCallback(async (id) => {
    await taxonomyService.removeCategory(id);
    setCategories((current) => current.filter((category) => category.id !== id));
  }, []);

  const addCity = useCallback(async (payload) => {
    const created = await taxonomyService.addCity(payload);
    setCities((current) => [...current, { ...created, count: 0 }]);
    return created;
  }, []);

  const removeCity = useCallback(async (id) => {
    await taxonomyService.removeCity(id);
    setCities((current) => current.filter((city) => city.id !== id));
  }, []);

  const getUser = useCallback((id) => users.find((item) => item.id === id) || null, [users]);
  const getProperty = useCallback(
    (id) => properties.find((property) => property.id === id) || null,
    [properties],
  );

  const value = useMemo(
    () => ({
      loading,
      properties,
      inquiries,
      visits,
      users,
      categories,
      cities,
      reports,
      favoriteIds,
      recentIds,
      reload: load,
      getUser,
      getProperty,
      createProperty,
      updateProperty,
      deleteProperty,
      submitProperty,
      approveProperty,
      rejectProperty,
      requestPropertyChanges,
      setPropertyStatus,
      recordView,
      toggleFavorite,
      removeFavorite,
      createInquiry,
      replyToInquiry,
      setInquiryStatus,
      createVisit,
      setVisitStatus,
      updateUserStatus,
      updateUserRole,
      setReportStatus,
      addCategory,
      removeCategory,
      addCity,
      removeCity,
    }),
    [
      loading,
      properties,
      inquiries,
      visits,
      users,
      categories,
      cities,
      reports,
      favoriteIds,
      recentIds,
      load,
      getUser,
      getProperty,
      createProperty,
      updateProperty,
      deleteProperty,
      submitProperty,
      approveProperty,
      rejectProperty,
      requestPropertyChanges,
      setPropertyStatus,
      recordView,
      toggleFavorite,
      removeFavorite,
      createInquiry,
      replyToInquiry,
      setInquiryStatus,
      createVisit,
      setVisitStatus,
      updateUserStatus,
      updateUserRole,
      setReportStatus,
      addCategory,
      removeCategory,
      addCity,
      removeCity,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData doit être utilisé dans DataProvider');
  return context;
}
