import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import Layout from '../components/Layout';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import UsersPage from '../pages/UsersPage';
import LocationsPage from '../pages/LocationsPage';
import GoodsPage from '../pages/GoodsPage';
import StockPage from '../pages/StockPage';
import MovementsPage from '../pages/MovementsPage';
import RolesPage from '../pages/RolesPage';
import AuditPage from '../pages/AuditPage';

function WithLayout({ children }) {
  return <Layout>{children}</Layout>;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<WithLayout><DashboardPage /></WithLayout>} />
        <Route path="/users" element={<WithLayout><UsersPage /></WithLayout>} />
        <Route path="/locations" element={<WithLayout><LocationsPage /></WithLayout>} />
        <Route path="/goods" element={<WithLayout><GoodsPage /></WithLayout>} />
        <Route path="/stock" element={<WithLayout><StockPage /></WithLayout>} />
        <Route path="/movements" element={<WithLayout><MovementsPage /></WithLayout>} />
        <Route path="/roles" element={<WithLayout><RolesPage /></WithLayout>} />
        <Route path="/audit" element={<WithLayout><AuditPage /></WithLayout>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
