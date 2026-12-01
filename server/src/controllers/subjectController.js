import Subject from '../models/Subject.js';
import User from '../models/User.js';

export async function getSubjects(req, res) {
  try {
    const filter =
      req.user.role === 'staff' ? { staff: req.user._id } : { students: req.user._id };

    const subjects = await Subject.find(filter)
      .populate('staff', 'name email staffId designation')
      .populate('students', 'name email rollNumber department semester')
      .sort({ code: 1 });

    return res.json({ subjects });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to load subjects' });
  }
}

export async function createSubject(req, res) {
  try {
    const { code, name, department, semester, studentIds } = req.body;
    if (!code || !name) {
      return res.status(400).json({ message: 'Subject code and name are required' });
    }

    const existing = await Subject.findOne({ code: code.trim().toUpperCase() });
    if (existing) {
      return res.status(409).json({ message: 'Subject code already exists' });
    }

    const subject = await Subject.create({
      code,
      name,
      department: department || req.user.department || 'Computer Science',
      semester: semester || 1,
      staff: req.user._id,
      students: Array.isArray(studentIds) ? studentIds : [],
    });

    const populated = await subject.populate([
      { path: 'staff', select: 'name email staffId designation' },
      { path: 'students', select: 'name email rollNumber department semester' },
    ]);

    return res.status(201).json({ subject: populated });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to create subject' });
  }
}

export async function updateEnrollment(req, res) {
  try {
    const { id } = req.params;
    const { studentIds } = req.body;

    if (!Array.isArray(studentIds)) {
      return res.status(400).json({ message: 'studentIds must be an array' });
    }

    const subject = await Subject.findOne({ _id: id, staff: req.user._id });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found or not assigned to you' });
    }

    subject.students = [...new Set(studentIds)];
    await subject.save();

    const populated = await subject.populate([
      { path: 'staff', select: 'name email staffId designation' },
      { path: 'students', select: 'name email rollNumber department semester' },
    ]);

    return res.json({ subject: populated });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to update enrollment' });
  }
}

export async function getAllStudents(req, res) {
  try {
    const students = await User.find({ role: 'student' })
      .select('name email rollNumber department semester')
      .sort({ rollNumber: 1 });
    return res.json({ students });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to fetch students' });
  }
}
