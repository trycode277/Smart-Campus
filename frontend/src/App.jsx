import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import BookingDashboard from './pages/BookingDashboard.jsx';

function ProtectedRoute({ children, allowedRoles }) {
  const stored = localStorage.getItem('user');
  if (!stored) return <Navigate to="/login" replace />;

  const user = JSON.parse(stored);
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to correct dashboard based on role
    if (user.role === 'admin') return <Navigate to="/admin-dashboard" replace />;
    return <Navigate to="/booking-dashboard" replace />;
  }

  return children;
}

function GuestRoute({ children }) {
  const stored = localStorage.getItem('user');
  if (!stored) return children;

  const user = JSON.parse(stored);
  if (user.role === 'admin') return <Navigate to="/admin-dashboard" replace />;
  return <Navigate to="/booking-dashboard" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking-dashboard"
          element={
            <ProtectedRoute allowedRoles={['student', 'faculty']}>
              <BookingDashboard />
            </ProtectedRoute>
          }
        />
        {/* Legacy redirect */}
        <Route path="/dashboard" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
