const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB before resizing
const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Shrinks to maxSize px on the longest side and converts to WebP
export const validateImageFile = (file) => {
  if (!ALLOWED.includes(file.type))
    return "Only JPG, PNG or WebP images are allowed";
  if (file.size > MAX_INPUT_BYTES) return "Image must be smaller than 10 MB";
  return null;
};

const toBlob = (canvas, type, quality) =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality));

// Shrinks to maxSize px on the longest side (never enlarges).
// JPEG stays JPEG (no second lossy conversion), PNG and WebP become WebP (keeps transparency).
export const prepareImage = async (file, maxSize = 1600) => {
  let bitmap;
  try {
    // Applies the EXIF rotation, so portrait phone photos stay upright
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch (err) {
    throw new Error("Could not read the image");
  }

  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const wantedType = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
  const quality = wantedType === 'image/jpeg' ? 0.9 : 0.85;
  const blob = await toBlob(canvas, wantedType, quality);
  if (!blob) throw new Error('Could not process the image');

  // Some browsers silently return PNG when WebP is not supported: trust blob.type
  const extension = EXTENSIONS[blob.type] || 'jpg';
  const name = file.name.replace(/\.[^.]+$/, '') + `.${extension}`;
  return new File([blob], name, { type: blob.type });
};
