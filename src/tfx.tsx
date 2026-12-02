import type { FC } from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { FPS } from "./content";
import { rand } from "./fx";

export const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);

type EasingFn = (n: number) => number;

/** Прогресс 0..1 между секундами a и b. */
export const p = (t: number, a: number, b: number, easing: EasingFn = ease): number =>
  interpolate(t, [a, b], [0, 1], { ...clampOpt, easing });

/** Значение from..to между секундами a и b. */
export const mix = (
  t: number,
  a: number,
  b: number,
  from: number,
  to: number,
  easing: EasingFn = ease,
): number => from + (to - from) * p(t, a, b, easing);

export const between = (t: number, a: number, b: number): boolean => t >= a && t < b;

/** Тряска камеры: затухает от amp до 0 за dur секунд. */
export const shakeXY = (t: number, at: number, dur: number, amp: number): { x: number; y: number } => {
  if (t < at || t > at + dur) {
    return { x: 0, y: 0 };
  }
  const k = 1 - (t - at) / dur;
  const f = Math.floor(t * FPS);
  return { x: (rand(f) - 0.5) * 2 * amp * k, y: (rand(f + 99) - 0.5) * 2 * amp * k };
};

export const FlashT: FC<{ t: number; at: number; dur?: number; color?: string; peak?: number }> = ({
  t,
  at,
  dur = 0.18,
  color = "#FFFFFF",
  peak = 0.95,
}) => {
  if (t < at || t > at + dur) {
    return null;
  }
  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        opacity: interpolate(t, [at, at + dur], [peak, 0], clampOpt),
      }}
    />
  );
};

/** Цифровой глитч на склейке: цветные полосы, сдвинутые по горизонтали. */
export const GlitchT: FC<{ t: number; at: number; dur?: number }> = ({ t, at, dur = 0.14 }) => {
  if (t < at || t > at + dur) {
    return null;
  }
  const f = Math.floor(t * FPS);
  const bars = Array.from({ length: 9 }, (_, i) => ({
    top: rand(f * 7 + i) * 1800,
    height: 18 + rand(f * 3 + i * 5) * 160,
    dx: (rand(f * 11 + i) - 0.5) * 200,
    color: i % 2 === 0 ? "#FF2E88" : "#4DE8FF",
  }));

  return (
    <AbsoluteFill>
      {bars.map((bar, index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: bar.top,
            height: bar.height,
            translate: `${bar.dx}px 0px`,
            backgroundColor: bar.color,
            opacity: 0.4,
            mixBlendMode: "screen",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
