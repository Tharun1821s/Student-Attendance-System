import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

export default function AttendanceReports() {
  const [searchParams] = useSearchParams();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState(searchParams.get('subject') || '');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/subjects').then((res) => {
      const list = res.data.subjects;
      setSubjects(list);
      if (!selectedSubjectId && list.length > 0) {
        setSelectedSubjectId(list[0]._id);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedSubjectId) return;
    setLoading(true);
    api
      .get(`/attendance/subject/${selectedSubjectId}`)
      .then((res) => setReport(res.data))
      .finally(() => setLoading(false));
  }, [selectedSubjectId]);

  function exportCsv() {
    if (!report) return;
    const rows = [
      ['Roll Number', 'Student Name', 'Present', 'Late', 'Absent', 'Total Classes', 'Percentage'],
      ...report.summary.map((s) => [
        s.student.rollNumber,
        s.student.name,
        s.present,
        s.late,
        s.absent,
        s.totalClasses,
        `${s.percentage}%`,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.subject.code}-attendance-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900">Attendance Reports</h1>

          <div className="flex items-center gap-3">
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>

            {report && (
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
          {loading ? (
            <div className="p-6 text-sm text-slate-500">Loading report...</div>
          ) : !report || report.summary.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">No attendance data available yet.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-semibold">Roll Number</th>
                  <th className="px-6 py-3 font-semibold">Student</th>
                  <th className="px-6 py-3 font-semibold">Present</th>
                  <th className="px-6 py-3 font-semibold">Late</th>
                  <th className="px-6 py-3 font-semibold">Absent</th>
                  <th className="px-6 py-3 font-semibold">Total</th>
                  <th className="px-6 py-3 font-semibold">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.summary.map((row) => (
                  <tr key={row.student.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-700">
                      {row.student.rollNumber}
                    </td>
                    <td className="px-6 py-3.5 font-medium text-slate-900">{row.student.name}</td>
                    <td className="px-6 py-3.5 text-emerald-700 font-medium">{row.present}</td>
                    <td className="px-6 py-3.5 text-amber-600 font-medium">{row.late}</td>
                    <td className="px-6 py-3.5 text-rose-600 font-medium">{row.absent}</td>
                    <td className="px-6 py-3.5 text-slate-600">{row.totalClasses}</td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.percentage < 75
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {row.percentage}%
                      </span>
                    </td>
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
