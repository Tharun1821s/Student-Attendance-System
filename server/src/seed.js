import User from './models/User.js';
import Subject from './models/Subject.js';
import Attendance from './models/Attendance.js';

export async function seedDatabase() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return;
  }

  const staff1 = await User.create({
    name: 'Dr. Priya Sharma',
    email: 'priya.sharma@college.edu',
    password: 'password123',
    role: 'staff',
    staffId: 'STF001',
    department: 'Computer Science',
    designation: 'Associate Professor',
  });

  const staff2 = await User.create({
    name: 'Prof. Arjun Mehta',
    email: 'arjun.mehta@college.edu',
    password: 'password123',
    role: 'staff',
    staffId: 'STF002',
    department: 'Computer Science',
    designation: 'Assistant Professor',
  });

  const students = await User.create([
    {
      name: 'Aarav Patel',
      email: 'aarav.patel@student.edu',
      password: 'password123',
      role: 'student',
      rollNumber: 'CS2024001',
      department: 'Computer Science',
      semester: 4,
    },
    {
      name: 'Diya Nair',
      email: 'diya.nair@student.edu',
      password: 'password123',
      role: 'student',
      rollNumber: 'CS2024002',
      department: 'Computer Science',
      semester: 4,
    },
    {
      name: 'Rohan Verma',
      email: 'rohan.verma@student.edu',
      password: 'password123',
      role: 'student',
      rollNumber: 'CS2024003',
      department: 'Computer Science',
      semester: 4,
    },
    {
      name: 'Sneha Kulkarni',
      email: 'sneha.k@student.edu',
      password: 'password123',
      role: 'student',
      rollNumber: 'CS2024004',
      department: 'Computer Science',
      semester: 4,
    },
  ]);

  const studentIds = students.map((s) => s._id);

  const [cs401, cs402] = await Subject.create([
    {
      code: 'CS401',
      name: 'Database Management Systems',
      department: 'Computer Science',
      semester: 4,
      staff: staff1._id,
      students: studentIds,
    },
    {
      code: 'CS402',
      name: 'Operating Systems',
      department: 'Computer Science',
      semester: 4,
      staff: staff1._id,
      students: studentIds,
    },
    {
      code: 'CS403',
      name: 'Computer Networks',
      department: 'Computer Science',
      semester: 4,
      staff: staff2._id,
      students: studentIds.slice(0, 3),
    },
  ]);

  const dates = ['2026-11-26', '2026-11-27', '2026-11-28', '2026-11-30'];
  const statuses = [
    ['present', 'present', 'absent', 'present'],
    ['present', 'late', 'absent', 'present'],
    ['present', 'present', 'present', 'absent'],
    ['absent', 'present', 'absent', 'present'],
  ];

  for (let i = 0; i < dates.length; i += 1) {
    await Attendance.create({
      subject: cs401._id,
      date: dates[i],
      markedBy: staff1._id,
      records: studentIds.map((id, idx) => ({
        student: id,
        status: statuses[i][idx],
        remarks: statuses[i][idx] === 'late' ? 'Arrived 10 mins late' : '',
      })),
    });
  }

  await Attendance.create({
    subject: cs402._id,
    date: '2026-11-29',
    markedBy: staff1._id,
    records: studentIds.map((id, idx) => ({
      student: id,
      status: idx === 2 ? 'absent' : 'present',
      remarks: '',
    })),
  });

  console.log('Database seeded with demo staff, students, subjects, and attendance.');
}

// Allow running directly via `npm run seed`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const dotenv = await import('dotenv');
  const { connectDB, disconnectDB } = await import('./config/db.js');
  dotenv.default.config();
  await connectDB();
  await seedDatabase();
  await disconnectDB();
}
