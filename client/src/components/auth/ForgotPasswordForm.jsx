import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { forgotPasswordSchema } from "../../utils/validators.js";
import { forgotPasswordRequest } from "../../api/auth.api.js";
import { parseAxiosError } from "../../api/axios.js";
import Alert from "../ui/Alert.jsx";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";

const ForgotPasswordForm = () => {
  const [serverError, setServerError] = useState("");
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await forgotPasswordRequest(values);
      setSent(true);
    } catch (error) {
      setServerError(parseAxiosError(error).message);
    }
  };

  if (sent)
    return (
      <Alert variant="success" title="Check your inbox">
        If an account exists for that email, we have sent a reset link. It is
        valid for 15 minutes.
      </Alert>
    );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
      noValidate
    >
      {serverError && <Alert variant="error">{serverError}</Alert>}
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />
      <Button type="submit" shape="rounded" fullWidth loading={isSubmitting}>
        Send reset link
      </Button>
    </form>
  );
};

export default ForgotPasswordForm;
