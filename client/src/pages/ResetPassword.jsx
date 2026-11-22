import ResetPasswordForm from '../components/auth/ResetPasswordForm.jsx';
import AuthLayout from '../components/layout/AuthLayout.jsx';

const ResetPassword = () => (
  <AuthLayout title="Set a new password" subtitle="Choose a strong password you have not used before.">
    <ResetPasswordForm />
  </AuthLayout>
);

export default ResetPassword;