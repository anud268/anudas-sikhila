import type { IncomingMessage, ServerResponse } from "node:http";
import { getIkEnv, handleIkRoute } from "../server/imagekitCore.js";

// Admin-only: detailed index (fileIds, managed vs default source per slot).
export default function handler(req: IncomingMessage, res: ServerResponse) {
  return handleIkRoute("/api/ik-list", req, res, getIkEnv(process.env));
}
