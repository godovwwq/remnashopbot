import type { FC, ReactElement } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AudioMix } from "./AudioMix";
import { Captions } from "./Captions";
import { FPS } from "./content";
import { Grade, Grain, Scanlines } from "./fx";
import { SceneOne, SceneTwo } from "./scenes_a";
import { SceneFive, SceneFour, SceneThree } from "./scenes_b";
import { realStart, S4_START, S4_END, toNominal4 } from "./timeline";

/**
 * ПРОТОКОЛ: ПРИЗРАК, эпизод 01. Монтаж идёт по реальным таймингам озвучки
 * из манифеста ElevenLabs: сцены стартуют с первой реплики акта, а не с
 * жёстких секунд сценария.
 */
export const TikTokVideo: FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const s2Start = realStart("n2", 10);
  const s3Start = realStart("s1", 22);
  const s5Start = realStart("v1", 51);

  let scene: ReactElement;

  if (t < s2Start) {
    scene = <SceneOne t={t} />;
  } else if (t < s3Start) {
    scene = <SceneTwo t={t} />;
  } else if (t < S4_START) {
    scene = <SceneThree t={t} />;
  } else if (t < s5Start) {
    scene = <SceneFour t={toNominal4(t)} />;
  } else {
    scene = <SceneFive t={t} />;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {scene}
      <Grade />
      <Grain />
      {t < s2Start || t >= s5Start ? <Scanlines /> : null}
      <Captions />
      <AudioMix />
    </AbsoluteFill>
  );
};
