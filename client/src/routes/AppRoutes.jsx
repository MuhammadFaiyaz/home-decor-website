import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import Home from "../pages/Home.jsx";
import Login from "../pages/Login.jsx";
import Signup from "../pages/Signup.jsx";
import NotFound from "../pages/NotFound.jsx";
import GuestRoute from "./GuestRoute.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Profile from "../pages/Profile.jsx";
import ForgotPassword from "../pages/ForgotPassword.jsx";
import ResetPassword from "../pages/ResetPassword.jsx";
import VerifyEmail from "../pages/VerifyEmail.jsx";
import AdminRoute from "./AdminRoute.jsx";

const page = (loader) => async () => ({ Component: (await loader()).default });

const router = createBrowserRouter([
  // Public: anyone
  { path: "/", element: <Home /> },

  // Guests only: logged-in users are sent to Home
  {
    element: <GuestRoute />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/signup", element: <Signup /> },
    ],
  },

  // Logged-in only: guests are sent to /login
  {
    element: <ProtectedRoute />,
    children: [{ path: "/profile", element: <Profile /> }],
  },

  // Admins only: guests go to /login, other users see 403
  {
    element: <AdminRoute />,
    children: [
      {
        path: "/admin",
        lazy:page(()=> import('../components/layout/AdminLayout.jsx')),
        children: [
          { index: true, element: <Navigate to="/admin/products" replace /> },
          { path: "products", lazy:page(()=>import('../pages/admin/AdminProducts.jsx')) },
          { path: "categories", lazy:page(()=>import('../pages/admin/AdminCategories.jsx')) },
        ],
      },
    ],
  },

  { path: "/forgot-password", element: <ForgotPassword /> },
  { path: "/reset-password/:token", element: <ResetPassword /> },
  { path: "/verify-email/:token", element: <VerifyEmail /> },
  { path: "*", element: <NotFound /> },
]);

const AppRoutes = () => <RouterProvider router={router} />;

export default AppRoutes;
