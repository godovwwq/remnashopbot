import type { FC } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame } from "remotion";
import { SPEAKER_COLOR } from "../content";
import { FONT_SANS } from "../fonts";
import { FPS, SPEAKER_LABEL0 } from "./content";
import type { ManifestWord } from "./manifest";
import { planned } from "./timeline";

const WORDS_PER_PAGE = 4;
const INNER_COLOR = "#BFD9FF";

const CaptionWord: FC<{ word: ManifestWord; active: boolean; color: string }> = ({
  word,
  active,
  color,
}) => {
  const frame = useCurrentFrame();
  const progress = spring({
    frame: frame - (word.startMs / 1000) * FPS,
    fps: FPS,
    config: { damping: 14, mass: 0.5, stiffness: 170 },
  });

  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "pre",
        color: active ? "#FFE45E" : color,
        opacity: interpolate(progress, [0, 1], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        scale: interpolate(progress, [0, 1], [0.75, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          output: "perceptual-scale",
        }),
      }}
    >
      {`${word.text} `}
    </span>
  );
};

/**
 * Субтитры по словам, до 4 слов на страницу, активное слово жёлтое.
 * Мысли героя курсивом и бледно-голубым. Стоят на 1290 px: выше нижней
 * зоны интерфейса TikTok (последние 320 px).
 */
export const Captions: FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const ms = t * 1000;

  const current = planned.find((item) => t >= item.start - 0.05 && t <= item.end + 0.3);

  if (!current || current.words.length === 0) {
    return null;
  }

  const pages: ManifestWord[][] = [];
  for (let i = 0; i < current.words.length; i += WORDS_PER_PAGE) {
    pages.push(current.words.slice(i, i + WORDS_PER_PAGE));
  }

  let page = pages[0];
  for (const candidate of pages) {
    if (ms >= candidate[0].startMs - 40) {
      page = candidate;
    }
  }

  const { speaker, inner } = current.line;
  const color = inner ? INNER_COLOR : SPEAKER_COLOR[speaker];
  const label = inner ? "МЫСЛИ" : SPEAKER_LABEL0[speaker];

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start" }}>
      <div
        style={{
          marginTop: 1290,
          maxWidth: 900,
          textAlign: "center",
          fontFamily: FONT_SANS,
          fontWeight: 900,
          fontStyle: inner ? "italic" : "normal",
          fontSize: 70,
          lineHeight: 1.14,
          letterSpacing: "-0.01em",
          textShadow:
            "0 0 6px #000, 0 0 14px #000, 0 4px 26px rgba(0, 0, 0, 0.9), 3px 3px 0 #000, -3px -3px 0 #000",
        }}
      >
        {label ? (
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              fontStyle: "normal",
              letterSpacing: "0.3em",
              color,
              opacity: 0.85,
              marginBottom: 8,
            }}
          >
            {label}
          </div>
        ) : null}
        {page.map((word, index) => (
          <CaptionWord
            key={`${current.line.id}-${word.startMs}-${index}`}
            word={word}
            active={ms >= word.startMs && ms <= word.endMs}
            color={color}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
