/**
 * 圖片前端壓縮：老闆由手機／電腦揀相，喺瀏覽器先縮細再上載，
 * 減少上傳失敗同節省網站流量。最長邊 1600px、JPEG 質素 0.85。
 */

const MAX_EDGE = 1600;
const QUALITY = 0.85;

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file);
    } catch {
      // 部分舊瀏覽器對 HEIC 等格式 createImageBitmap 失敗，退回 <img>。
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("無法讀取圖片"));
      image.src = url;
    });
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function compressImageToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("請揀圖片檔案（JPG、PNG）");
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error("相片太大（超過 20MB），請揀另一張");
  }

  const source = await loadBitmap(file);
  const width = source.width;
  const height = source.height;
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("瀏覽器唔支援圖片處理");
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  if ("close" in source && typeof source.close === "function") source.close();

  return canvas.toDataURL("image/jpeg", QUALITY);
}

export function dataUrlExtension(_dataUrl: string): string {
  return "jpg";
}
