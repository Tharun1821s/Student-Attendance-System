import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginForm({
  role,
  title,
  subtitle,
  identifierLabel,
  identifierPlaceholder,
  demoCredentials,
  alternatePortal,
}) {
  const { loginByRole } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isStaff = role === 'staff';
  const accentBtn = isStaff
    ? 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500'
    : 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500';
  const accentBadge = isStaff
    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
    : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await loginByRole(role, identifier, password);
      navigate(isStaff ? '/staff/dashboard' : '/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo() {
    setIdentifier(demoCredentials.identifier);
    setPassword(demoCredentials.password);
    setError('');
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-10 bg-slate-50">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to portal selection
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center border ${accentBadge}`}
            >
              {isStaff ? <ShieldCheck className="w-6 h-6" /> : <BookOpen className="w-6 h-6" />}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{title}</h1>
              <p className="text-sm text-slate-500">{subtitle}</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {identifierLabel}
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={identifierPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-2.5 px-4 rounded-lg text-white font-medium text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 cursor-pointer ${accentBtn}`}
            >
              {submitting ? 'Signing in...' : `Sign in as ${isStaff ? 'Staff' : 'Student'}`}
            </button>
          </form>

          {demoCredentials && (
            <div className="mt-5 pt-5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Demo: <code className="text-slate-700 font-mono">{demoCredentials.identifier}</code> /{' '}
                <code className="text-slate-700 font-mono">{demoCredentials.password}</code>
              </span>
              <button
                type="button"
                onClick={fillDemo}
                className="text-slate-700 font-semibold underline hover:text-slate-900 cursor-pointer"
              >
                Auto-fill
              </button>
            </div>
          )}

          <div className="mt-5 text-center text-sm text-slate-500">
            {alternatePortal.prompt}{' '}
            <Link to={alternatePortal.to} className="font-semibold text-slate-800 hover:underline">
              {alternatePortal.label}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
