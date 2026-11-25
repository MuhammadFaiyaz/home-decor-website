import Spinner from "./components/ui/Spinner.jsx";
import { useAuth } from "./hooks/useAuth.js";
import AppRoutes from "./routes/AppRoutes.jsx";
import { Toaster } from "react-hot-toast";

function App() {
  const { loading } = useAuth();

  // Wait until the session is restored, otherwise logged-in users flash the login page
  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center text-brand">
        <Spinner className="size-8" />
      </div>
    );

  return (
    <>
      <AppRoutes />
      <Toaster position="top-center" />
    </>
  );
}

export default App;
