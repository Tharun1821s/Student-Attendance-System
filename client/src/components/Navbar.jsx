import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const STAFF_LINKS = [
  { to: '/staff/dashboard', label: 'Dashboard' },
  { to: '/staff/attendance', label: 'Mark Attendance' },
  { to: '/staff/subjects', label: 'Subjects & Students' },
  { to: '/staff/reports', label: 'Reports' },
];

const STUDENT_LINKS = [
  { to: '/student/dashboard', label: 'Dashboard' },
  { to: '/student/history', label: 'Attendance Log' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const links = user.role === 'staff' ? STAFF_LINKS : STUDENT_LINKS;
  const isStaff = user.role === 'staff';

  function handleLogout() {
    const target = isStaff ? '/staff/login' : '/student/login';
    logout();
    navigate(target);
  }

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            to={isStaff ? '/staff/dashboard' : '/student/dashboard'}
            className="flex items-center gap-2 font-bold text-slate-900 text-lg"
          >
            <GraduationCap className={isStaff ? 'w-6 h-6 text-indigo-600' : 'w-6 h-6 text-emerald-600'} />
            <span>AttendTrack</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? isStaff
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-medium text-slate-900">{user.name}</span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                isStaff ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {isStaff ? `Staff • ${user.staffId}` : `Student • ${user.rollNumber}`}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="md:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto">
        {links.map((link) => {
          const active = location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                active
                  ? isStaff
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
