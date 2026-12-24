import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import ManagerPage from './pages/ManagerPage';
import MISPage from './pages/MISPage';
import CEOPage from './pages/CEOPage';
import ProfileError from './components/shared/ProfileError';
import LoadingSpinner from './components/shared/LoadingSpinner';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, profile, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (!profile) return <ProfileError />;
  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return <Navigate to={`/${profile.role}`} replace />;
  }
  return children;
};

const RoleRedirect = () => {
  const { user, profile, loading } = useAuth();
  if (loading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (!profile) return <ProfileError />;
  return <Navigate to={`/${profile.role}`} replace />;
};

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <Routes>
      <Route path="/login" element={user ? <RoleRedirect /> : <LoginPage />} />
      <Route path="/" element={<RoleRedirect />} />
      <Route
        path="/manager"
        element={
          <ProtectedRoute allowedRoles={['manager']}>
            <ManagerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/mis"
        element={
          <ProtectedRoute allowedRoles={['mis']}>
            <MISPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ceo"
        element={
          <ProtectedRoute allowedRoles={['ceo']}>
            <CEOPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
