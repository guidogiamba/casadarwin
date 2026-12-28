const MAX_SIDE = 640;
const MAX_LENGTH = 200_000; // el mismo tope que la base

export function fitSize(width: number, height: number, max = MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Achica una imagen y la devuelve como JPEG en texto, para guardarla junto al item. */
export async function toPhoto(file: Blob): Promise<string> {
  const image = await createImageBitmap(file);
  for (const max of [MAX_SIDE, 480, 320]) {
    const { width, height } = fitSize(image.width, image.height, max);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "white"; // los PNG transparentes no pueden quedar negros
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const result = canvas.toDataURL("image/jpeg", 0.75);
    if (result.length <= MAX_LENGTH) return result;
  }
  throw new Error("La imagen es demasiado pesada.");
}

/** Lee lo copiado: una imagen, o la dirección https de una. */
export async function readClipboard(): Promise<string> {
  const items = await navigator.clipboard.read();
  for (const item of items) {
    const type = item.types.find((t) => t.startsWith("image/"));
    if (type) return toPhoto(await item.getType(type));
  }
  for (const item of items) {
    if (!item.types.includes("text/plain")) continue;
    const text = (await (await item.getType("text/plain")).text()).trim();
    if (/^https:\/\/\S+\.(jpe?g|png|webp|gif)(\?\S*)?$/i.test(text) && text.length <= 2000) return text;
  }
  throw new Error("No hay una imagen copiada.");
}
