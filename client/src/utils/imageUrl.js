const isImageKit = (url) =>
  typeof url === "string" && url.includes("ik.imagekit.io");

// ImageKit resizes on the fly: ?tr=w-480 returns a 480px wide copy
export const resized = (url, width) => {
  if (!isImageKit(url)) return url;
  const u = new URL(url);
  u.searchParams.set("tr", `w-${width}`);
  return u.toString();
};

// A few fixed widths only, so each copy is cached and reused
export const srcSet = (url, widths = [320, 480, 640]) => {
  return isImageKit(url)
    ? widths.map((w) => `${resized(url, w)} ${w}w `).join(", ")
    : undefined;
};
