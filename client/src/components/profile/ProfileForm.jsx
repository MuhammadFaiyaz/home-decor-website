import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { updateProfileRequest } from "../../api/auth.api.js";
import { parseAxiosError } from "../../api/axios.js";
import { useAuth } from "../../hooks/useAuth.js";
import { profileSchema } from "../../utils/validators.js";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";
import ProfileCard from "./ProfileCard.jsx";

const ProfileForm = () => {
  const { user, refreshUser } = useAuth();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name },
  });

  const onSubmit = async (values) => {
    try {
      await updateProfileRequest(values);
      await refreshUser();
      reset(values);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(parseAxiosError(error).message);
    }
  };

  return (
    <ProfileCard title="Personal information">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        <Input
          label="Full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Email"
          value={user.email}
          readOnly
          disabled
          hint="Email cannot be changed"
        />
        <Button
          type="submit"
          shape="square"
          size="sm"
          loading={isSubmitting}
          disabled={!isDirty}
        >
          Save changes
        </Button>
      </form>
    </ProfileCard>
  );
};

export default ProfileForm;