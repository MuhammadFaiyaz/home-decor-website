import { Link } from "react-router";
import AuthLayout from "../components/layout/AuthLayout.jsx";
import ForgotPasswordForm from "../components/auth/ForgotPasswordForm.jsx";

const ForgotPassword = () => {
  <AuthLayout
    title="Forgot your password?"
    subtitle="Enter your email and we will send you a reset link."
    footer={
      <Link to="/login" className="font-medium text-blood hover:underline">
        Back to login
      </Link>
    }
  >
    <ForgotPasswordForm />
  </AuthLayout>;
};

export default ForgotPassword;
