import crypto from "node:crypto";
import ImageKit, { toFile } from "@imagekit/nodejs";
import { env } from "../config/env.js";
import AppError from "./AppError.js";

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

// Server-side upload, used where the browser must not get upload credentials
export const uploadBuffer = async (buffer, fileName, folder) => {
  const ik = getClient();
  const res = await ik.files.upload({
    file: await toFile(buffer, fileName),
    fileName,
    folder,
    useUniqueFileName: true,
  });
  return { url: res.url, publicId: res.fileId };
};

export const deleteImages = async (fileIds = []) => {
  if (!isConfigured() || fileIds.length === 0) return;
  const ik = getClient();

  await Promise.all(
    fileIds.map(async (fileId) => {
      try {
        await ik.files.delete(fileId);
      } catch (err) {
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