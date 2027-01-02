import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { changePasswordRequest } from "../../api/auth.api.js";
import { parseAxiosError, setAccessToken } from "../../api/axios.js";
import { changePasswordSchema } from "../../utils/validators.js";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";
import PasswordStrength from "../ui/PasswordStrength.jsx";
import ProfileCard from "./ProfileCard.jsx";

const EMPTY = { currentPassword: "", password: "", confirmPassword: "" };

const PasswordForm = () => {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY,
  });
  const passwordValue = watch("password");

  const onSubmit = async ({ currentPassword, password }) => {
    try {
      const res = await changePasswordRequest({ currentPassword, password });
      setAccessToken(res.data.data.accessToken); // the old token stops working
      reset(EMPTY);
      toast.success("Password updated. Other devices were logged out.");
    } catch (error) {
      const { message, errors: fields } = parseAxiosError(error);
      for (const { field, message: text } of fields) {
        if (field in EMPTY) setError(field, { message: text });
      }
      toast.error(message);
    }
  };

  return (
    <ProfileCard title="Change password">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        <Input
          label="Current password"
          type="password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register("currentPassword")}
        />
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordStrength value={passwordValue} />
        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" shape="square" size="sm" loading={isSubmitting}>
          Update password
        </Button>
      </form>
    </ProfileCard>
  );
};

export default PasswordForm;