import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

/**
 * Shared ImageKit server logic.
 *
 * Runs in two places, with identical behaviour:
 *  - Production: Vercel serverless functions in /api/*.ts
 *  - Local dev:  Vite middleware registered in vite.config.ts
 *
 * The private key is only ever read here (server-side). Browsers upload
 * directly to ImageKit using a short-lived HMAC signature minted below.
 * Uploads of a "replacement" image for a slot overwrite the managed copy
 * at /wedding/<section>/<slot>; the pristine migrated originals live at
 * /wedding/defaults/<section>/<slot> and are restored when the managed
 * copy is deleted.
 */

export interface IkEnv {
  publicKey: string;
  privateKey: string;
  adminPassword: string;
}

type EnvSource = Record<string, string | undefined>;

export function getIkEnv(source: EnvSource): IkEnv {
  return {
    publicKey: source.IMAGEKIT_PUBLIC_KEY ?? "",
    privateKey: source.IMAGEKIT_PRIVATE_KEY ?? "",
    adminPassword: source.ADMIN_PASSWORD ?? "",
  };
}

export interface IkAuthParams {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
}

/** Signature params for a direct browser -> ImageKit upload (valid 5 min). */
export function ikAuthParams(env: IkEnv): IkAuthParams {
  const token = randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 300;
  const signature = createHmac("sha1", env.privateKey).update(token + expire).digest("hex");
  return { token, expire, signature, publicKey: env.publicKey };
}

function safeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

/** Admin operations require ADMIN_PASSWORD to be set and match. */
export function isAdminAuthorized(env: IkEnv, password: string | null | undefined): boolean {
  if (!env.adminPassword || !password) return false;
  return safeEquals(password, env.adminPassword);
}

interface IkFile {
  fileId: string;
  name: string;
  filePath: string;
  url: string;
  updatedAt?: string;
  type?: string;
}

function ikApiAuthHeader(env: IkEnv): string {
  return "Basic " + Buffer.from(env.privateKey + ":").toString("base64");
}

// Section folder names — keep in sync with SLOTS in src/lib/imagekit.ts.
// The ImageKit list API only returns files directly inside the given
// folder (there is no recursive listing), so each section folder is
// listed explicitly, for both the managed and defaults trees.
const WEDDING_SECTIONS = ["hero", "couple", "story", "details", "gallery"] as const;

async function listIkFiles(env: IkEnv): Promise<IkFile[]> {
  const folders = WEDDING_SECTIONS.flatMap((section) => [
    `/wedding/${section}`,
    `/wedding/defaults/${section}`,
  ]);
  const all: IkFile[] = [];
  for (const folder of folders) {
    let skip = 0;
    for (;;) {
      const res = await fetch(
        `https://api.imagekit.io/v1/files?path=${folder}&limit=100&skip=${skip}`,
        { headers: { Authorization: ikApiAuthHeader(env) } },
      );
      if (!res.ok) throw new Error(`ImageKit list failed (${res.status})`);
      const data = (await res.json()) as IkFile[];
      if (!Array.isArray(data) || data.length === 0) break;
      all.push(...data.filter((f) => f.type !== "folder"));
      if (data.length < 100) break;
      skip += data.length;
    }
  }
  return all;
}

async function deleteIkFiles(env: IkEnv, fileIds: string[]): Promise<void> {
  for (const fileId of fileIds) {
    const res = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
      method: "DELETE",
      headers: { Authorization: ikApiAuthHeader(env) },
    });
    if (!res.ok && res.status !== 404) {
      throw new Error(`ImageKit delete failed (${res.status})`);
    }
  }
}

export interface SlotEntry {
  url: string;
  fileId: string;
  name: string;
  source: "managed" | "default";
}

export interface GalleryEntry {
  base: string;
  url: string;
  name: string;
  source: "managed" | "default";
  /** File ids to delete to remove this gallery image entirely. */
  fileIds: string[];
  managedFileId: string | null;
  defaultFileId: string | null;
}

export interface ImageIndex {
  /** Effective fixed-slot images: managed copy if present, else the default. */
  slots: Record<string, SlotEntry>;
  managed: Record<string, SlotEntry>;
  defaults: Record<string, SlotEntry>;
  gallery: GalleryEntry[];
}

function baseName(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(0, dot) : name;
}

/**
 * Parse a filePath like /wedding/hero/mobile.jpeg or
 * /wedding/defaults/gallery/gallery-01.jpeg into section + base name.
 */
function parsePath(filePath: string): { section: string; base: string; isDefault: boolean } | null {
  const parts = filePath.split("/").filter(Boolean); // ["wedding", ...]
  if (parts[0] !== "wedding" || parts.length < 3) return null;
  if (parts[1] === "defaults") {
    if (parts.length < 4) return null;
    return { section: parts[2], base: baseName(parts[3]), isDefault: true };
  }
  return { section: parts[1], base: baseName(parts[2]), isDefault: false };
}

export async function buildImageIndex(env: IkEnv): Promise<ImageIndex> {
  const files = await listIkFiles(env);

  const managed = new Map<string, SlotEntry>();
  const defaults = new Map<string, SlotEntry>();
  const galleryManaged = new Map<string, SlotEntry>();
  const galleryDefaults = new Map<string, SlotEntry>();

  // Same slot uploaded with different extensions: keep the newest file.
  const updatedAtByKey = new Map<string, string>();
  const put = (
    map: Map<string, SlotEntry>,
    mapKey: string,
    trackKey: string,
    entry: SlotEntry,
    updatedAt: string,
  ) => {
    const prevUpdatedAt = updatedAtByKey.get(trackKey);
    if (prevUpdatedAt === undefined || updatedAt >= prevUpdatedAt) {
      map.set(mapKey, entry);
      updatedAtByKey.set(trackKey, updatedAt);
    }
  };

  for (const file of files) {
    const parsed = parsePath(file.filePath);
    if (!parsed) continue;
    const entry: SlotEntry = {
      url: file.url,
      fileId: file.fileId,
      name: file.name,
      source: parsed.isDefault ? "default" : "managed",
    };
    const updatedAt = file.updatedAt ?? "";
    const trackKey = `${parsed.isDefault ? "default" : "managed"}:${parsed.section}.${parsed.base}`;
    if (parsed.section === "gallery") {
      put(parsed.isDefault ? galleryDefaults : galleryManaged, parsed.base, trackKey, entry, updatedAt);
    } else {
      put(
        parsed.isDefault ? defaults : managed,
        `${parsed.section}.${parsed.base}`,
        trackKey,
        entry,
        updatedAt,
      );
    }
  }

  const slots: Record<string, SlotEntry> = {};
  for (const key of new Set([...defaults.keys(), ...managed.keys()])) {
    slots[key] = managed.get(key) ?? defaults.get(key)!;
  }

  const galleryBases = [...new Set([...galleryDefaults.keys(), ...galleryManaged.keys()])].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );
  const gallery: GalleryEntry[] = galleryBases.map((base) => {
    const man = galleryManaged.get(base);
    const def = galleryDefaults.get(base);
    const effective = man ?? def!;
    return {
      base,
      url: effective.url,
      name: effective.name,
      source: man ? "managed" : "default",
      fileIds: [man?.fileId, def?.fileId].filter((id): id is string => Boolean(id)),
      managedFileId: man?.fileId ?? null,
      defaultFileId: def?.fileId ?? null,
    };
  });

  return {
    slots,
    managed: Object.fromEntries(managed),
    defaults: Object.fromEntries(defaults),
    gallery,
  };
}

/* ------------------------------------------------------------------ */
/* HTTP adapters (shared by Vercel functions and the Vite middleware)  */
/* ------------------------------------------------------------------ */

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

function adminPasswordHeader(req: IncomingMessage): string | null {
  const value = req.headers["x-admin-password"];
  return typeof value === "string" ? value : null;
}

function requireAdmin(req: IncomingMessage, res: ServerResponse, env: IkEnv): boolean {
  if (!env.adminPassword) {
    sendJson(res, 500, { error: "ADMIN_PASSWORD is not configured on the server." });
    return false;
  }
  if (!isAdminAuthorized(env, adminPasswordHeader(req))) {
    sendJson(res, 401, { error: "Invalid admin password." });
    return false;
  }
  return true;
}

function requireIkConfigured(res: ServerResponse, env: IkEnv): boolean {
  if (!env.privateKey || !env.publicKey) {
    sendJson(res, 500, { error: "ImageKit credentials are not configured on the server." });
    return false;
  }
  return true;
}

/**
 * Handle one API route. `route` is the public path, e.g. "/api/images".
 */
export async function handleIkRoute(
  route: string,
  req: IncomingMessage,
  res: ServerResponse,
  env: IkEnv,
): Promise<void> {
  try {
    if (route === "/api/images") {
      // Public, simplified view consumed by the wedding site itself.
      if (!requireIkConfigured(res, env)) return;
      const index = await buildImageIndex(env);
      const slots: Record<string, string> = {};
      for (const [key, entry] of Object.entries(index.slots)) slots[key] = entry.url;
      res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
      sendJson(res, 200, { slots, gallery: index.gallery.map((g) => g.url) });
      return;
    }

    if (route === "/api/ik-list") {
      if (!requireAdmin(req, res, env)) return;
      if (!requireIkConfigured(res, env)) return;
      sendJson(res, 200, await buildImageIndex(env));
      return;
    }

    if (route === "/api/ik-auth") {
      if (!requireAdmin(req, res, env)) return;
      if (!requireIkConfigured(res, env)) return;
      sendJson(res, 200, ikAuthParams(env));
      return;
    }

    if (route === "/api/ik-verify") {
      const body = await readJsonBody(req);
      const password = typeof body.password === "string" ? body.password : "";
      if (!env.adminPassword) {
        sendJson(res, 500, { ok: false, error: "ADMIN_PASSWORD is not configured on the server." });
        return;
      }
      sendJson(res, 200, { ok: isAdminAuthorized(env, password) });
      return;
    }

    if (route === "/api/ik-delete") {
      if (!requireAdmin(req, res, env)) return;
      if (!requireIkConfigured(res, env)) return;
      const body = await readJsonBody(req);
      const fileIds = Array.isArray(body.fileIds)
        ? body.fileIds.filter((id): id is string => typeof id === "string")
        : typeof body.fileId === "string"
          ? [body.fileId]
          : [];
      if (fileIds.length === 0) {
        sendJson(res, 400, { error: "fileId or fileIds is required." });
        return;
      }
      await deleteIkFiles(env, fileIds);
      sendJson(res, 200, { ok: true });
      return;
    }

    sendJson(res, 404, { error: "Not found." });
  } catch (err) {
    sendJson(res, 500, { error: err instanceof Error ? err.message : "Server error." });
  }
}

const IK_ROUTES = ["/api/images", "/api/ik-list", "/api/ik-auth", "/api/ik-verify", "/api/ik-delete"];

/**
 * Connect-style middleware for Vite dev/preview servers, so the admin
 * panel and image resolution also work with plain `npm run dev`.
 * Returns true if the request was handled.
 */
export function createIkMiddleware(
  getEnv: () => IkEnv,
): (req: IncomingMessage, res: ServerResponse) => Promise<boolean> {
  return async (req, res) => {
    const pathname = (req.url ?? "").split("?")[0];
    if (!IK_ROUTES.includes(pathname)) return false;
    await handleIkRoute(pathname, req, res, getEnv());
    return true;
  };
}
