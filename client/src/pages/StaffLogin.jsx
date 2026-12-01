import LoginForm from '../components/LoginForm';

export default function StaffLogin() {
  return (
    <LoginForm
      role="staff"
      title="Staff Portal"
      subtitle="Sign in with your Staff ID or Email"
      identifierLabel="Staff ID or Email"
      identifierPlaceholder="e.g. STF001 or priya.sharma@college.edu"
      demoCredentials={{ identifier: 'STF001', password: 'password123' }}
      alternatePortal={{
        prompt: 'Are you a student?',
        label: 'Go to Student Login',
        to: '/student/login',
      }}
    />
  );
}
