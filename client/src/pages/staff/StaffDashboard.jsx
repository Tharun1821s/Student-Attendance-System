import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookMarked, CheckSquare, FileBarChart2, Users } from 'lucide-react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

export default function StaffDashboard() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/subjects'), api.get('/subjects/students')])
      .then(([subjRes, studRes]) => {
        setSubjects(subjRes.data.subjects);
        setTotalStudents(studRes.data.students.length);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
          <p className="text-sm text-slate-500 mt-1">
            {user?.designation || 'Faculty'} • {user?.department} Department
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
              <span>Assigned Subjects</span>
              <BookMarked className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {loading ? '...' : subjects.length}
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
              <span>Registered Students</span>
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {loading ? '...' : totalStudents}
            </div>
          </div>

          <Link
            to="/staff/attendance"
            className="bg-indigo-600 hover:bg-indigo-700 text-white p-5 rounded-xl shadow-sm flex flex-col justify-between transition-colors"
          >
            <div className="flex items-center justify-between text-indigo-100 text-sm mb-2">
              <span>Quick Action</span>
              <CheckSquare className="w-4 h-4" />
            </div>
            <div className="text-lg font-semibold">Mark Today&apos;s Attendance →</div>
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Your Subjects</h2>
            <Link
              to="/staff/subjects"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              Manage Subjects & Enrollment
            </Link>
          </div>

          {loading ? (
            <div className="p-6 text-sm text-slate-500">Loading subjects...</div>
          ) : subjects.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">
              No subjects assigned yet. Create one in Subjects &amp; Students.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {subjects.map((subj) => (
                <div
                  key={subj._id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                        {subj.code}
                      </span>
                      <span className="font-medium text-slate-900">{subj.name}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Semester {subj.semester} • {subj.students.length} enrolled students
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/staff/attendance?subject=${subj._id}`}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                    >
                      Mark Attendance
                    </Link>
                    <Link
                      to={`/staff/reports?subject=${subj._id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200"
                    >
                      <FileBarChart2 className="w-3.5 h-3.5" />
                      Reports
                    </Link>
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
