import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Save } from 'lucide-react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

const STATUS_OPTIONS = [
  { value: 'present', label: 'Present', activeClass: 'bg-emerald-600 text-white border-emerald-600' },
  { value: 'late', label: 'Late', activeClass: 'bg-amber-500 text-white border-amber-500' },
  { value: 'absent', label: 'Absent', activeClass: 'bg-rose-600 text-white border-rose-600' },
];

export default function MarkAttendance() {
  const [searchParams] = useSearchParams();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState(searchParams.get('subject') || '');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [records, setRecords] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/subjects').then((res) => {
      const list = res.data.subjects;
      setSubjects(list);
      if (!selectedSubjectId && list.length > 0) {
        setSelectedSubjectId(list[0]._id);
      }
    });
  }, []);

  const currentSubject = subjects.find((s) => s._id === selectedSubjectId);

  // Load existing attendance sheet for (subject, date) if present
  useEffect(() => {
    if (!currentSubject || !date) return;
    setMessage('');
    setError('');

    const initial = {};
    for (const st of currentSubject.students) {
      initial[st._id] = { status: 'present', remarks: '' };
    }

    api
      .get(`/attendance/subject/${currentSubject._id}?date=${date}`)
      .then((res) => {
        const sheet = res.data.sheets?.[0];
        if (sheet) {
          for (const rec of sheet.records) {
            const sid = rec.student?._id || rec.student;
            if (sid) {
              initial[sid] = { status: rec.status, remarks: rec.remarks || '' };
            }
          }
        }
        setRecords(initial);
      })
      .catch(() => setRecords(initial));
  }, [currentSubject?._id, date]);

  function setStudentStatus(studentId, status) {
    setRecords((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], status },
    }));
  }

  function setStudentRemarks(studentId, remarks) {
    setRecords((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], remarks },
    }));
  }

  function markAll(status) {
    if (!currentSubject) return;
    const next = {};
    for (const st of currentSubject.students) {
      next[st._id] = { status, remarks: records[st._id]?.remarks || '' };
    }
    setRecords(next);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!currentSubject) return;
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const payload = {
        subjectId: currentSubject._id,
        date,
        records: currentSubject.students.map((st) => ({
          studentId: st._id,
          status: records[st._id]?.status || 'present',
          remarks: records[st._id]?.remarks || '',
        })),
      };
      await api.post('/attendance', payload);
      setMessage(`Attendance saved for ${currentSubject.code} on ${date}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Mark Attendance</h1>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          {message && (
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {message}
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold text-slate-900">
                Enrolled Students ({currentSubject?.students.length || 0})
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => markAll('present')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                >
                  Mark All Present
                </button>
                <button
                  type="button"
                  onClick={() => markAll('absent')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  Mark All Absent
                </button>
              </div>
            </div>

            {!currentSubject || currentSubject.students.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">
                No students enrolled in this subject yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {currentSubject.students.map((student) => {
                  const rec = records[student._id] || { status: 'present', remarks: '' };
                  return (
                    <div
                      key={student._id}
                      className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-medium text-slate-900">{student.name}</div>
                        <div className="text-xs text-slate-500">{student.rollNumber}</div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
                          {STATUS_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setStudentStatus(student._id, opt.value)}
                              className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                rec.status === opt.value
                                  ? opt.activeClass
                                  : 'bg-white text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>

                        <input
                          type="text"
                          placeholder="Remarks (optional)"
                          value={rec.remarks}
                          onChange={(e) => setStudentRemarks(student._id, e.target.value)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs w-44"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {currentSubject?.students.length > 0 && (
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>
          )}
        </form>
      </main>
    </div>
  );
}
