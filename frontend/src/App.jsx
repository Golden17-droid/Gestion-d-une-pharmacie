import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Login from './pages/auth/Login';

import AdminLayout from './components/layout/AdminLayout';
import PharmacistLayout from './components/layout/PharmacistLayout';

import AdminDashboard from './pages/admin/Dashboard';
import PharmacistDashboard from './pages/pharmacist/Dashboard';

import Medicines from './pages/admin/Medicines';
import Rapports from './pages/admin/Rapports';

import POS from './pages/pharmacist/POS';

import Restock from './pages/pharmacist/Restock';
import RestockRequests from './pages/admin/RestockRequests';
import Suppliers from './pages/admin/Suppliers';
import SalesHistory from './pages/shared/SalesHistory';
import UsersPage from './pages/admin/Users';
import Messages from './pages/admin/Messages';
import ExpiryManagement from './pages/pharmacist/ExpiryManagement';

import Communication from './pages/pharmacist/Communication';
import Notifications from './pages/shared/Notifications';

const PrivateRoute = ({ children, role }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <div>Chargement...</div>;

  if (!user) return <Navigate to="/login" />;

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/pharmacist'} />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/admin" element={
        <PrivateRoute role="admin">
          <AdminLayout>
            <AdminDashboard />
          </AdminLayout>
        </PrivateRoute>
      } />

      <Route path="/admin/users" element={
        <PrivateRoute role="admin">
          <AdminLayout>
            <UsersPage />
          </AdminLayout>
        </PrivateRoute>
      } />

      <Route path="/admin/medicines" element={
        <PrivateRoute role="admin">
          <AdminLayout>
            <Medicines />
          </AdminLayout>
        </PrivateRoute>
      } />

      <Route path="/admin/rapports" element={
        <PrivateRoute role="admin">
          <AdminLayout>
            <Rapports />
          </AdminLayout>
        </PrivateRoute>
      } />

      <Route path="/admin/suppliers" element={
        <PrivateRoute role="admin">
          <AdminLayout>
            <Suppliers />
          </AdminLayout>
        </PrivateRoute>
      } />

      <Route path="/admin/restock" element={
        <PrivateRoute role="admin">
          <AdminLayout>
            <RestockRequests />
          </AdminLayout>
        </PrivateRoute>
      } />

      <Route path="/admin/sales" element={
        <PrivateRoute role="admin">
          <AdminLayout>
            <SalesHistory />
          </AdminLayout>
        </PrivateRoute>
      } />

      <Route path="/admin/messages" element={
        <PrivateRoute role="admin">
          <AdminLayout>
            <Messages />
          </AdminLayout>
        </PrivateRoute>
      } />

      <Route path="/admin/notifications" element={
        <PrivateRoute role="admin">
          <AdminLayout>
            <Notifications />
          </AdminLayout>
        </PrivateRoute>
      } />

      <Route path="/pharmacist" element={
        <PrivateRoute role="pharmacien">
          <PharmacistLayout>
            <PharmacistDashboard />
          </PharmacistLayout>
        </PrivateRoute>
      } />

      <Route path="/pharmacist/pos" element={
        <PrivateRoute role="pharmacien">
          <PharmacistLayout>
            <POS />
          </PharmacistLayout>
        </PrivateRoute>
      } />

      <Route path="/pharmacist/restock" element={
        <PrivateRoute role="pharmacien">
          <PharmacistLayout>
            <Restock />
          </PharmacistLayout>
        </PrivateRoute>
      } />

      <Route path="/pharmacist/sales" element={
        <PrivateRoute role="pharmacien">
          <PharmacistLayout>
            <SalesHistory />
          </PharmacistLayout>
        </PrivateRoute>
      } />

      <Route path="/pharmacist/expiry" element={
        <PrivateRoute role="pharmacien">
          <PharmacistLayout>
            <ExpiryManagement />
          </PharmacistLayout>
        </PrivateRoute>
      } />

      <Route path="/pharmacist/notifications" element={
        <PrivateRoute role="pharmacien">
          <PharmacistLayout>
            <Notifications />
          </PharmacistLayout>
        </PrivateRoute>
      } />



      <Route path="/pharmacist/communication" element={
        <PrivateRoute role="pharmacien">
          <PharmacistLayout>
            <Communication />
          </PharmacistLayout>
        </PrivateRoute>
      } />

      <Route path="/" element={<Navigate to="/login" />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
