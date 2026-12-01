import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function generateToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'fallback_dev_secret',
    { expiresIn: '7d' }
  );
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    rollNumber: user.rollNumber,
    semester: user.semester,
    staffId: user.staffId,
    designation: user.designation,
  };
}

/**
 * Shared login handler enforcing strict role separation between Student and Staff portals.
 */
async function loginByRole(req, res, expectedRole) {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ message: 'Identifier and password are required' });
    }

    const trimmed = identifier.trim();

    const user = await User.findOne({
      $or: [
        { email: trimmed.toLowerCase() },
        { rollNumber: trimmed.toUpperCase() },
        { staffId: trimmed.toUpperCase() },
      ],
    }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.role !== expectedRole) {
      const targetPortal = user.role === 'staff' ? 'Staff' : 'Student';
      return res.status(403).json({
        message: `This account belongs to ${targetPortal}. Please use the ${targetPortal} login portal.`,
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    return res.json({
      token: generateToken(user),
      user: sanitizeUser(user),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Server error during login' });
  }
}

export const studentLogin = (req, res) => loginByRole(req, res, 'student');
export const staffLogin = (req, res) => loginByRole(req, res, 'staff');

export async function registerStaff(req, res) {
  try {
    const { name, email, password, staffId, department, designation } = req.body;
    if (!name || !email || !password || !staffId) {
      return res.status(400).json({ message: 'Name, email, password, and staffId are required' });
    }

    const existing = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { staffId: staffId.toUpperCase() }],
    });
    if (existing) {
      return res.status(409).json({ message: 'Staff with this email or Staff ID already exists' });
    }

    const staff = await User.create({
      name,
      email,
      password,
      role: 'staff',
      staffId,
      department: department || 'Computer Science',
      designation: designation || 'Lecturer',
    });

    return res.status(201).json({
      token: generateToken(staff),
      user: sanitizeUser(staff),
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to register staff' });
  }
}

export async function createStudent(req, res) {
  try {
    const { name, email, password, rollNumber, department, semester } = req.body;
    if (!name || !email || !password || !rollNumber) {
      return res
        .status(400)
        .json({ message: 'Name, email, password, and rollNumber are required' });
    }

    const existing = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { rollNumber: rollNumber.toUpperCase() }],
    });
    if (existing) {
      return res
        .status(409)
        .json({ message: 'Student with this email or Roll Number already exists' });
    }

    const student = await User.create({
      name,
      email,
      password,
      role: 'student',
      rollNumber,
      department: department || 'Computer Science',
      semester: semester || 1,
    });

    return res.status(201).json({ user: sanitizeUser(student) });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to create student' });
  }
}

export async function getMe(req, res) {
  return res.json({ user: sanitizeUser(req.user) });
}
