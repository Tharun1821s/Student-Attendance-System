import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRole, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-500 text-sm font-medium">Loading session...</div>
      </div>
    );
  }

  if (!user) {
    const target = allowedRole === 'staff' ? '/staff/login' : '/student/login';
    return <Navigate to={target} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const home = user.role === 'staff' ? '/staff/dashboard' : '/student/dashboard';
    return <Navigate to={home} replace />;
  }

  return children;
}
