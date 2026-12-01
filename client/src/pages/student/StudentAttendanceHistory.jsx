import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

const BADGE_STYLES = {
  present: 'bg-emerald-100 text-emerald-700',
  late: 'bg-amber-100 text-amber-700',
  absent: 'bg-rose-100 text-rose-700',
};

export default function StudentAttendanceHistory() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const query = selectedSubject ? `?subjectId=${selectedSubject}` : '';
    api
      .get(`/attendance/my${query}`)
      .then((res) => {
        setHistory(res.data.history);
        if (subjects.length === 0) {
          setSubjects(res.data.subjects);
        }
      })
      .finally(() => setLoading(false));
  }, [selectedSubject]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900">Attendance Log</h1>

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.subjectId} value={s.subjectId}>
                {s.code} — {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-6 text-sm text-slate-500">Loading attendance log...</div>
          ) : history.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">No attendance records found.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold">Subject</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-700">{item.date}</td>
                    <td className="px-6 py-3.5">
                      <span className="font-semibold text-slate-800">{item.subject.code}</span>{' '}
                      <span className="text-slate-600">— {item.subject.name}</span>
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          BADGE_STYLES[item.status] || BADGE_STYLES.absent
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">{item.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
