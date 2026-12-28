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
import ShopLayout from "../components/layout/ShopLayout.jsx";

const page = (loader) => async () => ({ Component: (await loader()).default });

const router = createBrowserRouter([
  // Shop pages: header, category bar and footer around every page
  {
    element: <ShopLayout />,
    children: [
      { path: "/", element: <Home /> },
      {
        element: <ProtectedRoute />,
        children: [{ path: "/profile", element: <Profile /> }],
      },
      { path: "/shop", lazy: page(() => import("../pages/Shop.jsx")) },
      {
        path: "/category/:slug",
        lazy: page(() => import("../pages/Category.jsx")),
      },
      // (product and cart get handle: { focused: true })
      {
        path: "/product/:slug",
        handle: { focused: true },
        lazy: page(() => import("../pages/ProductDetails.jsx")),
      },
      {
        path: "/cart",
        handle: { focused: true },
        lazy: page(() => import("../pages/Cart.jsx")),
      },
      {
        path: "/checkout",
        handle: { focused: true },
        lazy: page(() => import("../pages/Checkout.jsx")),
      },
      {
        path: "/order-success/:orderNumber",
        handle: { focused: true },
        lazy: page(() => import("../pages/OrderSuccess.jsx")),
      },
    ],
  },

  // Guests only: logged-in users are sent to Home
  {
    element: <GuestRoute />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/signup", element: <Signup /> },
    ],
  },

  // Admins only: guests go to /login, other users see 403
  {
    element: <AdminRoute />,
    children: [
      {
        path: "/admin",
        lazy: page(() => import("../components/layout/AdminLayout.jsx")),
        children: [
          {
            index: true,
            lazy: page(() => import("../pages/admin/AdminDashboard.jsx")),
          },
          {
            path: "products",
            lazy: page(() => import("../pages/admin/AdminProducts.jsx")),
          },
          {
            path: "categories",
            lazy: page(() => import("../pages/admin/AdminCategories.jsx")),
          },
          {
            path: "orders",
            lazy: page(() => import("../pages/admin/AdminOrders.jsx")),
          },
          {
            path: "orders/:id",
            lazy: page(() => import("../pages/admin/AdminOrderDetails.jsx")),
          },
          {
            path: "products/new",
            lazy: page(() => import("../pages/admin/AdminProductForm.jsx")),
          },
          {
            path: "products/:id/edit",
            lazy: page(() => import("../pages/admin/AdminProductForm.jsx")),
          },
          {
            path: "inventory",
            lazy: page(() => import("../pages/admin/AdminInventory.jsx")),
          },
          {
            path: "coupons",
            lazy: page(() => import("../pages/admin/AdminCoupons.jsx")),
          },
          {
            path: "settings",
            lazy: page(() => import("../pages/admin/AdminSettings.jsx")),
          },
        ],
      },
      {
        path: "/admin/orders/:id/invoice",
        lazy: page(() => import("../pages/admin/OrderInvoice.jsx")),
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
