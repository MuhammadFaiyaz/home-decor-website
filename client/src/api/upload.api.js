import api from "./axios.js";

const UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload";

// Returns { url, publicId } ready to put into a product's images array
export const uploadImage = async (file, folder = "/products") => {
  const { data } = await api.get("/uploads/auth"); // our server, with our token
  const { token, expire, signature, publicKey } = data.data;

  const body = new FormData();
  body.append("file", file);
  body.append("fileName", file.name);
  body.append("publicKey", publicKey);
  body.append("signature", signature);
  body.append("expire", expire);
  body.append("token", token);
  body.append("folder", folder);
  body.append("useUniqueFileName", "true");

  const res = await fetch(UPLOAD_URL, { method: "POST", body }); // plain fetch, no cookies
  if (!res.ok) throw new Error("Image upload failed. Please try again.");

  const json = await res.json();
  return { url: json.url, publicId: json.fileId };
};
