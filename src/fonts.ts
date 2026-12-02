import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/RobotoMono";

// Обе гарнитуры нужны с кириллицей, иначе русский текст уедет в фолбэк.
const inter = loadInter("normal", {
  weights: ["400", "700", "900"],
  subsets: ["cyrillic", "latin"],
});

const mono = loadMono("normal", {
  weights: ["400", "700"],
  subsets: ["cyrillic", "latin"],
});

export const FONT_SANS = `${inter.fontFamily}, "Segoe UI", system-ui, -apple-system, Arial, sans-serif`;
export const FONT_MONO = `${mono.fontFamily}, ui-monospace, Menlo, Consolas, monospace`;
