import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import Forbidden from "../pages/Forbidden.jsx";

const AdminRoute = () => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

    // Guest: send to login and remember where they wanted to go
  if (!isAuthenticated)
    return <Navigate to="/login" replace state={{ from: location }} />;

// Logged in but not an admin: show 403 (the URL stays, so it is obvious why)
  if (user.role !== "admin") return <Forbidden />;

  return <Outlet />
};
export default AdminRoute;
