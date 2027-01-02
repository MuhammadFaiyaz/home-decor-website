import { LogOut } from "lucide-react";
import { useNavigate } from "react-router";
import PasswordForm from "../components/profile/PasswordForm.jsx";
import PhotoCard from "../components/profile/PhotoCard.jsx";
import ProfileForm from "../components/profile/ProfileForm.jsx";
import Avatar from "../components/ui/Avatar.jsx";
import Button from "../components/ui/Button.jsx";
import { SITE } from "../config/site.js";
import { useAuth } from "../hooks/useAuth.js";

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/", { replace: true });
    logout().catch(() => {});
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <title>{`My profile | ${SITE.name}`}</title>
      <meta name="robots" content="noindex" />
      <h1 className="sr-only">My profile</h1>

      <div className="flex flex-wrap items-center gap-4 bg-brand-navy p-4 text-white md:p-5">
        <Avatar user={user} width={128} className="size-14 text-xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-xl">{user.name}</p>
          <p className="truncate text-sm text-white/75">{user.email}</p>
        </div>
        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          {user.isVerified ? "Verified" : "Not verified"}
        </span>
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <PhotoCard />
          <ProfileForm />
        </div>
        <PasswordForm />
      </div>

      <Button
        variant="danger"
        shape="square"
        size="sm"
        onClick={handleLogout}
        className="self-start"
      >
        <LogOut size={16} />
        Log out
      </Button>
    </div>
  );
};

export default Profile;