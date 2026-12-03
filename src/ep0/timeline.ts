import { lines, type Line0, type Speaker } from "./content";
import { manifest, type ManifestWord } from "./manifest";

export type Planned0 = {
  line: Line0;
  start: number;
  end: number;
  words: ManifestWord[];
};

/** Оценка скорости речи, пока нет настоящей озвучки: символов в секунду. */
const CHARS_PER_SECOND = 12.5;

const estimate = (): Planned0[] => {
  const sorted = [...lines].sort((a, b) => a.at - b.at);
  const result: Planned0[] = [];
  let previousEnd = Number.NEGATIVE_INFINITY;

  for (const line of sorted) {
    const start = Math.max(line.at, previousEnd + line.gap);
    const parts = line.text.split(/\s+/).filter(Boolean);
    const total = parts.reduce((sum, word) => sum + word.length + 1, 0);
    const duration = total / CHARS_PER_SECOND;
    let cursor = start;

    const words = parts.map((text) => {
      const length = ((text.length + 1) / total) * duration;
      const word: ManifestWord = {
        text,
        startMs: Math.round(cursor * 1000),
        endMs: Math.round((cursor + length) * 1000),
      };
      cursor += length;
      return word;
    });

    result.push({ line, start, end: start + duration, words });
    previousEnd = start + duration;
  }

  return result;
};

/** Если озвучка сгенерирована, берём её настоящие тайминги слов. */
const fromManifest = (): Planned0[] =>
  manifest.voice.flatMap((voice) => {
    const line = lines.find((item) => item.id === voice.id);
    return line ? [{ line, start: voice.start, end: voice.end, words: voice.words }] : [];
  });

export const planned: Planned0[] = manifest.voice.length > 0 ? fromManifest() : estimate();

/** Говорит ли персонаж вслух (не мысли) в момент t: нужно для движения рта. */
export const isAloud = (speaker: Speaker, t: number): boolean =>
  planned.some(
    (item) =>
      item.line.speaker === speaker && !item.line.inner && t >= item.start && t <= item.end,
  );


/** Когда реплика реально начинается и кончается (после генерации озвучки). */
export const startOf = (id: string, fallback: number): number =>
  planned.find((item) => item.line.id === id)?.start ?? fallback;

export const endOf = (id: string, fallback: number): number =>
  planned.find((item) => item.line.id === id)?.end ?? fallback;

/** Реальное начало акта: время первой реплики акта из манифеста, либо
 * запланированная секунда, если озвучки ещё нет. */
export const realActStart = (name: keyof typeof ACT): number => {
  const lineId = ACT_LINE[name];
  if (!lineId) {
    return ACT[name];
  }
  const plannedLine = planned.find((item) => item.line.id === lineId);
  return plannedLine?.start ?? ACT[name];
};

/** Реальная продолжительность всего эпизода: конец последней реплики плюс
 * запас на финальную тишину, либо TOTAL_SECONDS. */
export const realTotalSeconds = (): number => {
  const last = planned[planned.length - 1];
  return last ? last.end + 1.5 : TOTAL_SECONDS;
};
