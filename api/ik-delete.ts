import type { IncomingMessage, ServerResponse } from "node:http";
import { getIkEnv, handleIkRoute } from "../server/imagekitCore.js";

// Admin-only: delete ImageKit file(s) by id.
export default function handler(req: IncomingMessage, res: ServerResponse) {
  return handleIkRoute("/api/ik-delete", req, res, getIkEnv(process.env));
}
