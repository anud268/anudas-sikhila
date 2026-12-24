import {
  defineConfig,
  loadEnv,
  type Plugin,
  type PreviewServer,
  type ViteDevServer,
} from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { createIkMiddleware, getIkEnv } from "./server/imagekitCore.ts";

/**
 * Serves the same /api/* ImageKit endpoints locally that the Vercel
 * serverless functions in /api/ provide in production, so
 * `npm run dev` exercises the real admin flow. Server-only: the
 * private key read here never reaches client code.
 */
function imagekitDevApi(): Plugin {
  const attach = (server: ViteDevServer | PreviewServer) => {
    const env = getIkEnv({ ...loadEnv(server.config.mode, process.cwd(), ""), ...process.env });
    const middleware = createIkMiddleware(() => env);
    server.middlewares.use((req, res, next) => {
      void middleware(req, res).then((handled) => {
        if (!handled) next();
      });
    });
  };
  return {
    name: "imagekit-dev-api",
    configureServer(server) {
      attach(server);
    },
    configurePreviewServer(server) {
      attach(server);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), imagekitDevApi()],
  build: { chunkSizeWarningLimit: 900 },
});
