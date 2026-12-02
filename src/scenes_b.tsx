import type { FC, ReactElement } from "react";
import { AbsoluteFill } from "remotion";
import { AgentFace } from "./faces";
import { FONT_MONO, FONT_SANS } from "./fonts";
import { rand, typed } from "./fx";
import { Corridor, EyeShot, HeroAt, Officer } from "./scenes_a";
import { FlashT, GlitchT, mix, p, shakeXY } from "./tfx";
import { isSpeaking, planned } from "./timeline";

const lin = (n: number): number => n;

/** ПРЕДСТАВИТЕЛЬ ГОСУДАРСТВА. Рот едва двигается: он говорит без эмоций. */
const AgentAt: FC<{ t: number; width: number; y: number; x?: number; scale?: number }> = ({
  t,
  width,
  y,
  x = 0,
  scale = 1,
}) => {
  const talking = isSpeaking("state", t);
  const f = width / 400;
  const mouthH = (3 + 7 * Math.abs(Math.sin(t * 11))) * f;

  return (
    <div style={{ position: "absolute", left: 540 + x - width / 2, top: y, scale }}>
      <AgentFace width={width} />
      {talking ? (
        <div
          style={{
            position: "absolute",
            left: (200 - 22) * f,
            top: 308 * f - mouthH / 2,
            width: 44 * f,
            height: mouthH,
            borderRadius: 999,
            backgroundColor: "#0a0c0e",
          }}
        />
      ) : null}
    </div>
  );
};

const RoomBg: FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(60% 50% at 50% 30%, #1d2a36 0%, #05080c 70%)" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height: 1500,
        clipPath: "polygon(36% 0, 64% 0, 92% 100%, 8% 100%)",
        background: "linear-gradient(180deg, rgba(200, 225, 255, 0.38), rgba(200, 225, 255, 0.02))",
      }}
    />
  </AbsoluteFill>
);

const Folder: FC<{ left: number; top: number; scale?: number }> = ({ left, top, scale = 1 }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width: 420,
      height: 280,
      rotate: "-6deg",
      scale,
      backgroundColor: "#b9b3a2",
      border: "3px solid #6f6a5d",
      boxShadow: "0 18px 40px rgba(0, 0, 0, 0.6)",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 24,
        top: 24,
        fontFamily: FONT_MONO,
        fontSize: 26,
        letterSpacing: "0.2em",
        color: "#2a2a26",
      }}
    >
      ДЕЛО № 0713
    </div>
  </div>
);

const Suit: FC<{ left: number; top: number }> = ({ left, top }) => (
  <svg width={260} height={640} viewBox="0 0 140 340" style={{ position: "absolute", left, top }}>
    <g fill="#04070a" stroke="#c9d1d8" strokeWidth="1.5" strokeOpacity="0.45">
      <circle cx="70" cy="44" r="26" />
      <path d="M22 72 Q70 56 118 72 L126 210 L14 210 Z" />
      <rect x="32" y="210" width="30" height="124" />
      <rect x="78" y="210" width="30" height="124" />
    </g>
    <polygon points="62,74 78,74 70,120" fill="#c9d1d8" opacity="0.6" />
  </svg>
);

const RingPair: FC<{ top: number }> = ({ top }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: 360,
        top,
        width: 90,
        height: 90,
        borderRadius: 50,
        border: "12px solid #aab6bf",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 560,
        top: top + 10,
        width: 90,
        height: 90,
        borderRadius: 50,
        border: "12px solid #aab6bf",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 448,
        top: top + 48,
        width: 114,
        height: 10,
        backgroundColor: "#8896a1",
      }}
    />
  </>
);

const Table: FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 1120,
      height: 800,
      background: "linear-gradient(180deg, #2b343c 0%, #0d1114 70%)",
      borderTop: "4px solid #8fa1ae",
    }}
  />
);

export const SceneThree: FC<{ t: number }> = ({ t }) => {
  const h2 = planned.find((item) => item.line.id === "h2");
  const h2Start = h2?.start ?? 39;
  const h2End = h2?.end ?? 40;
  const heroTalk = isSpeaking("hero", t);
  const stateTalk = isSpeaking("state", t);
  const push = 1 + (t - 22) * 0.006;

  let shot: ReactElement;

  if (t < 28) {
    const doorWidth = mix(t, 24, 24.8, 0, 300);
    shot = (
      <AbsoluteFill style={{ scale: mix(t, 22, 28, 1, 1.06, lin) }}>
        <RoomBg />
        <HeroAt t={t} width={520} y={500} talk={false} face={{ eye: 0.8, down: 0.55 }} />
        <Table />
        <RingPair top={1190} />
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 280,
            width: doorWidth,
            height: 960,
            background: "linear-gradient(270deg, rgba(255,255,255,0.75), rgba(255,255,255,0))",
          }}
        />
        {t >= 24.3 ? <Suit left={mix(t, 24.4, 26.4, 1150, 760)} top={560} /> : null}
        {t >= 26.2 ? <Folder left={mix(t, 26.2, 27.0, 1100, 330)} top={1240} /> : null}
      </AbsoluteFill>
    );
  } else if (heroTalk) {
    shot = (
      <AbsoluteFill style={{ scale: push }}>
        <RoomBg />
        <HeroAt t={t} width={800} y={300} face={{ eye: 1, brow: -0.1 }} />
      </AbsoluteFill>
    );
  } else if (stateTalk || t < 36.2) {
    shot = (
      <AbsoluteFill style={{ scale: push }}>
        <RoomBg />
        <AgentAt t={t} width={860} y={360} />
      </AbsoluteFill>
    );
  } else {
    const down = mix(t, h2Start - 0.7, h2Start - 0.15, 0.9, 0);
    shot = (
      <AbsoluteFill style={{ scale: push }}>
        <RoomBg />
        <HeroAt t={t} width={800} y={300} face={{ eye: 0.9, down, brow: -0.05 }} />
        <Folder left={160} top={1330} scale={1.5} />
      </AbsoluteFill>
    );
  }

  const sh = shakeXY(t, h2End - 0.1, 0.3, 10);

  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      {shot}
      <FlashT t={t} at={22.0} dur={0.25} color="#000000" peak={1} />
      <FlashT t={t} at={26.2} dur={0.06} peak={0.18} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* СЦЕНА 4. НАСТОЯЩИЕ ПЛАНЫ  (t — «номинальное» время 39–51)             */
/* ------------------------------------------------------------------ */

const Bracket: FC<{ t: number; at: number; x: number; y: number; label: string }> = ({
  t,
  at,
  x,
  y,
  label,
}) => {
  if (t < at) {
    return null;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 240,
        height: 160,
        border: `3px solid ${Math.floor(t * 8) % 2 === 0 ? "#7FE7FF" : "#4DE8FF99"}`,
        borderRadius: 6,
        opacity: 0.85,
      }}
    >
      <span
        style={{
          position: "absolute",
          left: 0,
          top: -36,
          fontFamily: FONT_MONO,
          fontSize: 24,
          letterSpacing: "0.12em",
          color: "#7FE7FF",
        }}
      >
        {label}
      </span>
    </div>
  );
};

const LockDoor: FC<{ t: number }> = ({ t }) => {
  const green = t >= 43.5;
  const led = green ? "#3CFF7A" : Math.floor(t * 4) % 2 === 0 ? "#FF2A2A" : "#5a0f0f";

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(60% 45% at 50% 40%, #16222c 0%, #04070a 80%)",
        scale: mix(t, 42, 44, 1, 1.12, lin),
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 200,
          top: 260,
          width: 680,
          height: 1250,
          background: "linear-gradient(90deg, #4a565f, #29323a 45%, #3a454d)",
          border: "10px solid #0b1014",
          boxShadow: "inset 0 0 60px #000",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 536,
          top: 260,
          width: 8,
          height: 1250,
          backgroundColor: "#0b1014",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 770,
          top: 780,
          width: 170,
          height: 320,
          backgroundColor: "#0d1317",
          border: "4px solid #52616c",
          borderRadius: 10,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: led,
            boxShadow: `0 0 30px ${led}`,
            margin: "20px auto",
          }}
        />
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 28 + (i % 3) * 44,
              top: 96 + Math.floor(i / 3) * 52,
              width: 32,
              height: 32,
              borderRadius: 6,
              backgroundColor: "#243039",
            }}
          />
        ))}
      </div>
      <FlashT t={t} at={43.5} dur={0.2} color="#3CFF7A" peak={0.25} />
    </AbsoluteFill>
  );
};

export const SceneFour: FC<{ t: number }> = ({ t }) => {
  let shot: ReactElement;

  if (t < 42) {
    const bob = Math.sin(t * 7) * 10;
    shot = (
      <AbsoluteFill>
        <Corridor t={t} speed={3} tint="#7FE7FF" />
        <Officer x={90} y={640 + bob} s={1.5} />
        <Officer x={780} y={640 - bob} s={1.5} />
        <HeroAt t={t} width={380} y={820 + bob} talk={false} face={{ brow: -0.1, down: 0.1 }} />
      </AbsoluteFill>
    );
  } else if (t < 44) {
    shot = <LockDoor t={t} />;
  } else if (t < 46) {
    shot = (
      <AbsoluteFill
        style={{ background: "radial-gradient(60% 45% at 50% 40%, #12202b 0%, #03060a 80%)" }}
      >
        <HeroAt
          t={t}
          width={820}
          y={300}
          talk={false}
          face={{ brow: -0.15, gaze: Math.sin((t - 44) * 3.2) * 0.9 }}
        />
        <Bracket t={t} at={44.3} x={70} y={420} label="CAM-03" />
        <Bracket t={t} at={44.8} x={770} y={560} label="ДВЕРЬ B-2" />
        <Bracket t={t} at={45.3} x={110} y={1010} label="ОХРАНА x2" />
      </AbsoluteFill>
    );
  } else if (t < 48) {
    shot = <EyeShot t={t} iris="#2a8fb0" zoom={mix(t, 46, 48, 1, 1.3, lin)} />;
  } else if (t < 50) {
    shot = (
      <AbsoluteFill
        style={{
          background: "radial-gradient(60% 45% at 50% 40%, #12202b 0%, #03060a 80%)",
          scale: mix(t, 48, 50, 1, 1.07, lin),
        }}
      >
        <HeroAt
          t={t}
          width={900}
          y={260}
          talk={false}
          face={{ eye: 0.8, brow: -0.35, smile: 1, gaze: 0.2 }}
        />
      </AbsoluteFill>
    );
  } else {
    shot = <AbsoluteFill style={{ backgroundColor: "#000" }} />;
  }

  const sh = shakeXY(t, 48, 0.3, 14);

  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      {shot}
      <GlitchT t={t} at={39.0} dur={0.12} />
      <GlitchT t={t} at={42.0} dur={0.1} />
      <FlashT t={t} at={48.0} dur={0.2} peak={0.45} />
      <AbsoluteFill
        style={{
          backgroundColor: "#000",
          opacity: mix(t, 49.6, 50, 0, 1, lin),
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* СЦЕНА 5. РЕШАЕТ ЗРИТЕЛЬ                                             */
/* ------------------------------------------------------------------ */

const OptionCard: FC<{
  t: number;
  at: number;
  top: number;
  letter: string;
  text: string;
  color: string;
}> = ({ t, at, top, letter, text, color }) => {
  if (t < at) {
    return null;
  }

  const k = p(t, at, at + 0.35);
  const flicker = t < at + 0.25 && rand(Math.floor(t * 60)) > 0.5 ? 0.5 : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top,
        width: 900,
        height: 210,
        display: "flex",
        alignItems: "center",
        gap: 34,
        padding: "0 36px",
        boxSizing: "border-box",
        border: `4px solid ${color}`,
        borderRadius: 14,
        backgroundColor: "rgba(4, 10, 16, 0.85)",
        boxShadow: `0 0 50px ${color}55, inset 0 0 40px ${color}18`,
        translate: `${(1 - k) * 160}px 0px`,
        opacity: k * flicker,
      }}
    >
      <div
        style={{
          fontFamily: FONT_SANS,
          fontWeight: 900,
          fontSize: 120,
          lineHeight: 1,
          color,
          textShadow: `0 0 30px ${color}`,
        }}
      >
        {letter}
      </div>
      <div
        style={{
          fontFamily: FONT_SANS,
          fontWeight: 900,
          fontSize: 38,
          lineHeight: 1.18,
          color: "#FFFFFF",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const SceneFive: FC<{ t: number }> = ({ t }) => {
  const title = typed("ПРОДОЛЖЕНИЕ\nЗАВИСИТ ОТ ТЕБЯ.", t, 51.1, 24);
  const cursor = Math.floor(t * 3) % 2 === 0 ? "█" : " ";
  const end = t >= 59.6;
  const sh = shakeXY(t, 59.3, 0.3, 16);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", translate: `${sh.x}px ${sh.y}px` }}>
      {end ? null : (
        <>
          <div
            style={{
              position: "absolute",
              left: 60,
              right: 60,
              top: 280,
              textAlign: "center",
              fontFamily: FONT_MONO,
              fontWeight: 700,
              fontSize: 62,
              lineHeight: 1.25,
              whiteSpace: "pre",
              color: "#7FE7FF",
              textShadow: "0 0 28px #7FE7FF",
            }}
          >
            {t >= 51 ? `${title}${cursor}` : ""}
          </div>
          <OptionCard
            t={t}
            at={53.2}
            top={620}
            letter="А"
            color="#4DE8FF"
            text="ПРИЗРАК ВЗЛАМЫВАЕТ СИСТЕМУ И СБЕГАЕТ"
          />
          <OptionCard
            t={t}
            at={54.8}
            top={860}
            letter="Б"
            color="#FF4FA3"
            text="ПРИЗРАК УЗНАЁТ, ЧТО ЕГО ВЕРБУЮТ НЕ ПРОСТО ТАК"
          />
          {t >= 57.3 ? (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 1130,
                textAlign: "center",
                fontFamily: FONT_SANS,
                fontWeight: 900,
                fontSize: 44,
                letterSpacing: "0.02em",
                color: "#FFE45E",
                opacity: Math.floor(t * 4) % 2 === 0 ? 1 : 0.75,
                textShadow: "0 0 24px rgba(255, 228, 94, 0.6)",
              }}
            >
              ПИШИ А ИЛИ Б В КОММЕНТАРИЯХ
            </div>
          ) : null}
        </>
      )}
      <GlitchT t={t} at={51.0} dur={0.12} />
      <GlitchT t={t} at={53.2} dur={0.1} />
      <GlitchT t={t} at={54.8} dur={0.1} />
      <FlashT t={t} at={59.0} dur={0.1} color="#7FE7FF" peak={0.3} />
      <FlashT t={t} at={59.3} dur={0.25} peak={0.5} />
    </AbsoluteFill>
  );
};
