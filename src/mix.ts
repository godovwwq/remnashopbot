import { TOTAL_SECONDS } from "./content";
import { planned, toReal4 } from "./timeline";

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

/** Музыка без голоса. */
const MUSIC_OPEN = dbToGain(-6);
/** Музыка под голосом: примерно на 16 дБ тише голоса (в ТЗ 12–18 дБ). */
const MUSIC_UNDER = dbToGain(-16);

const h2 = planned.find((item) => item.line.id === "h2");
const h2Start = h2?.start ?? 39;

/**
 * Режиссёрские провалы музыки: резкий обрыв на задержании, тишина прямо перед
 * «Ладно. Я согласен.», стоп на улыбке героя и полная тишина в финале.
 */
const CUTS = [
  { from: 17.5, to: 22, level: 0 },
  { from: h2Start - 1.0, to: h2Start, level: 0.05 },
  { from: toReal4(48), to: toReal4(48.7), level: 0 },
  { from: 59.0, to: TOTAL_SECONDS + 1, level: 0 },
];

/** Громкость музыки в момент t (секунды): автоматизация ducking + обрывы. */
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
