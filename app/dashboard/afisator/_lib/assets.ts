export function context(canvas: HTMLCanvasElement, read = false) {
  const ctx = canvas.getContext("2d", { willReadFrequently: read });
  if (!ctx) throw new Error("Tarayıcı çizim alanını açamadı.");
  return ctx;
}

export async function readImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();

  return image;
}

function trimLogo(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  const w = image.naturalWidth;
  const h = image.naturalHeight;

  canvas.width = w;
  canvas.height = h;
  const ctx = context(canvas, true);
  ctx.drawImage(image, 0, 0);

  const pixels = ctx.getImageData(0, 0, w, h).data;

  let left = w;
  let right = 0;
  let top = h;
  let bottom = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (pixels[(y * w + x) * 4 + 3] <= 8) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }

  if (left > right) return canvas;

  const sx = Math.max(0, left - 2);
  const sy = Math.max(0, top - 2);

  canvas.width = Math.min(w - sx, right - left + 5);
  canvas.height = Math.min(h - sy, bottom - top + 5);
  ctx.drawImage(image, -sx, -sy);

  return canvas;
}

async function loadFont(family: string, file: string) {
  const face = new FontFace(family, "url(/afisator/" + file + ".ttf)");
  document.fonts.add(await face.load());
}

async function loadAssets() {
  const [logo, place] = await Promise.all([
    readImage("/afisator/logo.png"),
    readImage("/afisator/place.svg"),
    loadFont("KGHappy", "kg-happy"),
    loadFont("DosisSemiBoldUNOG", "dosis-semibold"),
    loadFont("DosisRegularUNOG", "dosis-regular"),
  ]);

  const icons = new Map<string, HTMLCanvasElement>();

  function pin(color: string) {
    const previous = icons.get(color);
    if (previous) return previous;

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 46;
    const ctx = context(canvas);
    ctx.drawImage(place, 0, 0, 46, 46);

    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 46, 46);

    if (icons.size >= 16) icons.clear();
    icons.set(color, canvas);

    return canvas;
  }

  return { logo: trimLogo(logo), pin };
}

export type Assets = Awaited<ReturnType<typeof loadAssets>>;

let pending: Promise<Assets> | undefined;

export function getAssets() {
  return (pending ??= loadAssets().catch((error) => {
    pending = undefined;
    throw error;
  }));
}
