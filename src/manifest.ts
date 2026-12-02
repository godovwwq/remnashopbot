import type { Speaker } from "./content";
import raw from "./manifest.json";

export type ManifestWord = {
  text: string;
  startMs: number;
  endMs: number;
};

export type ManifestVoice = {
  id: string;
  speaker: Speaker;
  /** путь внутри public/, например "audio/voice/n1.mp3" */
  file: string;
  /** абсолютное время старта реплики в ролике, секунды */
  start: number;
  end: number;
  /** слова с абсолютным временем в миллисекундах */
  words: ManifestWord[];
};

export type Manifest = {
  generatedAt: string | null;
  voice: ManifestVoice[];
  sfx: { id: string; file: string }[];
  music: { file: string } | null;
  warnings: string[];
};

/**
 * Файл пишет scripts/generate-audio.mjs. Пока он пустой —
 * ролик рендерится без звука и без субтитров.
 */
export const manifest = raw as unknown as Manifest;
