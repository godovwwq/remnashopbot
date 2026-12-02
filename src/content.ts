import episode from "./episode.json";

export type Speaker = "narrator" | "hero" | "state" | "viewer";

export type Line = {
  id: string;
  speaker: Speaker;
  /** целевое время старта реплики, секунды */
  at: number;
  /** минимальная пауза после предыдущей реплики, секунды */
  gap: number;
  /** режиссёрские теги для ElevenLabs v4: [low, ominous] */
  tags: string;
  text: string;
};

export type SfxSpec = {
  id: string;
  at: number;
  duration: number;
  loop?: boolean;
  gainDb: number;
  prompt: string;
  /** привязка к реплике: звук стартует относительно её начала или конца */
  syncLine?: string;
  syncEdge?: "start" | "end";
  syncOffset?: number;
};

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_SECONDS = 60;
export const DURATION_IN_FRAMES = TOTAL_SECONDS * FPS;

export const sec = (seconds: number): number => Math.round(seconds * FPS);

export const lines = episode.lines as unknown as Line[];
export const sfxSpecs = episode.sfx as unknown as SfxSpec[];

export const SPEAKER_LABEL: Record<Speaker, string> = {
  narrator: "",
  hero: "ПРИЗРАК",
  state: "ГОСУДАРСТВО",
  viewer: "",
};

export const SPEAKER_COLOR: Record<Speaker, string> = {
  narrator: "#FFFFFF",
  hero: "#7FE7FF",
  state: "#D6DEE6",
  viewer: "#FFE45E",
};
