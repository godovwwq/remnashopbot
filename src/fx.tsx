import type { FC } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

/** Детерминированный «рандом»: один и тот же кадр всегда рендерится одинаково. */
export const rand = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Печатная машинка: сколько символов показано к моменту `seconds`. */
export const typed = (text: string, seconds: number, start: number, cps: number): string => {
  const count = Math.floor(Math.max(0, seconds - start) * cps);
  return text.slice(0, Math.min(text.length, count));
};

/** Единая цветокоррекция: холодные тени, тёплые света, виньетка. */
export const Grade: FC = () => (
  <>
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(10, 60, 80, 0.38) 0%, rgba(90, 36, 0, 0.22) 100%)",
        mixBlendMode: "soft-light",
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(75% 60% at 50% 46%, transparent 42%, rgba(0, 0, 0, 0.7) 100%)",
      }}
    />
  </>
);

/** Плёночное зерно: дешёвая точечная сетка, которая «дрожит» каждый кадр. */
export const Grain: FC = () => {
  const frame = useCurrentFrame();
  const x = Math.floor(rand(frame) * 97);
  const y = Math.floor(rand(frame + 500) * 89);

  return (
    <AbsoluteFill
      style={{
        opacity: 0.07,
        mixBlendMode: "screen",
        backgroundImage:
          "radial-gradient(rgba(255, 255, 255, 0.9) 0.6px, transparent 0.8px)",
        backgroundSize: "3px 3px",
        backgroundPosition: `${x}px ${y}px`,
      }}
    />
  );
};

export const Scanlines: FC = () => (
  <AbsoluteFill
    style={{
      opacity: 0.35,
      backgroundImage:
        "repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.14) 0px, rgba(0, 0, 0, 0.14) 2px, transparent 2px, transparent 5px)",
    }}
  />
);

/** Вспышка на склейке: белая или цифровой глитч. Показывается первые 8 кадров. */
export const Flash: FC<{ kind: "white" | "glitch" }> = ({ kind }) => {
  const frame = useCurrentFrame();

  if (frame > 8) {
    return null;
  }

  if (kind === "white") {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#FFFFFF",
          opacity: interpolate(frame, [0, 8], [0.95, 0], clamp),
        }}
      />
    );
  }

  const bars = Array.from({ length: 7 }, (_, i) => ({
    top: rand(frame * 7 + i) * 1800,
    height: 20 + rand(frame * 3 + i * 5) * 150,
    dx: (rand(frame * 11 + i) - 0.5) * 180,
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
            opacity: 0.38,
            mixBlendMode: "screen",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
