import { useAuth } from "../../context/AuthContext.jsx";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema } from "../../utils/validators.js";
import { parseAxiosError } from "../../api/axios.js";
import Alert from "../ui/Alert.jsx";
import Input from "../ui/Input.jsx";
import Button from "../ui/Button.jsx";
import { Link } from "react-router";

const SignupForm = () => {
  const { register: signup } = useAuth();
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(signupSchema) });

  const onSubmit = async ({ confirmPassword, ...payload }) => {
    setServerError("");
    try {
      await signup(payload);
      reset();
      setSuccess(true);
    } catch (error) {
      const { message, errors: fieldErrors } = parseAxiosError(error);
      setServerError(message);

      if (fieldErrors.length > 0) {
        fieldErrors.forEach((e) => setError(e.field, { message: e.message }));
      } else if (error.response?.status === 409) {
        setError("email", { message });
      } else {
        setServerError(message);
      }
    }
  };

  if (success)
    return (
      <div className="flex flex-col gap-4">
        <Alert variant="success" title="Account created">
          You can now log in with your email and password.
        </Alert>
        <Link
          to="/login"
          className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-blood px-6 font-medium tracking-wide text-white transition hover:bg-blood-dark active:bg-blood-deep"
        >
          Go to login
        </Link>
      </div>
    );


    return (
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        {serverError && <Alert variant="error" >{serverError}</Alert>}
        <Input
        label="Full name"
        autoComplete="name"
        placeholder="Your name"
        error={errors.name?.message} 
        {...register('name')}        
        />

        <Input
       label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="you@example.com"
        error={errors.email?.message} 
        {...register('email')}        
        />

        <Input
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number"
        error={errors.password?.message}
        {...register('password')}   
        />
        
        <Input
       label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}      
        />

        <Button type="submit" fullWidth loading={isSubmitting}>
        Create account
      </Button>
      </form>
    )
};

export default SignupForm;
