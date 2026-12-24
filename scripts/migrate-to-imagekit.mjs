/**
 * One-time migration: uploads the site's current local images into
 * ImageKit as the pristine defaults at /wedding/defaults/<section>/.
 *
 * Admin-managed replacements later live at /wedding/<section>/ and the
 * site resolves managed-first, default-second (see server/imagekitCore.ts).
 *
 * Usage:  npm run migrate:images
 * Reads IMAGEKIT_PUBLIC_KEY / IMAGEKIT_PRIVATE_KEY from .env.local.
 * Idempotent: re-running overwrites the same files.
 */
import { readFileSync, existsSync } from "node:fs";
import { createHmac, randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvLocal() {
  const envPath = path.join(root, ".env.local");
  const env = { ...process.env };
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*([\w.]+)\s*=\s*(.*)?\s*$/);
      if (match && !line.trim().startsWith("#")) env[match[1]] = (match[2] ?? "").trim();
    }
  }
  return env;
}

const env = loadEnvLocal();
const publicKey = env.IMAGEKIT_PUBLIC_KEY;
const privateKey = env.IMAGEKIT_PRIVATE_KEY;
if (!publicKey || !privateKey) {
  console.error("Missing IMAGEKIT_PUBLIC_KEY / IMAGEKIT_PRIVATE_KEY in .env.local");
  process.exit(1);
}

// [local file in public/images, ImageKit section, ImageKit file name]
const soldAs = [
  ["hero2.jpeg", "hero", "mobile.jpeg"],
  ["hero3.jpeg", "hero", "desktop.jpeg"],
  ["bride01.jpeg", "couple", "bride.jpeg"],
  ["groom.png", "couple", "groom.png"],
  ["story-first.jpeg", "story", "first.jpeg"],
  ["story-second.jpeg", "story", "second.jpeg"],
  ["story-third.jpeg", "story", "third.jpeg"],
  ["venue.jpeg", "details", "venue.jpeg"],
  ...Array.from({ length: 10 }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return [`gallery-${n}.jpeg`, "gallery", `gallery-${n}.jpeg`];
  }),
];

function authParams() {
  const token = randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 300;
  const signature = createHmac("sha1", privateKey).update(token + expire).digest("hex");
  return { token, expire, signature };
}

let failures = 0;
for (const [localName, section, fileName] of soldAs) {
  const localPath = path.join(root, "public", "images", localName);
  if (!existsSync(localPath)) {
    console.error(`MISSING  ${localPath}`);
    failures++;
    continue;
  }
  // FormData bodies are single-use, so rebuild a fresh form + auth per attempt.
  let res;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const retryForm = new FormData();
      retryForm.append("file", new Blob([readFileSync(localPath)]), fileName);
      const retryAuth = authParams();
      retryForm.append("publicKey", publicKey);
      retryForm.append("token", retryAuth.token);
      retryForm.append("expire", String(retryAuth.expire));
      retryForm.append("signature", retryAuth.signature);
      retryForm.append("fileName", fileName);
      retryForm.append("folder", `/wedding/defaults/${section}`);
      retryForm.append("useUniqueFileName", "false");
      res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
        method: "POST",
        body: retryForm,
      });
      if (res.ok || attempt === 3) break;
    } catch (err) {
      if (attempt === 3) throw err;
    }
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  if (!res.ok || !json?.url) {
    console.error(`FAILED   ${localName} -> wedding/defaults/${section}/${fileName} (${res.status}) ${text.slice(0, 300)}`);
    failures++;
    continue;
  }
  console.log(`OK       ${localName} -> ${json.url}`);
}

if (failures > 0) {
  console.error(`\n${failures} upload(s) failed.`);
  process.exit(1);
}
console.log("\nAll images migrated to ImageKit (wedding/defaults/<section>/).");
