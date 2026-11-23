import { useState } from "react";
import { resendVerificationRequest } from "../../api/auth.api.js";
import { parseAxiosError } from "../../api/axios";
import { useAuth } from "../../hooks/useAuth.js";
import Alert from "../ui/Alert.jsx";
import Button from "../ui/Button.jsx";

const VerifyEmailBanner = () => {
  const { user } = useAuth();
  const [status, setStatus] = useState("idle"); //idle | sending | sent | error
  const [message, setMessage] = useState("");

  if (!user || user.isVerified) return null;

  const resend = async () => {
    setStatus("sending");
    try {
      await resendVerificationRequest();
      setStatus("sent");
    } catch (error) {
      setMessage(parseAxiosError(error).message);
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <Alert variant="success" className="w-full text-left">
        Verification email sent to {user.email}.
      </Alert>
    );
  }

  return (
    <Alert
      variant="warning"
      title="Verify your email"
      className="w-full text-left"
    >
      <p>We sent a link to {user.email}.</p>
      {status === "error" && <p className="mt-1">{message}</p>}

      <Button
        variant="ghost"
        onClick={resend}
        loading={status === "sending"}
        className="mt-1 text-warning"
      >
        Resend email
      </Button>
    </Alert>
  );
};
export default VerifyEmailBanner;
