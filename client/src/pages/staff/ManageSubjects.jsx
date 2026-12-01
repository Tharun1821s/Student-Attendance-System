import { useEffect, useState } from 'react';
import { BookPlus, UserPlus } from 'lucide-react';
import api from '../../api/axios';
import Navbar from '../../components/Navbar';

export default function ManageSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjectForm, setSubjectForm] = useState({ code: '', name: '', semester: 4 });
  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    rollNumber: '',
    password: 'password123',
    semester: 4,
  });
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  async function loadData() {
    const [subjRes, studRes] = await Promise.all([
      api.get('/subjects'),
      api.get('/subjects/students'),
    ]);
    setSubjects(subjRes.data.subjects);
    setStudents(studRes.data.students);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateSubject(e) {
    e.preventDefault();
    setFeedback('');
    setError('');
    try {
      await api.post('/subjects', {
        ...subjectForm,
        semester: Number(subjectForm.semester),
      });
      setSubjectForm({ code: '', name: '', semester: 4 });
      setFeedback('Subject created successfully.');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create subject');
    }
  }

  async function handleCreateStudent(e) {
    e.preventDefault();
    setFeedback('');
    setError('');
    try {
      await api.post('/auth/students', {
        ...studentForm,
        semester: Number(studentForm.semester),
      });
      setStudentForm({
        name: '',
        email: '',
        rollNumber: '',
        password: 'password123',
        semester: 4,
      });
      setFeedback('Student account created successfully.');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create student');
    }
  }

  async function toggleEnrollment(subject, studentId) {
    const currentIds = subject.students.map((s) => s._id);
    const nextIds = currentIds.includes(studentId)
      ? currentIds.filter((id) => id !== studentId)
      : [...currentIds, studentId];

    await api.put(`/subjects/${subject._id}/enroll`, { studentIds: nextIds });
    await loadData();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <h1 className="text-2xl font-bold text-slate-900">Manage Subjects &amp; Students</h1>

        {feedback && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            {feedback}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleCreateSubject}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <BookPlus className="w-5 h-5 text-indigo-600" />
              Create New Subject
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Code (e.g. CS405)"
                value={subjectForm.code}
                onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="number"
                min={1}
                max={8}
                placeholder="Semester"
                value={subjectForm.semester}
                onChange={(e) => setSubjectForm({ ...subjectForm, semester: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Subject Name"
              value={subjectForm.name}
              onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
            >
              Add Subject
            </button>
          </form>

          <form
            onSubmit={handleCreateStudent}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <UserPlus className="w-5 h-5 text-emerald-600" />
              Register New Student
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={studentForm.name}
                onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Roll No (e.g. CS2024005)"
                value={studentForm.rollNumber}
                onChange={(e) => setStudentForm({ ...studentForm, rollNumber: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="email"
                required
                placeholder="Email"
                value={studentForm.email}
                onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="password"
                required
                placeholder="Initial Password"
                value={studentForm.password}
                onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium cursor-pointer"
            >
              Create Student
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Subject Enrollment</h2>
          {subjects.map((subj) => {
            const enrolledIds = new Set(subj.students.map((s) => s._id));
            return (
              <div
                key={subj._id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 mr-2">
                      {subj.code}
                    </span>
                    <span className="font-semibold text-slate-900">{subj.name}</span>
                  </div>
                  <span className="text-xs text-slate-500">
                    {subj.students.length} / {students.length} enrolled
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {students.map((st) => {
                    const enrolled = enrolledIds.has(st._id);
                    return (
                      <button
                        key={st._id}
                        type="button"
                        onClick={() => toggleEnrollment(subj, st._id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          enrolled
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {st.rollNumber} • {st.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
