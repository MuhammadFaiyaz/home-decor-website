import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation, useNavigate } from "react-router";
import { parseAxiosError } from "../../api/axios.js";
import { useAuth } from "../../hooks/useAuth.js";
import { loginSchema } from "../../utils/validators.js";
import Alert from "../ui/Alert.jsx";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";

const LoginForm = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await login(values);
      // Go back to the page the user wanted (Step 8), or Home
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (error) {
      const status = error.response?.status;
      if (status === 400 || status === 401) {
        setServerError("Invalid email or password");
      } else {
        setServerError(parseAxiosError(error).message);
      }
    }
  };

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

      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <div className="text-right">
        <Link
          to="/forgot-password"
          className="text-sm font-medium text-brand hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      <Button type="submit" shape="rounded" fullWidth loading={isSubmitting}>
        Log in
      </Button>
    </form>
  );
};

export default LoginForm;
