/**
 * Client-side ImageKit slot definitions.
 *
 * ImageKit layout:
 *   /wedding/defaults/<section>/<file>  pristine migrated originals (fallback)
 *   /wedding/<section>/<file>           admin-managed replacements
 *
 * The site resolves managed-first via GET /api/images and falls back to
 * the default URLs built here when the API is unavailable (e.g. purely
 * static hosting) — so images always render. Only the public URL
 * endpoint is used client-side; keys/signing stay server-side.
 */

export const IK_ENDPOINT = (
  import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT ?? "https://ik.imagekit.io/a8v1invdi"
).replace(/\/+$/, "");

export type SlotKey =
  | "hero.mobile"
  | "hero.desktop"
  | "couple.bride"
  | "couple.groom"
  | "story.first"
  | "story.second"
  | "story.third"
  | "details.venue";

export interface SlotDef {
  key: SlotKey;
  section: string;
  /** File base name (without extension) used for managed uploads. */
  base: string;
  /** Default (migrated) file name including extension. */
  file: string;
  label: string;
}

export const SLOTS: SlotDef[] = [
  { key: "hero.mobile", section: "hero", base: "mobile", file: "mobile.jpeg", label: "Hero — mobile" },
  { key: "hero.desktop", section: "hero", base: "desktop", file: "desktop.jpeg", label: "Hero — desktop" },
  { key: "couple.bride", section: "couple", base: "bride", file: "bride.jpeg", label: "The Bride portrait" },
  { key: "couple.groom", section: "couple", base: "groom", file: "groom.png", label: "The Groom portrait" },
  { key: "story.first", section: "story", base: "first", file: "first.jpeg", label: "Story — first image" },
  { key: "story.second", section: "story", base: "second", file: "second.jpeg", label: "Story — second image" },
  { key: "story.third", section: "story", base: "third", file: "third.jpeg", label: "Story — third image" },
  { key: "details.venue", section: "details", base: "venue", file: "venue.jpeg", label: "Venue banner" },
];

export function slotDef(key: SlotKey): SlotDef {
  return SLOTS.find((s) => s.key === key)!;
}

/** URL of the pristine migrated copy of a slot. */
export function defaultSlotUrl(section: string, file: string): string {
  return `${IK_ENDPOINT}/wedding/defaults/${section}/${file}`;
}

export function defaultUrlForKey(key: SlotKey): string {
  const def = slotDef(key);
  return defaultSlotUrl(def.section, def.file);
}

export function defaultGalleryUrl(file: string): string {
  return defaultSlotUrl("gallery", file);
}
