import { Link, useNavigate } from "react-router";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../hooks/useAuth.js";

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/", { replace: true });
    logout().catch(() => {});
  };

  return (
    <div className="mx-auto w-full max-w-lg">
      <h1 className="text-3xl font-semibold text-ink">My profile</h1>

      <dl className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface">
        <div className="flex justify-between gap-4 p-4">
          <dt className="text-ink-soft">Name</dt>
          <dd className="font-medium text-ink">{user.name}</dd>
        </div>
        <div className="flex justify-between gap-4 p-4">
          <dt className="text-ink-soft">Email</dt>
          <dd className="truncate font-medium text-ink">{user.email}</dd>
        </div>
      </dl>
      <Link
        to="/profile/orders"
        className="mt-6 flex items-center justify-between rounded-2xl border border-line bg-surface p-4 font-medium text-ink transition hover:border-brand"
      >
        My orders
        <span aria-hidden="true" className="text-brand">
          →
        </span>
      </Link>

      <Button variant="secondary" onClick={handleLogout} className="mt-6">
        Log out
      </Button>
    </div>
  );
};

export default Profile;
