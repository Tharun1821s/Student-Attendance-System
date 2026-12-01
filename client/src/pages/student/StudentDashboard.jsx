import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarCheck2, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/attendance/my')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  const overall = data?.overall;
  const isLow = overall && overall.totalClasses > 0 && overall.percentage < 75;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Roll No: {user?.rollNumber} • {user?.department} • Semester {user?.semester || 1}
          </p>
        </div>

        {isLow && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center gap-3 text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              Your overall attendance is <strong>{overall.percentage}%</strong>, which is below the
              recommended 75% threshold.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase">Overall Attendance</div>
            <div
              className={`mt-2 text-3xl font-bold ${
                isLow ? 'text-amber-600' : 'text-emerald-600'
              }`}
            >
              {loading ? '...' : `${overall?.percentage ?? 0}%`}
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase">Classes Attended</div>
            <div className="mt-2 text-3xl font-bold text-slate-900">
              {loading ? '...' : (overall?.present ?? 0) + (overall?.late ?? 0)}
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-medium text-slate-500 uppercase">Absent</div>
            <div className="mt-2 text-3xl font-bold text-rose-600">
              {loading ? '...' : overall?.absent ?? 0}
            </div>
          </div>

          <Link
            to="/student/history"
            className="bg-emerald-600 hover:bg-emerald-700 text-white p-5 rounded-xl shadow-sm flex flex-col justify-between transition-colors"
          >
            <div className="flex items-center justify-between text-emerald-100 text-xs uppercase font-medium">
              <span>Attendance Log</span>
              <CalendarCheck2 className="w-4 h-4" />
            </div>
            <div className="text-base font-semibold mt-2">View Date-wise History →</div>
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900">Subject-wise Attendance</h2>
          </div>

          {loading ? (
            <div className="p-6 text-sm text-slate-500">Loading your subjects...</div>
          ) : !data?.subjects?.length ? (
            <div className="p-6 text-sm text-slate-500">
              You are not enrolled in any subjects yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.subjects.map((subj) => (
                <div
                  key={subj.subjectId}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                        {subj.code}
                      </span>
                      <span className="font-medium text-slate-900">{subj.name}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Faculty: {subj.staffName || 'TBA'} • Present: {subj.present}, Late:{' '}
                      {subj.late}, Absent: {subj.absent} ({subj.totalClasses} classes)
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          subj.percentage < 75 ? 'bg-amber-500' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${Math.min(100, subj.percentage)}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold text-slate-800 w-14 text-right">
                      {subj.percentage}%
                    </span>
                    {subj.percentage >= 75 && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
