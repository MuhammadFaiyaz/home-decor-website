import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router";
import { useState } from "react";
import { resetPasswordSchema } from "../../utils/validators.js";
import { resetPasswordRequest } from "../../api/auth.api.js";
import { parseAxiosError } from "../../api/axios.js";
import Alert from "../ui/Alert.jsx";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";
import PasswordStrength from "../ui/PasswordStrength.jsx";

const ResetPasswordForm = () => {
  const { token } = useParams();
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) });
  const passwordValue = watch("password", "");

  const onSubmit = async ({ password }) => {
    setServerError("");
    try {
      await resetPasswordRequest({ token, password });
      setDone(true);
    } catch (error) {
      const { message, errors: fieldErrors } = parseAxiosError(error);
      const passwordError = fieldErrors.find((e) => e.field === "password");
      if (passwordError) {
        setError("password", { message: passwordError.message });
      } else if (error.response?.status === 400) {
        setServerError("This reset link is invalid or has expired.");
      } else {
        setServerError(message);
      }
    }
  };

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <Alert variant="success" title="Password updated">
          You have been logged out on all devices. Log in with your new
          password.
        </Alert>
        <Link
          to="/login"
          className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-brand px-6 font-medium tracking-wide text-white transition hover:bg-brand-dark active:bg-brand-deep"
        >
          Go to login
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
      noValidate
    >
      {serverError && (
        <Alert variant="error">
          {serverError}{" "}
          <Link to="/forgot-password" className="font-medium underline">
            Request a new link
          </Link>
        </Alert>
      )}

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

      <Button type="submit" shape="rounded" fullWidth loading={isSubmitting}>
        Update password
      </Button>
    </form>
  );
};

export default ResetPasswordForm;
