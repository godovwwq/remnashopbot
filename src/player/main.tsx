import { Player } from "@remotion/player";
import { createRoot } from "react-dom/client";
import { DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH } from "../content";
import { TikTokVideo } from "../Video";

const container = document.getElementById("root");

if (!container) {
  throw new Error("#root не найден в index.html");
}

/**
 * Превью для телефона (кнопка Run). Браузер запрещает автозвук,
 * поэтому воспроизведение стартует по тапу.
 */
createRoot(container).render(
  <Player
    component={TikTokVideo}
    durationInFrames={DURATION_IN_FRAMES}
    fps={FPS}
    compositionWidth={WIDTH}
    compositionHeight={HEIGHT}
    style={{ width: "100%", height: "100dvh" }}
    controls
    clickToPlay
    loop
    allowFullscreen
  />,
);
