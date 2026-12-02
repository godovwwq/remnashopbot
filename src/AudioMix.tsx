import { Audio } from "@remotion/media";
import type { FC } from "react";
import { Sequence, staticFile, useCurrentFrame } from "remotion";
import { FPS, sec, sfxSpecs, type SfxSpec } from "./content";
import { manifest } from "./manifest";
import { dbToGain, musicGainAt } from "./mix";
import { planned, toReal4 } from "./timeline";

/** Когда звук стартует в ролике: привязка к реплике, сцена 4 или как задано. */
const resolveAt = (spec: SfxSpec): number => {
  if (spec.syncLine) {
    const line = planned.find((item) => item.line.id === spec.syncLine);
    if (line) {
      const edge = spec.syncEdge === "end" ? line.end : line.start;
      return edge + (spec.syncOffset ?? 0);
    }
  }
  if (spec.at >= 39 && spec.at < 51) {
    return toReal4(spec.at);
  }
  return spec.at;
};

const MusicTrack: FC<{ file: string }> = ({ file }) => {
  const frame = useCurrentFrame();

  return <Audio src={staticFile(file)} volume={musicGainAt(frame / FPS)} />;
};

/**
 * Весь звук ролика. Пока manifest.json пустой (озвучка не сгенерирована),
 * ничего не подключается, и композиция рендерится без звука.
 */
export const AudioMix: FC = () => {
  return (
    <>
      {manifest.music ? <MusicTrack file={manifest.music.file} /> : null}

      {manifest.sfx.map((entry) => {
        const spec = sfxSpecs.find((item) => item.id === entry.id);
        if (!spec) {
          return null;
        }
        const tail = spec.loop ? 0 : 0.4;

        return (
          <Sequence
            key={entry.id}
            from={sec(resolveAt(spec))}
            durationInFrames={Math.max(1, sec(spec.duration + tail))}
            name={`SFX ${entry.id}`}
          >
            <Audio src={staticFile(entry.file)} volume={dbToGain(spec.gainDb)} loop={spec.loop === true} />
          </Sequence>
        );
      })}

      {manifest.voice.map((voice) => (
        <Sequence
          key={voice.id}
          from={sec(voice.start)}
          durationInFrames={Math.max(1, sec(voice.end - voice.start + 1.5))}
          name={`Голос ${voice.id}`}
        >
          <Audio src={staticFile(voice.file)} volume={1} />
        </Sequence>
      ))}
    </>
  );
};
