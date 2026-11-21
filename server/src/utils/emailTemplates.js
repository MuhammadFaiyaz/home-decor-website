import { env } from "../config/env.js";
import { sendEmail } from "./sendEmail.js";

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );

const layout = ({ name, intro, buttonText, link, outro }) => `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#171717">
    <h2 style="margin:0 0 16px">Home Décor</h2>
    <p>Hi ${escapeHtml(name)},</p>
    <p>${escapeHtml(intro)}</p>
    <p style="margin:24px 0">
      <a href="${escapeHtml(link)}" style="background:#C8102E;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">
        ${escapeHtml(buttonText)}
      </a>
    </p>
    <p style="color:#6B6B6B;font-size:14px">${escapeHtml(outro)}</p>
    <p style="color:#6B6B6B;font-size:12px;word-break:break-all">If the button does not work, copy this link: ${link}</p>
  </div>`;

export const sendVerificationEmail = (user, rawToken) => {
  const link = `${env.clientUrl}/verify-email/${rawToken}`;
  return sendEmail({
    to: user.email,
    subject: "Verify your email",
    text: `Hi ${user.name}, verify your email: ${link} (valid for 24 hours)`,
    html: layout({
      name: user.name,
      intro:
        "Please confirm your email address to finish setting up your account.",
      buttonText: "Verify email",
      link,
      outro:
        "This link is valid for 24 hours. If you did not create an account, ignore this email.",
    }),
  });
};

export const sendPasswordResetEmail = (user, rawToken) => {
  const link = `${env.clientUrl}/reset-password/${rawToken}`;
  return sendEmail({
    to: user.email,
    subject: 'Reset your password',
    text: `Hi ${user.name}, reset your password: ${link} (valid for 15 minutes)`,
    html: layout({
      name: user.name,
      intro: 'We received a request to reset your password.',
      buttonText: 'Reset password',
      link,
      outro: 'This link is valid for 15 minutes. If you did not ask for this, ignore this email, your password stays the same.',
    }),
  });
};
