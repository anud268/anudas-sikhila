import type { IncomingMessage, ServerResponse } from "node:http";
import { getIkEnv, handleIkRoute } from "../server/imagekitCore.js";

// Public: resolved ImageKit URLs for every section slot + gallery.
export default function handler(req: IncomingMessage, res: ServerResponse) {
  return handleIkRoute("/api/images", req, res, getIkEnv(process.env));
}
