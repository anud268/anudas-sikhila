import { defaultSlotUrl } from "../lib/imagekit";

/**
 * Images are served from ImageKit. These are the pristine migrated
 * copies under /wedding/defaults/<section>/; admin replacements under
 * /wedding/<section>/ are layered on top at runtime by
 * useWeddingImages(). Keys below are the original local file names,
 * mapped to their ImageKit section/file so call sites stay unchanged.
 */
const LOCAL_TO_IK: Record<string, string> = {
  "hero2.jpeg": "hero/mobile.jpeg",
  "hero3.jpeg": "hero/desktop.jpeg",
  "venue.jpeg": "details/venue.jpeg",
  "bride01.jpeg": "couple/bride.jpeg",
  "groom.png": "couple/groom.png",
  "story-first.jpeg": "story/first.jpeg",
  "story-second.jpeg": "story/second.jpeg",
  "story-third.jpeg": "story/third.jpeg",
  ...Object.fromEntries(
    Array.from({ length: 10 }, (_, i) => {
      const n = String(i + 1).padStart(2, "0");
      return [`gallery-${n}.jpeg`, `gallery/gallery-${n}.jpeg`];
    }),
  ),
};

const img = (name: string) => {
  const path = LOCAL_TO_IK[name];
  if (!path) return name;
  const [section, file] = path.split("/");
  return defaultSlotUrl(section, file);
};

export type GalleryItem = {
  src: string;
  alt: string;
  caption: string;
};

export type StoryMoment = {
  year: string;
  title: string;
  text: string;
};

export type WeddingEvent = {
  id: string;
  label: string;
  name: string;
  dayLabel: string;
  dateLabel: string;
  time: string;
  timeNote: string;
  venue: string;
  venueFull: string;
  address: string;
  dress: string;
  mapUrl: string;
  note: string;
};

export type GuestNote = {
  icon: "bus" | "dress" | "weather";
  text: string;
};

export type Person = {
  name: string;
  role: string;
  home: string;
  portrait: string;
  alt: string;
};

export const WEDDING = {
  names: { bride: "Sikhila", groom: "Anudas" },
  hashtag: "#AnudasWedsSikhila",
  dateIso: "2027-02-10T00:09:00+05:30",
  hero: {
    src: img("hero2.jpeg"),
    alt: "Sikhila and Anudas holding hands in open fields at sunset",
  },
  herolap: {
    src: img("hero3.jpeg"),
    alt: "Sikhila and Anudas holding hands in open fields at sunset",
  },
  venue: {
    image: img("venue.jpeg"),
    alt: "The wedding hall dressed in pale chairs beneath an arch of white florals",
  },
  couple: {
    bride: {
      name: "Sikhila",
      role: "The Bride",
      home: "Kallatthouse · Veliyancode · Malappuram",
      portrait: img("bride01.jpeg"),
      alt: "A quiet bridal portrait, kohl-lined eyes and a modest smile",
    } as Person,
    groom: {
      name: "Anudas",
      role: "The Groom",
      home: "Thekkeveedu · Elappully · Palakkad",
      portrait: img("groom.png"),
      alt: "Anudas in his sherwani and turban, glancing into the distance",
    } as Person,
  },
  story: {
    quote: "“And then, somewhere between endless conversations, stolen glances, long walks, and countless cups of chai, two hearts slowly found their way to each other.”",
    quote2: "“What began as a simple connection blossomed into something beautiful — a love story they knew they wanted to last forever.”",
    images: {
      first: {
        src: img("story-first.jpeg"),
        alt: "A stone gazebo dressed in white florals for a celebration",
        caption: "",
      },
      second: {
        src: img("story-second.jpeg"),
        alt: "The couple walking hand in hand along the shoreline, her veil caught by the wind",
        caption: "",
      },
      third: {
        src: img("story-third.jpeg"),
        alt: "The couple standing close in a field of winter wheat",
        caption: "",
      },
    },
    moments: [
      {
        year: "2023",
        title: "The first walk",
        text: "Where it all began.",
      },
      {
        year: "2024",
        title: "The long distance",
        text: "Side by side, ever since.",
      },
      {
        year: "2027",
        title: "The promise",
        text: "The 10th of February, Guruvayoor.",
      },
    ] as StoryMoment[],
  },
  events: [
    {
      id: "muhurtham",
      label: "The Wedding",
      name: "Wedding",
      dayLabel: "Wednesday",
      dateLabel: "10 Feb 2027",
      time: "9:00 AM",
      timeNote: "The auspicious hour",
      venue: "PV REGENCY",
      venueFull: "Kothamukk · Veliyancode · Malapuram",
      address: "",
      dress: "Traditional attire",
      note:"The Thalikettu ceremony will be held at Guruvayur Temple, followed by the post-ceremony function at PV Regency, Veliyancode.",
      mapUrl:
        "https://maps.app.goo.gl/2Ttstig9MhCKHQgE9?g_st=iw",
    },
    {
      id: "reception",
      label: "The Celebration",
      name: "Reception",
      dayLabel: "Sunday",
      dateLabel: "14 Feb 2027",
      time: "11:00 AM",
      timeNote: "Lunch & celebrations follow",
      venue: "Krishnasree Auditorium",
      venueFull: "Para · Elappully · Palakkad ",
      address: "",
      dress: "Festive attire",
      mapUrl:
        "https://www.google.com/maps/search/?api=1&query=Krishnasree+Auditorium,+Para,+Elappully,+Palakkad,+Kerala",
    },
  ] as WeddingEvent[],
  notes: [
    // {
    //   icon: "bus",
    //   text: "Directions & shuttles will be shared closer to the day.",
    // },
    // {
    //   icon: "dress",
    //   text: "Traditional attire encouraged — it photographs beautifully.",
    // },
    // {
    //   icon: "weather",
    //   text: "February is gentle in Kerala; evenings may need a shawl.",
    // },
  ] as GuestNote[],
  gallery: [
    {
      src: img("gallery-01.jpeg"),
      alt: "Bride and groom exchanging garlands at an outdoor ceremony as petals fall past turbaned guests",
      caption: "",
    },
    {
      src: img("gallery-02.jpeg"),
      alt: "Sikhila in a red and gold lehenga beside Anudas in his maroon sherwani, both wearing garlands",
      caption: "",
    },
    {
      src: img("gallery-03.jpeg"),
      alt: "Two chairs by the water, each dressed in white flowers with signs",
      caption: "",
    },
    {
      src: img("gallery-04.jpeg"),
      alt: "A kiss beneath a shower of petals, the wedding party in pale blue",
      caption: "",
    },
    {
      src: img("gallery-05.jpeg"),
      alt: "A candid portrait of the couple beneath the veil",
      caption: "",
    },
    {
      src: img("gallery-06.jpeg"),
      alt: "The couple beneath a lamplit wooden wall, her gown catching the light",
      caption: "",
    },
    {
      src: img("gallery-07.jpeg"),
      alt: "The couple laughing together against the water at dusk",
      caption: "",
    },
    {
      src: img("gallery-08.jpeg"),
      alt: "The couple walking a field at dusk, hand in hand",
      caption: "",
    },
    {
      src: img("gallery-09.jpeg"),
      alt: "A low-key portrait of the couple over the bridal bouquet",
      caption: "",
    },
    {
      src: img("gallery-10.jpeg"),
      alt: "The couple laughing mid-stride, almost too close to the lens",
      caption: "",
    },
  ] as GalleryItem[],
};
