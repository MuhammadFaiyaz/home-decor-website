// Centre-crops to a small square JPEG, so phone photos upload fast
const SIZE = 400;

export const toAvatarBlob = async (file) => {
  const image = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const side = Math.min(image.width, image.height);

  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;

  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff"; // transparent PNGs would turn black
  context.fillRect(0, 0, SIZE, SIZE);
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    SIZE,
    SIZE,
  );
  image.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Invalid image"))),
      "image/jpeg",
      0.85,
    ),
  );
};