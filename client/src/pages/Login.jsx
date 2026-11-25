import { Link } from "react-router"
import LoginForm from "../components/auth/LoginForm"
import AuthLayout from "../components/layout/AuthLayout.jsx"

const Login = () => (
  <AuthLayout 
   title="Welcome back"
    subtitle="Log in to continue shopping."
    footer={
      <>
        New here?{' '}
        <Link to="/signup" className="font-medium text-brand hover:underline">
          Create an account
        </Link>
      </>
    }
  >
    <LoginForm/>
  </AuthLayout>
)

export default Login