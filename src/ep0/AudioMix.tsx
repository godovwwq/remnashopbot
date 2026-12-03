import { Audio } from "@remotion/media";
import type { FC } from "react";
import { Sequence, staticFile, useCurrentFrame } from "remotion";
import { FPS, sec, sfxSpecs, type Sfx0 } from "./content";
import { dbToGain, musicGainAt } from "./levels";
import { manifest } from "./manifest";
import { planned } from "./timeline";

/** Когда звук стартует: привязка к реплике (если задана) или время из сценария. */
const resolveAt = (spec: Sfx0): number => {
  if (spec.syncLine) {
    const line = planned.find((item) => item.line.id === spec.syncLine);
    if (line) {
      const edge = spec.syncEdge === "end" ? line.end : line.start;
      return edge + (spec.syncOffset ?? 0);
    }
  }
  return spec.at;
};

const MusicTrack: FC<{ file: string }> = ({ file }) => {
  const frame = useCurrentFrame();

  return <Audio src={staticFile(file)} volume={musicGainAt(frame / FPS)} />;
};

/**
 * Весь звук эпизода 0. Пока manifest.json пустой (озвучка не сгенерирована),
 * ничего не подключается, и композиция рендерится без звука.
 */
export const AudioMix: FC = () => {
  return (
    <>
      {manifest.music ? <MusicTrack file={manifest.music.file} /> : null}

      {manifest.sfx.flatMap((entry) => {
        const spec = sfxSpecs.find((item) => item.id === entry.id);
        if (!spec) {
          return [];
        }
        const starts = spec.times ?? [resolveAt(spec)];
        const tail = spec.loop ? 0 : 0.4;

        return starts.map((start, index) => (
          <Sequence
            key={`${entry.id}-${index}`}
            from={sec(start)}
            durationInFrames={Math.max(1, sec(spec.duration + tail))}
            name={`SFX ${entry.id}`}
          >
            <Audio
              src={staticFile(entry.file)}
              volume={dbToGain(spec.gainDb)}
              loop={spec.loop === true}
            />
          </Sequence>
        ));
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
