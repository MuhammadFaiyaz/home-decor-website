import { Link } from "react-router";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../hooks/useAuth.js";
import VerifyEmailBanner from "../components/auth/VerifyEmailBanner.jsx";
import Brand from "../components/ui/Brand.jsx";

const Home = () => {
  const { user, isAuthenticated, logout } = useAuth();
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-4xl">
  <Brand />
</h1>
      {isAuthenticated ? (
        <>
          <p className="text-ink-soft">
            Logged in as{" "}
            <span className="font-medium text-ink">{user.name}</span> (
            {user.email})
          </p>
          <VerifyEmailBanner />
          <Link to="/profile" className="text-blood hover:underline">
            View profile
          </Link>
            {user.role === "admin" && (
              <Link to="/admin/products" className="text-blood hover:underline">
                Admin panel
              </Link>
            )}
          <Button onClick={logout} variant="secondary">
            Log out
          </Button>
        </>
      ) : (
        <div className="flex w-full flex-col gap-3">
          <Link
            to="/login"
            className="inline-flex h-12 items-center justify-center rounded-lg bg-blood font-medium text-white hover:bg-blood-dark"
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="inline-flex h-12 items-center justify-center rounded-lg border border-line font-medium hover:border-blood hover:text-blood"
          >
            Sign up
          </Link>
        </div>
      )}
    </main>
  );
};

export default Home;
