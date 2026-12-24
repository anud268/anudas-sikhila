import type { IncomingMessage, ServerResponse } from "node:http";
import { getIkEnv, handleIkRoute } from "../server/imagekitCore.js";

// Admin-only: mint a short-lived ImageKit upload signature.
export default function handler(req: IncomingMessage, res: ServerResponse) {
  return handleIkRoute("/api/ik-auth", req, res, getIkEnv(process.env));
}
