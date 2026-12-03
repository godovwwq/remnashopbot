import type { FC, ReactElement } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Grade, Grain, Scanlines } from "../fx";
import { GlitchT } from "../tfx";
import { AudioMix } from "./AudioMix";
import { Captions } from "./Captions";
import { ACT, BLAST, FPS } from "./content";
import {
  Base,
  Breach,
  CarAct,
  Ending,
  Finale,
  Floor,
  Forum,
  Hook,
  Montage,
  Orders,
} from "./scenes";

const CUTS = [ACT.floor, ACT.forum, ACT.orders, ACT.breach, ACT.car, ACT.base, ACT.montage, ACT.finale];

/**
 * ЭПИЗОД 0. «Ноль»: история Призрака до задержания.
 * Хук с таймером до ошибки, дно, форум, заказы, взлом форума, чёрная машина,
 * база, монтаж взломов и финальная ошибка ровно на 1:40.
 */
export const Episode0: FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  let scene: ReactElement;

  if (t < ACT.floor) {
    scene = <Hook t={t} />;
  } else if (t < ACT.forum) {
    scene = <Floor t={t} />;
  } else if (t < ACT.orders) {
    scene = <Forum t={t} />;
  } else if (t < ACT.breach) {
    scene = <Orders t={t} />;
  } else if (t < ACT.car) {
    scene = <Breach t={t} />;
  } else if (t < ACT.base) {
    scene = <CarAct t={t} />;
  } else if (t < ACT.montage) {
    scene = <Base t={t} />;
  } else if (t < ACT.finale) {
    scene = <Montage t={t} />;
  } else if (t < BLAST) {
    scene = <Finale t={t} />;
  } else {
    scene = <Ending t={t} />;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {scene}
      {CUTS.map((at) => (
        <GlitchT key={at} t={t} at={at} dur={0.12} />
      ))}
      <GlitchT t={t} at={7.7} dur={0.3} />
      <Grade />
      <Grain />
      {t < ACT.floor || t >= ACT.montage ? <Scanlines /> : null}
      <Captions />
      <AudioMix />
    </AbsoluteFill>
  );
};
