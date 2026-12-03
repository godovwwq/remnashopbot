import type { Manifest, ManifestWord } from "../manifest";
import raw from "./manifest.json";

export type { Manifest, ManifestWord };

/** Файл пишет scripts/generate-audio.mjs (EPISODE=ep0). Пока пустой — без звука. */
export const manifest = raw as unknown as Manifest;
