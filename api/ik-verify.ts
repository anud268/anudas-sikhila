import type { IncomingMessage, ServerResponse } from "node:http";
import { getIkEnv, handleIkRoute } from "../server/imagekitCore";

// Admin login check: { password } -> { ok }
export default function handler(req: IncomingMessage, res: ServerResponse) {
  return handleIkRoute("/api/ik-verify", req, res, getIkEnv(process.env));
}
