import { t } from './i18n.js';

// Shrinks a phone photo of a receipt before upload. Camera photos are often
// 3-8 MB, which is slow on travel data and over the server's ~1.9 MB cap.
// Redrawing through a canvas also drops EXIF metadata such as GPS location.
// Receipts are long and narrow, so the cap is on the longest side and kept
// high enough for small printed item lines to stay readable.
const MAX_LONG_SIDE = 2000;
const TARGET_MAX_BYTES = 1800000;
const QUALITIES = [0.82, 0.7, 0.58, 0.45];

async function loadBitmap(file) {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      // Fall through to the <img> path, which some browsers decode better.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

/** Returns a JPEG Blob small enough to upload, or throws with a user-facing message. */
export async function compressReceipt(file) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error(t('errors.receiptType'));
  }

  let source;
  try {
    source = await loadBitmap(file);
  } catch {
    throw new Error(t('errors.receiptRead'));
  }

  const width = source.width;
  const height = source.height;
  const scale = Math.min(1, MAX_LONG_SIDE / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; // transparent PNGs would otherwise turn black in JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  if (typeof source.close === 'function') source.close();

  for (const quality of QUALITIES) {
    const blob = await canvasToBlob(canvas, quality);
    if (blob && blob.size <= TARGET_MAX_BYTES) return blob;
  }
  throw new Error(t('errors.receiptBig'));
}
