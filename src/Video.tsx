import type { FC, ReactElement } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AudioMix } from "./AudioMix";
import { Captions } from "./Captions";
import { FPS } from "./content";
import { Grade, Grain, Scanlines } from "./fx";
import { SceneOne, SceneTwo } from "./scenes_a";
import { SceneFive, SceneFour, SceneThree } from "./scenes_b";
import { S4_START, toNominal4 } from "./timeline";

/**
 * ПРОТОКОЛ: ПРИЗРАК, эпизод 01. Монтаж идёт по секундам сценария:
 * 0:00 предыстория → 0:10 задержание → 0:22 допрос → 0:39 коридор → 0:51 выбор зрителя.
 */
export const TikTokVideo: FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  let scene: ReactElement;

  if (t < 10) {
    scene = <SceneOne t={t} />;
  } else if (t < 22) {
    scene = <SceneTwo t={t} />;
  } else if (t < S4_START) {
    scene = <SceneThree t={t} />;
  } else if (t < 51) {
    scene = <SceneFour t={toNominal4(t)} />;
  } else {
    scene = <SceneFive t={t} />;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {scene}
      <Grade />
      <Grain />
      {t < 10 || t >= 51 ? <Scanlines /> : null}
      <Captions />
      <AudioMix />
    </AbsoluteFill>
  );
};
