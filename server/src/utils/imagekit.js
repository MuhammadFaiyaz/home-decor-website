import crypto from "node:crypto";
import { env } from "../config/env.js";
import AppError from "./AppError.js";
import ImageKit from "@imagekit/nodejs";
import { after, before } from "node:test";

const { publicKey, privateKey, urlEndpoint } = env.imagekit;

const isConfigured = () => Boolean(publicKey && privateKey && urlEndpoint);

// Created on first use, so the app still starts when ImageKit is not configured
let client = null;
const getClient = () => {
  if (!isConfigured())
    throw new AppError("Image uploads are not configured", 503);
  client ??= new ImageKit({ privateKey });
  return client;
};

// Signed, short-lived credentials the browser uses to upload directly
export const getUploadAuth = () => {
  const { token, expire, signature } =
    getClient().helper.getAuthenticationParameters(
      crypto.randomUUID(),
      Math.floor(Date.now() / 1000) + 10 * 60,
    );
  return { token, expire, signature, publicKey, urlEndpoint };
};

export const deleteImages = async (fileIds = []) => {
  if (!isConfigured() || fileIds.length === 0) return;
  const ik = getClient();

  await Promise.all(
    fileIds.map(async (fileId) => {
      try {
        await ik.files.delete(fileId);
      } catch (error) {
        // 404 means it is already gone, which is fine
        if (err?.status !== 404) {
          console.error(`ImageKit delete failed for ${fileId}:`, err.message);
        }
      }
    }),
  );
};

// ids present before but missing after
export const removedIds = (before = [], after = []) =>
  before.filter((id) => id && !after.includes(id));
