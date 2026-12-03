import type { FC } from "react";
import { Composition } from "remotion";
import { DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH } from "./content";
import {
  DURATION_IN_FRAMES as DURATION_0,
  FPS as FPS_0,
  HEIGHT as HEIGHT_0,
  WIDTH as WIDTH_0,
} from "./ep0/content";
import { Episode0 } from "./ep0/Video0";
import { TikTokVideo } from "./Video";

export const RemotionRoot: FC = () => {
  return (
    <>
      <Composition
        id="TikTokVideo"
        component={TikTokVideo}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="Episode0"
        component={Episode0}
        durationInFrames={DURATION_0}
        fps={FPS_0}
        width={WIDTH_0}
        height={HEIGHT_0}
      />
    </>
  );
};
