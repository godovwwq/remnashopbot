import { Player } from "@remotion/player";
import { createRoot } from "react-dom/client";
import { DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH } from "../content";
import {
  DURATION_IN_FRAMES as DURATION_0,
  FPS as FPS_0,
  HEIGHT as HEIGHT_0,
  WIDTH as WIDTH_0,
} from "../ep0/content";
import { Episode0 } from "../ep0/Video0";
import { TikTokVideo } from "../Video";

const container = document.getElementById("root");

if (!container) {
  throw new Error("#root не найден в index.html");
}

/**
 * Превью для телефона (кнопка Run): по умолчанию эпизод 1,
 * с суффиксом #ep0 в адресе — эпизод 0. Автозвук запрещён браузером,
 * поэтому воспроизведение стартует по тапу.
 */
const isEpisode0 = window.location.hash === "#ep0";

createRoot(container).render(
  <Player
    component={isEpisode0 ? Episode0 : TikTokVideo}
    durationInFrames={isEpisode0 ? DURATION_0 : DURATION_IN_FRAMES}
    fps={isEpisode0 ? FPS_0 : FPS}
    compositionWidth={isEpisode0 ? WIDTH_0 : WIDTH}
    compositionHeight={isEpisode0 ? HEIGHT_0 : HEIGHT}
    style={{ width: "100%", height: "100dvh" }}
    controls
    clickToPlay
    loop
    allowFullscreen
  />,
);
