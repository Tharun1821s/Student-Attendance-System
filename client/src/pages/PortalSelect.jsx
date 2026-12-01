import { Link, Navigate } from 'react-router-dom';
import { BookOpen, GraduationCap, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PortalSelect() {
  const { user } = useAuth();

  if (user) {
    return (
      <Navigate
        to={user.role === 'staff' ? '/staff/dashboard' : '/student/dashboard'}
        replace
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-slate-50">
      <div className="text-center max-w-xl mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/70 text-slate-700 text-xs font-semibold mb-4">
          <GraduationCap className="w-4 h-4" />
          AttendTrack MERN Portal
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
          Student Attendance System
        </h1>
        <p className="mt-3 text-slate-600 text-base">
          Choose your portal below to sign in with your Student or Staff credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
        <Link
          to="/student/login"
          className="group bg-white rounded-2xl border border-slate-200 p-7 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Student Login</h2>
          <p className="mt-2 text-sm text-slate-600">
            View your overall attendance percentage, subject-wise breakdown, and daily attendance
            history.
          </p>
          <span className="mt-5 inline-flex items-center text-sm font-semibold text-emerald-600 group-hover:translate-x-1 transition-transform">
            Continue to Student Portal →
          </span>
        </Link>

        <Link
          to="/staff/login"
          className="group bg-white rounded-2xl border border-slate-200 p-7 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Staff Login</h2>
          <p className="mt-2 text-sm text-slate-600">
            Manage subjects, enroll students, mark daily class attendance, and export attendance
            reports.
          </p>
          <span className="mt-5 inline-flex items-center text-sm font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
            Continue to Staff Portal →
          </span>
        </Link>
      </div>
    </div>
  );
}
