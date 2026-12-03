import type { Line, SfxSpec, Speaker } from "../content";
import episode from "./episode.json";

export type { Speaker };
export type Line0 = Line & { inner?: boolean; limit?: number };
export type Sfx0 = SfxSpec & { times?: number[] };

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_SECONDS = 106;
export const DURATION_IN_FRAMES = TOTAL_SECONDS * FPS;

export const sec = (seconds: number): number => Math.round(seconds * FPS);

export const lines = episode.lines as unknown as Line0[];
export const sfxSpecs = episode.sfx as unknown as Sfx0[];

/** Границы актов, секунды. Видеоряд привязан к ним, голос подгоняется внутрь. */
export const ACT = {
  hook: 0,
  floor: 8,
  forum: 19,
  orders: 31,
  breach: 40,
  car: 52.5,
  base: 62.5,
  montage: 78.8,
  finale: 86.5,
  end: 106,
} as const;

/** Какая реплика начинает акт. Если манифест есть — акт стартует с реального
 * времени этой реплики, а не с запланированной секунды. */
export const ACT_LINE: Record<keyof typeof ACT, string | null> = {
  hook: "n0",
  floor: "n1",
  forum: "n3",
  orders: "n6",
  breach: "n9",
  car: "s0",
  base: "s1",
  montage: "n12",
  finale: "n13",
  end: null,
};

/** Секунда, когда таймер доходит до нуля: ошибка и обрыв. */
export const BLAST = 100.5;

export const SPEAKER_LABEL0: Record<Speaker, string> = {
  narrator: "",
  hero: "ПРИЗРАК",
  state: "КУРАТОР",
  viewer: "",
};
