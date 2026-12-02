import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Сборка нужна только для превью в браузере (кнопка Run в приложении).
// Сам рендер MP4 делается через `npm run render` или GitHub Actions.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
  },
});
