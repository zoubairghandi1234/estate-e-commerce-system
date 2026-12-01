import { Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import ClientLayout from '../layouts/ClientLayout';
import OwnerLayout from '../layouts/OwnerLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import HomePage from '../pages/public/HomePage';
import SearchPage from '../pages/public/SearchPage';
import CategoriesPage from '../pages/public/CategoriesPage';
import PropertyDetailsPage from '../pages/public/PropertyDetailsPage';
import DepositPage from '../pages/public/DepositPage';
import AuthPage from '../pages/auth/AuthPage';
import ClientDashboard from '../pages/client/ClientDashboard';
import ClientFavorites from '../pages/client/ClientFavorites';
import ClientInquiries from '../pages/client/ClientInquiries';
import ClientVisits from '../pages/client/ClientVisits';
import ClientRecent from '../pages/client/ClientRecent';
import ClientProfile from '../pages/client/ClientProfile';
import ClientSettings from '../pages/client/ClientSettings';
import OwnerDashboard from '../pages/owner/OwnerDashboard';
import OwnerProperties from '../pages/owner/OwnerProperties';
import OwnerPropertyWizard from '../pages/owner/OwnerPropertyWizard';
import OwnerInquiries from '../pages/owner/OwnerInquiries';
import OwnerVisits from '../pages/owner/OwnerVisits';
import OwnerProfile from '../pages/owner/OwnerProfile';
import OwnerSettings from '../pages/owner/OwnerSettings';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminModeration from '../pages/admin/AdminModeration';
import AdminReviewPage from '../pages/admin/AdminReviewPage';
import AdminProperties from '../pages/admin/AdminProperties';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminOwners from '../pages/admin/AdminOwners';
import AdminClients from '../pages/admin/AdminClients';
import AdminCategories from '../pages/admin/AdminCategories';
import AdminCities from '../pages/admin/AdminCities';
import AdminInquiries from '../pages/admin/AdminInquiries';
import AdminReports from '../pages/admin/AdminReports';
import AdminSettings from '../pages/admin/AdminSettings';
import NotFoundPage from '../pages/system/NotFoundPage';
import UnauthorizedPage from '../pages/system/UnauthorizedPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="acheter" element={<SearchPage baseTransaction="achat" />} />
        <Route path="louer" element={<SearchPage baseTransaction="location" />} />
        <Route path="recherche" element={<SearchPage />} />
        <Route path="villes/:city" element={<SearchPage />} />
        <Route path="properties/:id" element={<PropertyDetailsPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="deposer" element={<DepositPage />} />
        <Route path="unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />

      <Route element={<ProtectedRoute allowedRoles={['client']} />}>
        <Route path="client" element={<ClientLayout />}>
          <Route index element={<ClientDashboard />} />
          <Route path="favorites" element={<ClientFavorites />} />
          <Route path="inquiries" element={<ClientInquiries />} />
          <Route path="visits" element={<ClientVisits />} />
          <Route path="recent" element={<ClientRecent />} />
          <Route path="profile" element={<ClientProfile />} />
          <Route path="settings" element={<ClientSettings />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['owner']} />}>
        <Route path="owner" element={<OwnerLayout />}>
          <Route index element={<OwnerDashboard />} />
          <Route path="properties" element={<OwnerProperties key="all" />} />
          <Route path="properties/new" element={<OwnerPropertyWizard />} />
          <Route path="properties/:id/edit" element={<OwnerPropertyWizard />} />
          <Route path="pending" element={<OwnerProperties key="pending" statusFilter="pending" />} />
          <Route path="published" element={<OwnerProperties key="published" statusFilter="published" />} />
          <Route path="rejected" element={<OwnerProperties key="rejected" statusFilter="rejected" />} />
          <Route path="inquiries" element={<OwnerInquiries />} />
          <Route path="visits" element={<OwnerVisits />} />
          <Route path="profile" element={<OwnerProfile />} />
          <Route path="settings" element={<OwnerSettings />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="properties/pending" element={<AdminModeration />} />
          <Route path="properties/:id/review" element={<AdminReviewPage />} />
          <Route path="properties" element={<AdminProperties />} />
          <Route path="users" element={<AdminUsers key="all" />} />
          <Route path="owners" element={<AdminOwners key="owners" />} />
          <Route path="clients" element={<AdminClients key="clients" />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="cities" element={<AdminCities />} />
          <Route path="inquiries" element={<AdminInquiries />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Route>
    </Routes>
  );
}
