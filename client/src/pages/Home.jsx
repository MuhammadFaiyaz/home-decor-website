import { Link, useNavigate } from "react-router";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../hooks/useAuth.js";
import VerifyEmailBanner from "../components/auth/VerifyEmailBanner.jsx";
import Brand from "../components/ui/Brand.jsx";

const Home = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    navigate("/", { replace: true });
    await logout().catch(() => {}); // state is cleared in finally, even if the request fails
  };
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1>
        <Brand className="mx-auto h-10" />
      </h1>
      {isAuthenticated ? (
        <>
          <p className="text-ink-soft">
            Logged in as{" "}
            <span className="font-medium text-ink">{user.name}</span> (
            {user.email})
          </p>
          <VerifyEmailBanner />
          <Link to="/profile" className="text-brand hover:underline">
            View profile
          </Link>
          {user.role === "admin" && (
            <Link to="/admin/products" className="text-brand hover:underline">
              Admin panel
            </Link>
          )}
          <Button onClick={handleLogout} variant="secondary">
            Log out
          </Button>
        </>
      ) : (
        <div className="flex w-full flex-col gap-3">
          <Link
            to="/login"
            className="inline-flex h-12 items-center justify-center rounded-lg bg-brand font-medium text-white hover:bg-brand-dark"
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="inline-flex h-12 items-center justify-center rounded-lg border border-line font-medium hover:border-brand hover:text-brand"
          >
            Sign up
          </Link>
        </div>
      )}
    </main>
  );
};

export default Home;
