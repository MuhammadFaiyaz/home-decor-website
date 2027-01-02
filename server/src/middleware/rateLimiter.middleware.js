import rateLimit from "express-rate-limit";

const make = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message },
  });

export const apiLimiter = make(
  15 * 60 * 1000,
  300,
  "Too many requests, please try again later",
);

export const loginLimiter = make(
  15 * 60 * 1000,
  10,
  "Too many login attempts, please try again in 15 minutes",
);

export const registerLimiter = make(
  60 * 60 * 1000,
  10,
  "Too many accounts created from this IP, please try again later",
);

export const emailLimiter = make(
  60 * 60 * 1000,
  5,
  "Too many email requests, please try again in an hour",
);

// The cart page asks for a price check; a person never needs more than this
export const quoteLimiter = make(
  60 * 1000,
  30,
  "Too many requests, please slow down",
);

// Mobile networks in Bangladesh often share one IP between many people, so this is generous
export const orderLimiter = make(
  60 * 60 * 1000,
  20,
  "Too many orders from this network, please try again later",
);

// Stops someone with an open session from guessing the current password
export const passwordLimiter = make(
  15 * 60 * 1000,
  10,
  "Too many attempts, please try again in 15 minutes",
);

export const avatarLimiter = make(
  60 * 60 * 1000,
  20,
  "Too many photo uploads, please try again later",
);