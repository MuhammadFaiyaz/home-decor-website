import { createBrowserRouter, RouterProvider } from "react-router";
import Home from "../pages/Home.jsx";
import Login from "../pages/Login.jsx";
import Signup from "../pages/Signup.jsx";
import NotFound from "../pages/NotFound.jsx";
import GuestRoute from "./GuestRoute.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Profile from "../pages/Profile.jsx";

const router = createBrowserRouter([
  // Public: anyone
  { path: "/", element: <Home /> },
  
  // Guests only: logged-in users are sent to Home
  {
    element: <GuestRoute/>,
    children:[
      { path: "/login", element: <Login /> },
      { path: "/signup", element: <Signup /> },
    ]
  },
  // Logged-in only: guests are sent to /login
  {
    element: <ProtectedRoute/>,
    children:[{ path: "/profile", element: <Profile /> }]
  },

  {path: "*", element: <NotFound /> }
]);

const AppRoutes = () => <RouterProvider router={router} />;

export default AppRoutes;