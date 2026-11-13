import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth.js";

const ProtectedRoute = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={"/login"} replace state={{ from: location }} />; // Remember where the user wanted to go, LoginForm reads this after login
  }
  return <Outlet />;
};
export default ProtectedRoute;
