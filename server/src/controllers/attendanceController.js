import Attendance from '../models/Attendance.js';
import Subject from '../models/Subject.js';

export async function markAttendance(req, res) {
  try {
    const { subjectId, date, records } = req.body;
    if (!subjectId || !date || !Array.isArray(records) || records.length === 0) {
      return res
        .status(400)
        .json({ message: 'subjectId, date (YYYY-MM-DD), and non-empty records are required' });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Date must be in YYYY-MM-DD format' });
    }

    const subject = await Subject.findOne({ _id: subjectId, staff: req.user._id });
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found or not assigned to you' });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { subject: subjectId, date },
      {
        subject: subjectId,
        date,
        markedBy: req.user._id,
        records: records.map((r) => ({
          student: r.studentId || r.student,
          status: r.status,
          remarks: r.remarks || '',
        })),
      },
      { new: true, upsert: true, runValidators: true }
    ).populate('records.student', 'name rollNumber email');

    return res.status(200).json({ attendance });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to mark attendance' });
  }
}

export async function getSubjectAttendance(req, res) {
  try {
    const { subjectId } = req.params;
    const { date } = req.query;

    const subject = await Subject.findOne({ _id: subjectId, staff: req.user._id }).populate(
      'students',
      'name rollNumber email department semester'
    );
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found or not assigned to you' });
    }

    const query = { subject: subjectId };
    if (date) {
      query.date = date;
    }

    const sheets = await Attendance.find(query)
      .populate('records.student', 'name rollNumber email')
      .sort({ date: -1 });

    // Compute per-student summary across all sheets for this subject
    const allSheets = date
      ? await Attendance.find({ subject: subjectId })
      : sheets;

    const statsMap = new Map();
    for (const student of subject.students) {
      statsMap.set(student._id.toString(), {
        student: {
          id: student._id,
          name: student.name,
          rollNumber: student.rollNumber,
          email: student.email,
        },
        present: 0,
        late: 0,
        absent: 0,
        totalClasses: 0,
        percentage: 0,
      });
    }

    for (const sheet of allSheets) {
      for (const rec of sheet.records) {
        const studentId = rec.student?._id
          ? rec.student._id.toString()
          : rec.student?.toString();
        const entry = statsMap.get(studentId);
        if (!entry) continue;
        entry.totalClasses += 1;
        if (rec.status === 'present') entry.present += 1;
        else if (rec.status === 'late') entry.late += 1;
        else entry.absent += 1;
      }
    }

    const summary = Array.from(statsMap.values()).map((entry) => ({
      ...entry,
      percentage:
        entry.totalClasses > 0
          ? Math.round(((entry.present + entry.late) / entry.totalClasses) * 1000) / 10
          : 0,
    }));

    return res.json({
      subject: { id: subject._id, code: subject.code, name: subject.name },
      sheets,
      summary,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to fetch attendance' });
  }
}

export async function getMyAttendance(req, res) {
  try {
    const studentId = req.user._id.toString();
    const { subjectId } = req.query;

    const subjects = await Subject.find({ students: req.user._id }).populate('staff', 'name');
    const subjectIds = subjects.map((s) => s._id);

    const sheetFilter = {
      subject: subjectId ? subjectId : { $in: subjectIds },
      'records.student': req.user._id,
    };

    const sheets = await Attendance.find(sheetFilter)
      .populate('subject', 'code name')
      .sort({ date: -1 });

    // Build per-subject stats across all enrolled subjects
    const allSheets = subjectId
      ? await Attendance.find({
          subject: { $in: subjectIds },
          'records.student': req.user._id,
        }).populate('subject', 'code name')
      : sheets;

    const subjectStatsMap = new Map();
    for (const subj of subjects) {
      subjectStatsMap.set(subj._id.toString(), {
        subjectId: subj._id,
        code: subj.code,
        name: subj.name,
        staffName: subj.staff?.name || '',
        present: 0,
        late: 0,
        absent: 0,
        totalClasses: 0,
        percentage: 0,
      });
    }

    let totalPresent = 0;
    let totalLate = 0;
    let totalAbsent = 0;

    for (const sheet of allSheets) {
      const rec = sheet.records.find((r) => r.student.toString() === studentId);
      if (!rec) continue;
      const stat = subjectStatsMap.get(sheet.subject._id.toString());
      if (stat) {
        stat.totalClasses += 1;
        if (rec.status === 'present') {
          stat.present += 1;
          totalPresent += 1;
        } else if (rec.status === 'late') {
          stat.late += 1;
          totalLate += 1;
        } else {
          stat.absent += 1;
          totalAbsent += 1;
        }
      }
    }

    const subjectSummary = Array.from(subjectStatsMap.values()).map((s) => ({
      ...s,
      percentage:
        s.totalClasses > 0
          ? Math.round(((s.present + s.late) / s.totalClasses) * 1000) / 10
          : 0,
    }));

    const totalClasses = totalPresent + totalLate + totalAbsent;
    const overallPercentage =
      totalClasses > 0
        ? Math.round(((totalPresent + totalLate) / totalClasses) * 1000) / 10
        : 0;

    const history = sheets.map((sheet) => {
      const rec = sheet.records.find((r) => r.student.toString() === studentId);
      return {
        id: `${sheet._id}-${studentId}`,
        date: sheet.date,
        subject: {
          id: sheet.subject._id,
          code: sheet.subject.code,
          name: sheet.subject.name,
        },
        status: rec?.status || 'absent',
        remarks: rec?.remarks || '',
      };
    });

    return res.json({
      overall: {
        present: totalPresent,
        late: totalLate,
        absent: totalAbsent,
        totalClasses,
        percentage: overallPercentage,
      },
      subjects: subjectSummary,
      history,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to fetch student attendance' });
  }
}
