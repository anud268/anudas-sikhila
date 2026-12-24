import { useEffect, useState } from "react";
import { WEDDING } from "../data/wedding";

/**
 * Returns the wedding data with image URLs resolved from ImageKit.
 *
 * Starts from the built-in defaults (migrated originals) so the page
 * renders identically with no flash or layout shift, then swaps in any
 * admin-managed replacements reported by GET /api/images. If the API is
 * unreachable (static hosting without functions), defaults are kept.
 */

interface ManagedImages {
  slots?: Record<string, string>;
  gallery?: string[];
}

let cached: Promise<ManagedImages | null> | null = null;

function fetchManagedImages(): Promise<ManagedImages | null> {
  if (!cached) {
    cached = fetch("/api/images", { headers: { Accept: "application/json" } })
      .then(async (res) => {
        if (!res.ok || !(res.headers.get("content-type") ?? "").includes("application/json")) {
          return null;
        }
        return (await res.json()) as ManagedImages;
      })
      .catch(() => null);
  }
  return cached;
}

type WeddingData = typeof WEDDING;

function merge(base: WeddingData, managed: ManagedImages): WeddingData {
  const slots = managed.slots ?? {};
  const slot = (key: string, fallback: string) => slots[key] ?? fallback;

  const gallery =
    managed.gallery && managed.gallery.length > 0
      ? managed.gallery.map((src, i) => ({
          src,
          alt: base.gallery[i]?.alt ?? "",
          caption: base.gallery[i]?.caption ?? "",
        }))
      : base.gallery;

  return {
    ...base,
    hero: { ...base.hero, src: slot("hero.mobile", base.hero.src) },
    herolap: { ...base.herolap, src: slot("hero.desktop", base.herolap.src) },
    venue: { ...base.venue, image: slot("details.venue", base.venue.image) },
    couple: {
      bride: { ...base.couple.bride, portrait: slot("couple.bride", base.couple.bride.portrait) },
      groom: { ...base.couple.groom, portrait: slot("couple.groom", base.couple.groom.portrait) },
    },
    story: {
      ...base.story,
      images: {
        first: { ...base.story.images.first, src: slot("story.first", base.story.images.first.src) },
        second: {
          ...base.story.images.second,
          src: slot("story.second", base.story.images.second.src),
        },
        third: { ...base.story.images.third, src: slot("story.third", base.story.images.third.src) },
      },
    },
    gallery,
  };
}

export function useWeddingImages(): WeddingData {
  const [data, setData] = useState<WeddingData>(WEDDING);

  useEffect(() => {
    let alive = true;
    void fetchManagedImages().then((managed) => {
      if (alive && managed) setData((prev) => merge(prev, managed));
    });
    return () => {
      alive = false;
    };
  }, []);

  return data;
}
