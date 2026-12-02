import type { FC, ReactElement } from "react";
import { AbsoluteFill } from "remotion";
import { HeroFace, type FaceParams } from "./faces";
import { FONT_MONO } from "./fonts";
import { rand, typed } from "./fx";
import { FlashT, GlitchT, mix, p, shakeXY } from "./tfx";
import { isSpeaking } from "./timeline";

const CYAN = "#7FE7FF";
const lin = (n: number): number => n;

type HeroProps = {
  t: number;
  width: number;
  y: number;
  x?: number;
  rotate?: number;
  scale?: number;
  face?: Partial<FaceParams>;
  talk?: boolean;
};

/** ПРИЗРАК. Один и тот же дизайн лица во всех сценах, рот двигается под реплики. */
export const HeroAt: FC<HeroProps> = ({
  t,
  width,
  y,
  x = 0,
  rotate = 0,
  scale = 1,
  face,
  talk = true,
}) => {
  const speaking = talk && isSpeaking("hero", t);
  const base: FaceParams = {
    eye: 1,
    brow: 0,
    smile: 0,
    open: speaking ? 0.25 + 0.3 * Math.abs(Math.sin(t * 19)) : 0,
    gaze: 0,
    down: 0,
    rim: CYAN,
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

const HEX = "0123456789ABCDEF";

/** Поток цифровых данных: строки hex, обновляются 10 раз в секунду. */
export const DataStream: FC<{
  t: number;
  rows?: number;
  top?: number;
  color?: string;
  size?: number;
}> = ({ t, rows = 40, top = 0, color = "#5CFFB0", size = 30 }) => {
  const tick = Math.floor(t * 10);

  return (
    <div
      style={{
        position: "absolute",
        left: 30,
        top,
        right: 30,
        fontFamily: FONT_MONO,
        fontSize: size,
        lineHeight: 1.25,
        color,
        whiteSpace: "pre",
        overflow: "hidden",
      }}
    >
      {Array.from({ length: rows }, (_, row) => {
        const line = Array.from({ length: 11 }, (_, col) => {
          const a = HEX[Math.floor(rand(tick * 31 + row * 7 + col) * 16)];
          const b = HEX[Math.floor(rand(tick * 17 + row * 5 + col * 3) * 16)];
          return `${a}${b}`;
        }).join(" ");
        return (
          <div key={row} style={{ opacity: 0.25 + rand(row + tick) * 0.7 }}>
            {line}
          </div>
        );
      })}
    </div>
  );
};

const Screen: FC<{
  t: number;
  x: number;
  y: number;
  w: number;
  h: number;
  seed: number;
  color: string;
}> = ({ t, x, y, w, h, seed, color }) => {
  const tick = Math.floor(t * 7);
  const rows = Math.floor(h / 34);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        border: "4px solid #1c2a36",
        backgroundColor: "#03090f",
        boxShadow: `0 0 90px ${color}55, inset 0 0 50px ${color}22`,
        overflow: "hidden",
      }}
    >
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          style={{
            position: "absolute",
            left: 16,
            top: 16 + row * 34,
            height: 12,
            width: `${12 + rand(seed + row * 13 + tick) * 70}%`,
            backgroundColor: color,
            opacity: 0.3 + rand(seed + row) * 0.5,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          right: 24,
          bottom: 24,
          width: 110,
          height: 110,
          borderRadius: 60,
          border: `3px solid ${color}`,
          opacity: 0.5,
        }}
      />
    </div>
  );
};

/** Ночной город сверху. k: 0..1 — наезд на окно высотки. */
const BUILDINGS = Array.from({ length: 20 }, (_, i) => ({
  left: -30 + i * 58 + rand(i) * 10,
  width: 46 + rand(i + 7) * 40,
  height: 360 + rand(i + 21) * 1000,
}));

const City: FC<{ k: number }> = ({ k }) => {
  const scale = 1 + Math.pow(k, 2.2) * 9;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: "linear-gradient(180deg, #02050d 0%, #07121f 55%, #0d2336 100%)",
      }}
    >
      <AbsoluteFill style={{ transformOrigin: "670px 1000px", scale }}>
        {BUILDINGS.map((b, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.left,
              bottom: 0,
              width: b.width,
              height: b.height,
              backgroundColor: "#060b12",
              backgroundImage:
                "radial-gradient(rgba(255, 206, 120, 0.85) 1.6px, transparent 2.2px)",
              backgroundSize: `${10 + (i % 3) * 3}px ${16 + (i % 4) * 3}px`,
              backgroundPosition: `${i * 3}px ${i * 5}px`,
              opacity: 0.85,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 600,
            top: 700,
            width: 140,
            bottom: 0,
            backgroundColor: "#050a10",
            backgroundImage:
              "radial-gradient(rgba(255, 206, 120, 0.7) 1.6px, transparent 2.2px)",
            backgroundSize: "12px 18px",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 655,
            top: 990,
            width: 30,
            height: 22,
            backgroundColor: CYAN,
            boxShadow: `0 0 26px 8px ${CYAN}`,
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, transparent 55%, rgba(13, 35, 54, 0.85) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const MonitorsShot: FC<{ t: number; zoom: number }> = ({ t, zoom }) => (
  <AbsoluteFill
    style={{
      background: "radial-gradient(70% 50% at 50% 38%, #0b2231 0%, #02050a 80%)",
      overflow: "hidden",
    }}
  >
    <AbsoluteFill style={{ scale: zoom }}>
      <Screen t={t} x={40} y={300} w={300} h={420} seed={3} color="#4DE8FF" />
      <Screen t={t} x={360} y={230} w={360} h={520} seed={29} color="#5CFFB0" />
      <Screen t={t} x={740} y={300} w={300} h={420} seed={57} color="#B58CFF" />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 760,
          height: 500,
          background: "radial-gradient(60% 100% at 50% 0%, rgba(77, 232, 255, 0.28), transparent 75%)",
        }}
      />
      <HeroAt t={t} width={520} y={800} talk={false} face={{ down: 0.15, brow: -0.15 }} />
    </AbsoluteFill>
  </AbsoluteFill>
);

const KeyboardShot: FC<{ t: number }> = ({ t }) => {
  const tick = Math.floor(t * 22);
  const keys: { r: number; c: number; lit: boolean }[] = [];

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 10; c++) {
      keys.push({ r, c, lit: rand(tick * 13 + r * 10 + c) > 0.86 });
    }
  }

  return (
    <AbsoluteFill style={{ background: "radial-gradient(60% 45% at 50% 30%, #0b2433, #02050a 80%)" }}>
      <div style={{ position: "absolute", inset: 0, rotate: "-4deg", scale: 1.1 }}>
        {keys.map((key) => (
          <div
            key={`${key.r}-${key.c}`}
            style={{
              position: "absolute",
              left: 40 + key.c * 100,
              top: 760 + key.r * 96,
              width: 84,
              height: 76,
              borderRadius: 10,
              backgroundColor: key.lit ? "#4DE8FF" : "#0e151b",
              boxShadow: key.lit ? "0 0 36px #4DE8FF" : "inset 0 -6px 0 #05080b",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 130,
            top: 600 + Math.sin(t * 24) * 22,
            width: 330,
            height: 170,
            borderRadius: 90,
            backgroundColor: "#16202a",
            boxShadow: "inset 0 0 40px #000, 0 0 30px rgba(77, 232, 255, 0.4)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 600,
            top: 620 + Math.cos(t * 21) * 22,
            width: 330,
            height: 170,
            borderRadius: 90,
            backgroundColor: "#16202a",
            boxShadow: "inset 0 0 40px #000, 0 0 30px rgba(77, 232, 255, 0.4)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Огромный глаз: в радужке отражаются мониторы. */
export const EyeShot: FC<{ t: number; open?: number; iris?: string; zoom?: number }> = ({
  t,
  open = 1,
  iris = "#2aa9c9",
  zoom = 1,
}) => {
  const tick = Math.floor(t * 8);
  const ry = 230 * open;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020406", overflow: "hidden" }}>
      <svg
        width={1080}
        height={900}
        viewBox="0 0 1080 900"
        style={{ position: "absolute", left: 0, top: 500, scale: zoom }}
      >
        <defs>
          <clipPath id="eye-clip">
            <ellipse cx="540" cy="450" rx="520" ry={ry} />
          </clipPath>
          <clipPath id="iris-clip">
            <circle cx="540" cy="450" r="190" />
          </clipPath>
        </defs>
        <g clipPath="url(#eye-clip)">
          <rect x="0" y="0" width="1080" height="900" fill="#cdd6db" />
          <circle cx="540" cy="450" r="196" fill="#071218" />
          <circle cx="540" cy="450" r="186" fill={iris} />
          <circle cx="540" cy="450" r="120" fill="#0b4a5c" opacity="0.5" />
          <circle cx="540" cy="450" r="74" fill="#020304" />
          <g clipPath="url(#iris-clip)">
            <rect x="420" y="330" width="240" height="240" fill="#02080c" opacity="0.8" />
            {Array.from({ length: 10 }, (_, row) => (
              <rect
                key={row}
                x={432}
                y={342 + row * 21}
                width={20 + rand(tick * 9 + row) * 170}
                height={9}
                fill="#7CFFB2"
                opacity="0.85"
              />
            ))}
          </g>
          <circle cx="480" cy="390" r="14" fill="#FFFFFF" opacity="0.9" />
        </g>
        <ellipse
          cx="540"
          cy="450"
          rx="520"
          ry={ry}
          fill="none"
          stroke="#05080b"
          strokeWidth="14"
        />
      </svg>
    </AbsoluteFill>
  );
};

const TerminalMsg: FC<{ t: number }> = ({ t }) => {
  const message = typed("ТЫ НЕ ДОЛЖЕН\nБЫЛ ЭТО УВИДЕТЬ", t, 8.1, 20);
  const jitter = t >= 8 && t < 8.6 ? (rand(Math.floor(t * 60)) - 0.5) * 26 : 0;
  const cursor = Math.floor(t * 3) % 2 === 0 ? "█" : " ";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0a0102",
        background: "radial-gradient(70% 50% at 50% 45%, #2a0509 0%, #050001 80%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 640,
          fontFamily: FONT_MONO,
          fontSize: 26,
          letterSpacing: "0.22em",
          color: "#FF3355",
          opacity: 0.75,
          translate: `${jitter}px 0px`,
        }}
      >
        SYSTEM // SECURITY ALERT
      </div>
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 720,
          fontFamily: FONT_MONO,
          fontWeight: 700,
          fontSize: 78,
          lineHeight: 1.18,
          color: "#FF3355",
          whiteSpace: "pre",
          textShadow: "0 0 30px #FF3355, 0 0 70px #aa0022",
          translate: `${jitter}px 0px`,
        }}
      >
        {`${message}${cursor}`}
      </div>
    </AbsoluteFill>
  );
};

export const SceneOne: FC<{ t: number }> = ({ t }) => {
  let shot: ReactElement;

  if (t < 1) {
    const visible = t > 0.1 && t < 0.85;
    shot = (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        {visible ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 900,
              textAlign: "center",
              fontFamily: FONT_MONO,
              fontWeight: 700,
              fontSize: 64,
              letterSpacing: "0.22em",
              color: "#FFFFFF",
              opacity: rand(Math.floor(t * 60)) > 0.25 ? 1 : 0.2,
              textShadow: "0 0 24px rgba(127, 231, 255, 0.7)",
            }}
          >
            3 ГОДА НАЗАД
          </div>
        ) : null}
      </AbsoluteFill>
    );
  } else if (t < 3) {
    shot = <City k={p(t, 1, 3, lin)} />;
  } else if (t < 5) {
    shot = <MonitorsShot t={t} zoom={mix(t, 3, 5, 1, 1.1, lin)} />;
  } else if (t < 8) {
    const idx = Math.floor((t - 5) / 0.5) % 4;
    shot =
      idx === 0 ? (
        <KeyboardShot t={t} />
      ) : idx === 1 ? (
        <EyeShot t={t} zoom={1 + (t % 0.5)} />
      ) : idx === 2 ? (
        <AbsoluteFill style={{ backgroundColor: "#01060a" }}>
          <DataStream t={t} top={120} rows={52} />
        </AbsoluteFill>
      ) : (
        <MonitorsShot t={t} zoom={1.25} />
      );
  } else {
    shot = <TerminalMsg t={t} />;
  }

  const sh = shakeXY(t, 8, 0.45, 20);

  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      {shot}
      <GlitchT t={t} at={0.12} dur={0.14} />
      <GlitchT t={t} at={1.0} />
      <GlitchT t={t} at={3.0} />
      <GlitchT t={t} at={5.0} />
      <GlitchT t={t} at={8.0} dur={0.4} />
      <FlashT t={t} at={8.0} dur={0.12} color="#FF3355" peak={0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* СЦЕНА 2. ЕГО НАШЛИ                                                  */
/* ------------------------------------------------------------------ */

/** Коридор в перспективе: рамки летят к камере. speed < 0 — от камеры. */
export const Corridor: FC<{ t: number; speed: number; tint: string }> = ({ t, speed, tint }) => (
  <AbsoluteFill
    style={{ background: `radial-gradient(45% 38% at 50% 47%, ${tint}55 0%, #02060b 70%)` }}
  >
    {Array.from({ length: 10 }, (_, i) => {
      const z = ((((i + t * speed) % 10) + 10) % 10) / 10;
      const w = 60 + 1800 * Math.pow(z, 2.2);
      const h = w * 1.5;

      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 540 - w / 2,
            top: 900 - h / 2,
            width: w,
            height: h,
            border: `${2 + z * 8}px solid ${tint}`,
            opacity: 0.15 + z * 0.55,
            boxShadow: `0 0 ${30 + z * 60}px ${tint}66`,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/** Силуэт бойца в тактическом снаряжении. */
export const Officer: FC<{ x: number; y: number; s: number; glow?: boolean }> = ({
  x,
  y,
  s,
  glow = false,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: 140 * s, height: 340 * s }}>
    {glow ? (
      <div
        style={{
          position: "absolute",
          left: 20 * s,
          top: 80 * s,
          width: 200 * s,
          height: 200 * s,
          borderRadius: 200 * s,
          background: "radial-gradient(circle, rgba(255,255,255,0.9), transparent 70%)",
        }}
      />
    ) : null}
    <svg width={140 * s} height={340 * s} viewBox="0 0 140 340" style={{ position: "relative" }}>
      <g fill="#05080c" stroke="#4aa8ff" strokeWidth="2" strokeOpacity="0.7">
        <circle cx="70" cy="44" r="26" />
        <path d="M40 42 Q70 -2 100 42 Z" />
        <rect x="28" y="72" width="84" height="128" rx="18" />
        <rect x="8" y="80" width="26" height="100" rx="12" />
        <rect x="106" y="80" width="26" height="100" rx="12" />
        <rect x="34" y="200" width="30" height="132" rx="8" />
        <rect x="76" y="200" width="30" height="132" rx="8" />
      </g>
      <line x1="34" y1="150" x2="124" y2="110" stroke="#05080c" strokeWidth="9" />
    </svg>
  </div>
);

const DoorBurst: FC<{ t: number }> = ({ t }) => {
  const open = p(t, 14.0, 14.25, lin);

  return (
    <AbsoluteFill style={{ backgroundColor: "#03070b", perspective: 1500 }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(50% 45% at 50% 50%, #FFFFFF 0%, rgba(255,255,255,0) 75%)",
          opacity: open,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 270,
          top: 380,
          width: 540,
          height: 900,
          transformOrigin: "left center",
          transform: `rotateY(${-open * 80}deg)`,
          background: "linear-gradient(90deg, #3a444c, #1b2228)",
          border: "6px solid #0b1014",
        }}
      />
    </AbsoluteFill>
  );
};

const GlareShot: FC<{ t: number }> = ({ t }) => {
  const turn = p(t, 15.0, 15.7);

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(70% 55% at 50% 40%, #dfe9f5 0%, #3b4b5c 55%, #05080c 100%)",
        overflow: "hidden",
      }}
    >
      {[0, 1].map((n) => (
        <div
          key={n}
          style={{
            position: "absolute",
            left: -200,
            top: 500 + n * 380,
            width: 1500,
            height: 240,
            rotate: `${(n === 0 ? -14 : 12) + Math.sin(t * 5 + n) * 5}deg`,
            background:
              "linear-gradient(90deg, rgba(255,255,255,0.85), rgba(255,255,255,0) 90%)",
          }}
        />
      ))}
      <HeroAt
        t={t}
        width={760}
        y={420}
        x={(1 - turn) * -260}
        rotate={(1 - turn) * 10}
        talk={false}
        face={{ eye: 0.55, brow: -0.5, gaze: (1 - turn) * -0.6 }}
      />
      <AbsoluteFill
        style={{
          backgroundColor: "#FFFFFF",
          opacity: 0.12 + Math.abs(Math.sin(t * 14)) * 0.2,
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
};

const TableShot: FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 30%, #1a2733, #03060a 80%)" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1000,
        height: 920,
        background: "linear-gradient(180deg, #3a454e 0%, #0d1216 60%)",
        borderTop: "4px solid #9db0bd",
      }}
    />
    <HeroAt
      t={t}
      width={700}
      y={560}
      x={-70}
      rotate={-80}
      talk={false}
      face={{ eye: 0.7, brow: -0.4, open: 0.2 }}
    />
    <div
      style={{
        position: "absolute",
        left: 430,
        top: 520,
        width: 320,
        height: 150,
        borderRadius: 40,
        backgroundColor: "#07090c",
        boxShadow: "0 0 0 3px #4aa8ff55",
        rotate: "9deg",
      }}
    />
    {t >= 18 ? (
      <>
        <div
          style={{
            position: "absolute",
            left: 250,
            top: 1120,
            width: 130,
            height: 130,
            borderRadius: 70,
            border: "16px solid #aab6bf",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 530,
            top: 1150,
            width: 130,
            height: 130,
            borderRadius: 70,
            border: "16px solid #aab6bf",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 372,
            top: 1196,
            width: 170,
            height: 14,
            backgroundColor: "#8896a1",
          }}
        />
      </>
    ) : null}
    <FlashT t={t} at={18.0} dur={0.12} peak={0.45} />
  </AbsoluteFill>
);

const ScaredShot: FC<{ t: number }> = ({ t }) => {
  const color = Math.floor(t * 6) % 2 === 0 ? "#FF2233" : "#2a6bff";
  const beat = Math.max(0, 1 - ((t - 19) % 0.95) / 0.2);
  const speaking = isSpeaking("hero", t);
  const tremor = (rand(Math.floor(t * 30)) - 0.5) * 6;

  return (
    <AbsoluteFill style={{ backgroundColor: "#020406", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 40% at ${Math.floor(t * 6) % 2 === 0 ? 8 : 92}% 30%, ${color}88, transparent 70%)`,
        }}
      />
      <HeroAt
        t={t}
        width={1000}
        y={220}
        x={tremor}
        scale={1 + 0.035 * beat}
        face={
          speaking
            ? { eye: 1.7, brow: 1, gaze: 0.2 }
            : { eye: 1.7, brow: 1, gaze: 0.2, open: 0.18 }
        }
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 50% at 50% 50%, transparent 45%, rgba(120, 0, 10, ${0.45 * beat}) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Standby: FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <div
      style={{
        position: "absolute",
        left: 520,
        top: 1500,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: "#ff2a2a",
        opacity: Math.floor(t * 2) % 2 === 0 ? 0.9 : 0.1,
        boxShadow: "0 0 20px #ff2a2a",
      }}
    />
  </AbsoluteFill>
);

export const SceneTwo: FC<{ t: number }> = ({ t }) => {
  let shot: ReactElement;

  if (t < 11) {
    shot = <Standby t={t} />;
  } else if (t < 12) {
    shot = (
      <AbsoluteFill
        style={{ background: "radial-gradient(60% 45% at 50% 40%, #0f2a3a 0%, #020508 75%)" }}
      >
        <HeroAt
          t={t}
          width={760}
          y={mix(t, 11, 12, 520, 300)}
          talk={false}
          face={{ down: mix(t, 11, 11.8, 0.9, 0), brow: 0.2 }}
        />
      </AbsoluteFill>
    );
  } else if (t < 14) {
    const s = mix(t, 12, 14, 0.35, 1.5, lin);
    shot = (
      <AbsoluteFill>
        <Corridor t={t} speed={-2.2} tint="#4aa8ff" />
        <Officer x={540 - 250 * s - 70 * s} y={900 - 170 * s} s={s} glow />
        <Officer x={540 - 80 * s - 70 * s} y={900 - 170 * s + 14 * s} s={s * 1.05} />
        <Officer x={540 + 90 * s - 70 * s} y={900 - 170 * s + 10 * s} s={s * 1.02} glow />
        <Officer x={540 + 250 * s - 70 * s} y={900 - 170 * s} s={s} />
      </AbsoluteFill>
    );
  } else if (t < 15) {
    shot = <DoorBurst t={t} />;
  } else if (t < 17) {
    shot = <GlareShot t={t} />;
  } else if (t < 19) {
    shot = <TableShot t={t} />;
  } else if (t < 21) {
    shot = <ScaredShot t={t} />;
  } else {
    shot = <AbsoluteFill style={{ backgroundColor: "#000" }} />;
  }

  const a = shakeXY(t, 14.0, 0.5, 26);
  const b = shakeXY(t, 17.1, 0.4, 14);
  const c = shakeXY(t, 18.0, 0.3, 10);

  return (
    <AbsoluteFill style={{ translate: `${a.x + b.x + c.x}px ${a.y + b.y + c.y}px` }}>
      {shot}
      <GlitchT t={t} at={11.0} dur={0.1} />
      <GlitchT t={t} at={12.0} dur={0.1} />
      <FlashT t={t} at={14.0} dur={0.5} peak={1} />
      <FlashT t={t} at={15.0} dur={0.2} peak={0.6} />
    </AbsoluteFill>
  );
};
