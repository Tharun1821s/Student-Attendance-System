import LoginForm from '../components/LoginForm';

export default function StudentLogin() {
  return (
    <LoginForm
      role="student"
      title="Student Portal"
      subtitle="Sign in with your Roll Number or Email"
      identifierLabel="Roll Number or Email"
      identifierPlaceholder="e.g. CS2024001 or aarav.patel@student.edu"
      demoCredentials={{ identifier: 'CS2024001', password: 'password123' }}
      alternatePortal={{
        prompt: 'Are you a faculty member?',
        label: 'Go to Staff Login',
        to: '/staff/login',
      }}
    />
  );
}
