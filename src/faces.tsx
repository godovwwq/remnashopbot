import type { FC } from "react";

export type FaceParams = {
  /** 0.5 прищур … 1 спокойно … 1.8 широко раскрытые глаза */
  eye: number;
  /** -1 нахмурен … 0 ровно … 1 брови домиком (страх) */
  brow: number;
  /** 0..1 полуулыбка */
  smile: number;
  /** 0..1 открытый рот */
  open: number;
  /** -1..1 взгляд влево/вправо */
  gaze: number;
  /** 0..1 взгляд вниз (веки опущены) */
  down: number;
  /** цвет контрового света */
  rim: string;
};

/**
 * ПРИЗРАК, 24 года. Один и тот же дизайн во всех сценах:
 * чёрный худи, бледное лицо, холодный голубой контровой свет, острый взгляд.
 */
export const HeroFace: FC<FaceParams & { width: number }> = ({
  eye,
  brow,
  smile,
  open,
  gaze,
  down,
  rim,
  width,
}) => {
  const ry = Math.max(1.6, 9 * eye * (1 - 0.62 * down));
  const iris = Math.min(11, ry + 1.5);
  const irisDy = 4 * down;
  const eyeY = 226;
  const innerY = 198 - 14 * brow;
  const outerY = 196 - 3 * Math.abs(brow);
  const rightLift = smile * 5;
  const mouthY = 302;

  const mouthPath =
    open > 0.05
      ? `M176 ${mouthY} Q200 ${mouthY + 26 * open} 224 ${mouthY} Q200 ${mouthY - 6 * open} 176 ${mouthY} Z`
      : `M178 ${mouthY} Q200 ${mouthY + 4 * smile} 226 ${mouthY - 9 * smile}`;

  return (
    <svg
      width={width}
      height={width * 1.3}
      viewBox="0 0 400 520"
      style={{ display: "block" }}
    >
      <defs>
        <radialGradient id="hf-skin" cx="58%" cy="40%" r="75%">
          <stop offset="0%" stopColor="#6c7a85" />
          <stop offset="55%" stopColor="#2c3841" />
          <stop offset="100%" stopColor="#10171d" />
        </radialGradient>
      </defs>

      <path
        d="M10 520 C20 400 90 360 140 338 L260 338 C310 360 380 400 390 520 Z"
        fill="#0a0e13"
      />
      <path
        d="M92 250 C84 70 316 70 308 250 C304 332 262 366 200 366 C138 366 96 332 92 250 Z"
        fill="#05080b"
      />
      <ellipse cx="200" cy="236" rx="82" ry="108" fill="url(#hf-skin)" />
      <path
        d="M112 196 C132 118 268 118 288 196 C250 160 150 160 112 196 Z"
        fill="#05080b"
        opacity="0.92"
      />

      <path
        d={`M128 ${outerY} L190 ${innerY}`}
        stroke="#05080b"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M210 ${innerY - rightLift} L272 ${outerY - rightLift}`}
        stroke="#05080b"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />

      {[160, 240].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy={eyeY} rx="24" ry={ry} fill="#d3dce2" />
          <circle cx={cx + gaze * 9} cy={eyeY + irisDy} r={iris} fill={rim} opacity="0.92" />
          <circle
            cx={cx + gaze * 9}
            cy={eyeY + irisDy}
            r={Math.min(4.6, iris * 0.45)}
            fill="#020304"
          />
          <circle cx={cx + gaze * 9 + 3} cy={eyeY + irisDy - 3} r="1.8" fill="#FFFFFF" />
          <path
            d={`M${cx - 25} ${eyeY} Q${cx} ${eyeY - ry * 1.55} ${cx + 25} ${eyeY}`}
            stroke="#05080b"
            strokeWidth="3"
            fill="none"
          />
        </g>
      ))}

      <path
        d="M200 238 L193 276 Q200 281 208 276"
        stroke="#0d1318"
        strokeWidth="3"
        fill="none"
        opacity="0.7"
      />
      <path
        d={mouthPath}
        fill={open > 0.05 ? "#0c0507" : "none"}
        stroke="#0a0d10"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M283 188 C302 232 294 300 262 334"
        stroke={rim}
        strokeWidth="3"
        fill="none"
        opacity="0.85"
      />
      <path
        d="M117 196 C98 240 106 300 136 334"
        stroke="#FF2E88"
        strokeWidth="2"
        fill="none"
        opacity="0.28"
      />
    </svg>
  );
};

/** ПРЕДСТАВИТЕЛЬ ГОСУДАРСТВА: 40–50 лет, строгий костюм, холодный взгляд. */
export const AgentFace: FC<{ width: number }> = ({ width }) => (
  <svg width={width} height={width * 1.3} viewBox="0 0 400 520" style={{ display: "block" }}>
    <defs>
      <radialGradient id="af-skin" cx="38%" cy="32%" r="80%">
        <stop offset="0%" stopColor="#8b979f" />
        <stop offset="55%" stopColor="#3a454d" />
        <stop offset="100%" stopColor="#141b21" />
      </radialGradient>
    </defs>

    <path
      d="M0 520 C10 410 80 372 138 350 L262 350 C320 372 390 410 400 520 Z"
      fill="#0a1016"
    />
    <polygon points="168,346 232,346 200,438" fill="#c9d1d8" opacity="0.88" />
    <path d="M196 366 L204 366 L211 444 L200 460 L189 444 Z" fill="#5a0f1a" />
    <rect x="172" y="296" width="56" height="62" fill="#2a323a" />

    <ellipse cx="120" cy="232" rx="10" ry="22" fill="#47535c" />
    <ellipse cx="280" cy="232" rx="10" ry="22" fill="#47535c" />
    <ellipse cx="200" cy="228" rx="80" ry="106" fill="url(#af-skin)" />
    <path
      d="M120 204 C116 112 284 112 280 204 C264 158 136 158 120 204 Z"
      fill="#5a6168"
    />

    <path d="M136 208 L188 213" stroke="#2c3338" strokeWidth="7" strokeLinecap="round" />
    <path d="M212 213 L264 208" stroke="#2c3338" strokeWidth="7" strokeLinecap="round" />
    <ellipse cx="162" cy="230" rx="20" ry="5.5" fill="#d9e1e6" />
    <ellipse cx="238" cy="230" rx="20" ry="5.5" fill="#d9e1e6" />
    <circle cx="162" cy="230" r="4.6" fill="#7d8a93" />
    <circle cx="238" cy="230" r="4.6" fill="#7d8a93" />
    <circle cx="162" cy="230" r="2" fill="#020304" />
    <circle cx="238" cy="230" r="2" fill="#020304" />

    <path d="M200 236 L193 278 Q200 283 208 278" stroke="#1a2026" strokeWidth="3" fill="none" opacity="0.6" />
    <path d="M170 308 L230 308" stroke="#1a1f24" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M160 262 Q166 292 176 304" stroke="#1a2026" strokeWidth="2" fill="none" opacity="0.4" />
    <path d="M240 262 Q234 292 224 304" stroke="#1a2026" strokeWidth="2" fill="none" opacity="0.4" />
    <path
      d="M124 196 C108 244 116 300 142 336"
      stroke="#cfe6ff"
      strokeWidth="3"
      fill="none"
      opacity="0.4"
    />
  </svg>
);
