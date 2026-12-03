import { TOTAL_SECONDS } from "./content";
import { planned } from "./timeline";

export const dbToGain = (db: number): number => Math.pow(10, db / 20);

/** 0 до a, плавно до 1 к b, держится до c, плавно в 0 к d. */
const trapezoid = (t: number, a: number, b: number, c: number, d: number): number => {
  if (t <= a || t >= d) {
    return 0;
  }
  if (t < b) {
    return (t - a) / (b - a);
  }
  if (t <= c) {
    return 1;
  }
  return 1 - (t - c) / (d - c);
};

/** Музыка без голоса и под голосом (на 10 дБ тише, плюс режиссёрские обрывы). */
const MUSIC_OPEN = dbToGain(-7);
const MUSIC_UNDER = dbToGain(-17);

/**
 * Режиссёрские провалы: стоп на заморозке таймера, тишина перед «Миллион.»
 * и полный обрыв музыки в момент ошибки.
 */
const s2Start = planned.find((item) => item.line.id === "s2")?.start ?? 75.4;

const CUTS = [
  { from: 7.7, to: 8.3, level: 0 },
  { from: s2Start - 0.4, to: s2Start, level: 0.02 },
  { from: 100.5, to: TOTAL_SECONDS + 1, level: 0 },
];

export const musicGainAt = (t: number): number => {
  let duck = 0;
  for (const item of planned) {
    duck = Math.max(duck, trapezoid(t, item.start - 0.15, item.start, item.end, item.end + 0.4));
  }

  let gain = MUSIC_OPEN + (MUSIC_UNDER - MUSIC_OPEN) * duck;

  for (const cut of CUTS) {
    const env = trapezoid(t, cut.from - 0.03, cut.from, cut.to, cut.to + 0.8);
    gain = gain * (1 - env) + Math.min(gain, cut.level) * env;
  }

  return gain;
};
