import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

let mongoServer;
let staffToken;
let studentToken;
let studentId;
let subjectId;

describe('Student Attendance System API', () => {
  before(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret';
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('registers staff and creates a student account', async () => {
    const staffRes = await request(app).post('/api/auth/staff/register').send({
      name: 'Prof. Test Staff',
      email: 'staff@test.edu',
      password: 'password123',
      staffId: 'STF100',
      department: 'Computer Science',
    });
    assert.equal(staffRes.status, 201);
    assert.equal(staffRes.body.user.role, 'staff');
    staffToken = staffRes.body.token;

    const studentRes = await request(app)
      .post('/api/auth/students')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        name: 'Student One',
        email: 'student1@test.edu',
        password: 'password123',
        rollNumber: 'CS101',
        semester: 3,
      });
    assert.equal(studentRes.status, 201);
    assert.equal(studentRes.body.user.role, 'student');
    studentId = studentRes.body.user.id;
  });

  it('enforces separate student and staff login portals', async () => {
    // Student cannot log in via staff portal
    const wrongPortalStudent = await request(app).post('/api/auth/staff/login').send({
      identifier: 'CS101',
      password: 'password123',
    });
    assert.equal(wrongPortalStudent.status, 403);

    // Staff cannot log in via student portal
    const wrongPortalStaff = await request(app).post('/api/auth/student/login').send({
      identifier: 'STF100',
      password: 'password123',
    });
    assert.equal(wrongPortalStaff.status, 403);

    // Valid student login via student portal
    const validStudent = await request(app).post('/api/auth/student/login').send({
      identifier: 'cs101',
      password: 'password123',
    });
    assert.equal(validStudent.status, 200);
    assert.ok(validStudent.body.token);
    studentToken = validStudent.body.token;

    // Valid staff login via staff portal
    const validStaff = await request(app).post('/api/auth/staff/login').send({
      identifier: 'staff@test.edu',
      password: 'password123',
    });
    assert.equal(validStaff.status, 200);
    assert.ok(validStaff.body.token);
  });

  it('blocks students from staff-only routes', async () => {
    const createSubjRes = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ code: 'CS999', name: 'Unauthorized Subject' });
    assert.equal(createSubjRes.status, 403);

    const markAttRes = await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ subjectId: new mongoose.Types.ObjectId(), date: '2026-12-01', records: [] });
    assert.equal(markAttRes.status, 403);
  });

  it('allows staff to create subject, mark/update attendance, and student to view summary', async () => {
    const subjRes = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'CS301',
        name: 'Algorithms',
        semester: 3,
        studentIds: [studentId],
      });
    assert.equal(subjRes.status, 201);
    subjectId = subjRes.body.subject._id;

    // Day 1: present
    const day1 = await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        subjectId,
        date: '2026-12-01',
        records: [{ studentId, status: 'present' }],
      });
    assert.equal(day1.status, 200);

    // Day 2: absent, then updated to late (upsert should not duplicate)
    await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        subjectId,
        date: '2026-12-02',
        records: [{ studentId, status: 'absent' }],
      });

    await request(app)
      .post('/api/attendance')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        subjectId,
        date: '2026-12-02',
        records: [{ studentId, status: 'late', remarks: 'Bus delay' }],
      });

    const staffReport = await request(app)
      .get(`/api/attendance/subject/${subjectId}`)
      .set('Authorization', `Bearer ${staffToken}`);
    assert.equal(staffReport.status, 200);
    assert.equal(staffReport.body.sheets.length, 2);
    assert.equal(staffReport.body.summary[0].totalClasses, 2);
    assert.equal(staffReport.body.summary[0].percentage, 100);

    const studentView = await request(app)
      .get('/api/attendance/my')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(studentView.status, 200);
    assert.equal(studentView.body.overall.totalClasses, 2);
    assert.equal(studentView.body.overall.present, 1);
    assert.equal(studentView.body.overall.late, 1);
    assert.equal(studentView.body.overall.percentage, 100);
    assert.equal(studentView.body.history.length, 2);
  });
});
