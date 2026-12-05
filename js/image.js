// Shrinks a photo so many books fit in storage.
import { IMAGE_MAX_SIZE, IMAGE_QUALITY } from "./config.js";

export function shrink(file) {
  return new Promise(resolve => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, IMAGE_MAX_SIZE / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", IMAGE_QUALITY));
    };
    img.onerror = () => resolve("");
    img.src = url;
  });
}
