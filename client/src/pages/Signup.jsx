import { Link } from 'react-router';
import SignupForm from '../components/auth/SignupForm.jsx';
import AuthLayout from '../components/layout/AuthLayout.jsx';

const Signup = () => (
  <AuthLayout
    title="Create your account"
    subtitle="Join to save favourites and check out faster."
    footer={
      <>
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-blood hover:underline">
          Log in
        </Link>
      </>
    }
  >
    <SignupForm />
  </AuthLayout>
);

export default Signup;