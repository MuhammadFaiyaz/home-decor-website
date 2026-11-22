import { Link, useParams } from "react-router";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { verifyEmailRequest } from "../api/auth.api.js";
import { parseAxiosError } from "../api/axios.js";
import Spinner from "../components/ui/Spinner.jsx";
import Alert from "../components/ui/Alert.jsx";
import AuthLayout from "../components/layout/AuthLayout.jsx";

const VerifyEmail = () => {
  const { token } = useParams();
  const { isAuthenticated, refreshUser } = useAuth();
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [message, setMessage] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const run = async () => {
      try {
        await verifyEmailRequest(token);
        setStatus("success");
        if (isAuthenticated) await refreshUser().catch(() => {});
      } catch (error) {
        setMessage(
          error.response?.status === 400
            ? "This verification link is invalid, expired, or already used."
            : parseAxiosError(error).message,
        );
        setStatus("error");
      }
    };
    run();
  }, [token, isAuthenticated, refreshUser]);

  return (
    <AuthLayout title="Email verification">
      {status === "loading" && (
        <div className="flex items-center gap-3 text-ink-soft">
          <Spinner className="text-blood" /> Verifying your email...
        </div>
      )}

      {status === "success" && (
        <Alert variant="success" title="Email verified">
          Thank you! Your account is ready.{" "}
          <Link to="/" className="font-medium underline">
            Continue to home
          </Link>
        </Alert>
      )}

      {status === "error" && (
        <Alert variant="error">
          {message}{" "}
          <Link to="/" className="font-medium underline">
            Log in to resend
          </Link>
        </Alert>
      )}
    </AuthLayout>
  );
};

export default VerifyEmail;
