// ImageKit resizes on the fly: ?tr=w-160 returns a small version of the image
export const resized = (url, width) => {
  if(!url.includes("ik.imagekit.io")) return url;
  const u = new URL(url);
  u.searchParams.set("tr", `w-${width}`);
  return u.toString()
}