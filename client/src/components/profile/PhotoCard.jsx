import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { removeAvatarRequest, uploadAvatarRequest } from "../../api/auth.api.js";
import { parseAxiosError } from "../../api/axios.js";
import { useAuth } from "../../hooks/useAuth.js";
import { toAvatarBlob } from "../../utils/avatarImage.js";
import Avatar from "../ui/Avatar.jsx";
import Button from "../ui/Button.jsx";
import ProfileCard from "./ProfileCard.jsx";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

const PhotoCard = () => {
  const { user, refreshUser } = useAuth();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(""); // "" | "upload" | "remove"

  const run = async (kind, action, message) => {
    setBusy(kind);
    try {
      await action();
      await refreshUser();
      toast.success(message);
    } catch (error) {
      toast.error(
        error.isAxiosError
          ? parseAxiosError(error).message
          : "Could not read this image",
      );
    } finally {
      setBusy("");
    }
  };

  const onPick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // the same file can be picked again
    if (!file) return;
    if (!TYPES.includes(file.type))
      return toast.error("Choose a JPG, PNG or WEBP image");
    if (file.size > MAX_BYTES) return toast.error("Image must be under 5 MB");

    run(
      "upload",
      async () => uploadAvatarRequest(await toAvatarBlob(file)),
      "Photo updated",
    );
  };

  return (
    <ProfileCard title="Profile photo">
      <div className="flex items-center gap-4">
        <Avatar user={user} width={192} className="size-20 text-2xl" />
        <div className="flex min-w-0 flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={TYPES.join(",")}
            onChange={onPick}
            className="hidden"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              size="xs"
              shape="square"
              loading={busy === "upload"}
              disabled={Boolean(busy)}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={16} />
              Upload photo
            </Button>
            {user.avatar?.url && (
              <Button
                variant="danger"
                size="xs"
                shape="square"
                loading={busy === "remove"}
                disabled={Boolean(busy)}
                onClick={() =>
                  run("remove", removeAvatarRequest, "Photo removed")
                }
              >
                Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-ink-soft">JPG, PNG or WEBP, up to 5 MB</p>
        </div>
      </div>
    </ProfileCard>
  );
};

export default PhotoCard;