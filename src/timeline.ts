import { lines, type Line, type Speaker } from "./content";
import { manifest, type ManifestWord } from "./manifest";

export type PlannedLine = {
  line: Line;
  start: number;
  end: number;
  words: ManifestWord[];
};

/** Оценка скорости речи, пока нет настоящей озвучки: символов в секунду. */
const CHARS_PER_SECOND = 14;

const estimate = (): PlannedLine[] => {
  const sorted = [...lines].sort((a, b) => a.at - b.at);
  const planned: PlannedLine[] = [];
  let previousEnd = Number.NEGATIVE_INFINITY;

  for (const line of sorted) {
    const start = Math.max(line.at, previousEnd + line.gap);
    const parts = line.text.split(/\s+/).filter(Boolean);
    const total = parts.reduce((sum, word) => sum + word.length + 1, 0);
    const duration = total / CHARS_PER_SECOND;
    let cursor = start;

    const words = parts.map((text) => {
      const wordDuration = ((text.length + 1) / total) * duration;
      const word: ManifestWord = {
        text,
        startMs: Math.round(cursor * 1000),
        endMs: Math.round((cursor + wordDuration) * 1000),
      };
      cursor += wordDuration;
      return word;
    });

    planned.push({ line, start, end: start + duration, words });
    previousEnd = start + duration;
  }

  return planned;
};

/** Если озвучка уже сгенерирована, берём её настоящие тайминги слов. */
const fromManifest = (): PlannedLine[] =>
  manifest.voice.flatMap((voice) => {
    const line = lines.find((item) => item.id === voice.id);
    return line ? [{ line, start: voice.start, end: voice.end, words: voice.words }] : [];
  });

export const planned: PlannedLine[] =
  manifest.voice.length > 0 ? fromManifest() : estimate();

/** Говорит ли персонаж в момент t (секунды): нужно для движения рта. */
export const isSpeaking = (speaker: Speaker, t: number): boolean =>
  planned.some((item) => item.line.speaker === speaker && t >= item.start && t <= item.end);


/**
 * Сцена 4 начинается сразу после «Ладно. Я согласен.», но не раньше 0:39.
 * Её номинальные 12 секунд (39–51) сжимаются или растягиваются под фактический
 * старт, чтобы сцена 5 всегда начиналась ровно на 0:51.
 */
const h2Line = planned.find((item) => item.line.id === "h2");

export const S4_START = Math.min(47, Math.max(39, (h2Line?.end ?? 39) + 0.25));
export const S4_END = realStart("v1", 51);

/** номинальное время сценария (39–51) → реальное время в ролике */
export const toReal4 = (nominal: number): number =>
  S4_START + ((nominal - 39) * (S4_END - S4_START)) / 12;

/** реальное время в ролике → номинальное время сцены 4 */
export const toNominal4 = (real: number): number =>
  39 + ((real - S4_START) * 12) / (S4_END - S4_START);


/** Реальное время старта реплики по id, либо fallback из сценария. */
export const realStart = (id: string, fallback: number): number =>
  planned.find((item) => item.line.id === id)?.start ?? fallback;

/** Реальная продолжительность эпизода: конец последней реплики + запас. */
export const realTotalSeconds = (): number => {
  const last = planned[planned.length - 1];
  return last ? last.end + 1.5 : TOTAL_SECONDS;
};
