// src/lib/ocr.js
import * as Tesseract from "tesseract.js";

export async function ocrRecognize(file, onProgress) {
  const options = onProgress ? { logger: (m) => onProgress(m) } : undefined;

  const { data } = await Tesseract.recognize(file, "eng", options);
  return data.text || "";
}
