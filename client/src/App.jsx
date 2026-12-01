import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PortalSelect from './pages/PortalSelect';
import StudentLogin from './pages/StudentLogin';
import StaffLogin from './pages/StaffLogin';
import StaffDashboard from './pages/staff/StaffDashboard';
import MarkAttendance from './pages/staff/MarkAttendance';
import ManageSubjects from './pages/staff/ManageSubjects';
import AttendanceReports from './pages/staff/AttendanceReports';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentAttendanceHistory from './pages/student/StudentAttendanceHistory';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PortalSelect />} />
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/staff/login" element={<StaffLogin />} />

          {/* Staff Portal Routes */}
          <Route
            path="/staff/dashboard"
            element={
              <ProtectedRoute allowedRole="staff">
                <StaffDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/attendance"
            element={
              <ProtectedRoute allowedRole="staff">
                <MarkAttendance />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/subjects"
            element={
              <ProtectedRoute allowedRole="staff">
                <ManageSubjects />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/reports"
            element={
              <ProtectedRoute allowedRole="staff">
                <AttendanceReports />
              </ProtectedRoute>
            }
          />

          {/* Student Portal Routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/history"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentAttendanceHistory />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
