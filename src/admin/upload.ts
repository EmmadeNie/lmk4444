import { uploadImage } from "./server";

const MAX_SIDE = 2400;
const MAX_BYTES = 3_500_000;

function readAsDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Could not read the photo."));
    reader.readAsDataURL(blob);
  });
}

/**
 * Shrinks a photo to at most 2400px on its longest side as a JPEG, so phone photos upload quickly
 * and the site stays fast. GIFs are kept as they are (they may move).
 */
async function prepare(file: File) {
  if (file.type === "image/gif") return readAsDataUrl(file);
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't prepare photos.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [0.86, 0.78, 0.68, 0.55]) {
    const data = canvas.toDataURL("image/jpeg", quality);
    if (data.length * 0.75 < MAX_BYTES) return data;
  }
  throw new Error("This photo is too large, even after shrinking it.");
}

/**
 * Uploads a photo into the site. Returns its address (e.g. "/images/uploads/....jpg") and the
 * photo itself, so the preview can show it before the site is rebuilt with the new file.
 */
export async function uploadPhoto(file: File) {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not a photo.`);
  const data = await prepare(file);
  const upload = await uploadImage({ data: { name: file.name, data } });
  return { ...upload, data };
}
