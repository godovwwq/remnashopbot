import type { FC, ReactElement } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Grade, Grain, Scanlines } from "../fx";
import { GlitchT } from "../tfx";
import { AudioMix } from "./AudioMix";
import { Captions } from "./Captions";
import { ACT, BLAST, FPS, realActStart } from "./content";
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

const CUTS = [
  realActStart("floor"),
  realActStart("forum"),
  realActStart("orders"),
  realActStart("breach"),
  realActStart("car"),
  realActStart("base"),
  realActStart("montage"),
  realActStart("finale"),
];

/**
 * ЭПИЗОД 0. «Ноль»: история Призрака до задержания.
 * Хук с таймером до ошибки, дно, форум, заказы, взлом форума, чёрная машина,
 * база, монтаж взломов и финальная ошибка ровно на 1:40.
 */
export const Episode0: FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  let scene: ReactElement;

  const floor = realActStart("floor");
  const forum = realActStart("forum");
  const orders = realActStart("orders");
  const breach = realActStart("breach");
  const car = realActStart("car");
  const base = realActStart("base");
  const montage = realActStart("montage");
  const finale = realActStart("finale");
  const end = realActStart("end");

  if (t < floor) {
    scene = <Hook t={t} />;
  } else if (t < forum) {
    scene = <Floor t={t} />;
  } else if (t < orders) {
    scene = <Forum t={t} />;
  } else if (t < breach) {
    scene = <Orders t={t} />;
  } else if (t < car) {
    scene = <Breach t={t} />;
  } else if (t < base) {
    scene = <CarAct t={t} />;
  } else if (t < montage) {
    scene = <Base t={t} />;
  } else if (t < finale) {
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
      {t < floor || t >= montage ? <Scanlines /> : null}
      <Captions />
      <AudioMix />
    </AbsoluteFill>
  );
};
