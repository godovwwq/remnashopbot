import type { CSSProperties, FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { HeroFace, type FaceParams } from "../faces";
import { FONT_MONO } from "../fonts";
import { rand } from "../fx";
import { isAloud } from "./timeline";

export const CYAN = "#7FE7FF";
export const RED = "#FF3355";
export const GREEN = "#3CFF7A";
export const YELLOW = "#FFE45E";

export const lin = (n: number): number => n;

/** 12000 → «12 000» */
export const money = (n: number): string =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/** Секунды до нуля → 00:00:14 */
export const clock = (secondsLeft: number): string => {
  const s = Math.max(0, Math.ceil(secondsLeft));
  return `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

type HeroProps = {
  t: number;
  width: number;
  y: number;
  x?: number;
  rotate?: number;
  scale?: number;
  face?: Partial<FaceParams>;
  rim?: string;
};

/** ПРИЗРАК: тот же дизайн, что в эпизоде 1. Рот двигается, только когда он говорит вслух. */
export const Hero0: FC<HeroProps> = ({
  t,
  width,
  y,
  x = 0,
  rotate = 0,
  scale = 1,
  face,
  rim = CYAN,
}) => {
  const aloud = isAloud("hero", t);
  const base: FaceParams = {
    eye: 1,
    brow: 0,
    smile: 0,
    open: aloud ? 0.25 + 0.3 * Math.abs(Math.sin(t * 19)) : 0,
    gaze: 0,
    down: 0,
    rim,
  };

  return (
    <div
      style={{
        position: "absolute",
        left: 540 + x - width / 2,
        top: y,
        rotate: `${rotate}deg`,
        scale,
      }}
    >
      <HeroFace {...base} {...face} width={width} />
    </div>
  );
};

export const Txt: FC<{
  children: ReactNode;
  size?: number;
  color?: string;
  weight?: number;
  spacing?: string;
  style?: CSSProperties;
}> = ({ children, size = 40, color = "#FFFFFF", weight = 700, spacing = "0.06em", style }) => (
  <div
    style={{
      fontFamily: FONT_MONO,
      fontSize: size,
      color,
      fontWeight: weight,
      letterSpacing: spacing,
      whiteSpace: "pre",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Panel: FC<{
  left: number;
  top: number;
  width: number;
  height: number;
  color?: string;
  children?: ReactNode;
  style?: CSSProperties;
}> = ({ left, top, width, height, color = CYAN, children, style }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width,
      height,
      boxSizing: "border-box",
      border: `3px solid ${color}`,
      backgroundColor: "rgba(3, 9, 14, 0.88)",
      boxShadow: `0 0 50px ${color}44, inset 0 0 40px ${color}14`,
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Тёмный фон с пятном света. */
export const Dim: FC<{ tint?: string; children?: ReactNode }> = ({
  tint = "#0f2a3a",
  children,
}) => (
  <AbsoluteFill
    style={{ background: `radial-gradient(60% 45% at 50% 38%, ${tint} 0%, #020508 78%)` }}
  >
    {children}
  </AbsoluteFill>
);

export const Rain: FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    {Array.from({ length: 46 }, (_, i) => {
      const speed = 900 * (0.6 + rand(i + 9));
      const top = ((rand(i) * 2200 + t * speed) % 2300) - 150;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: rand(i + 30) * 1080,
            top,
            width: 2,
            height: 60 + rand(i + 5) * 70,
            backgroundColor: "rgba(160, 200, 255, 0.18)",
          }}
        />
      );
    })}
  </AbsoluteFill>
);
