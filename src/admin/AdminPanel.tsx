import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { SLOTS, defaultUrlForKey, type SlotDef } from "../lib/imagekit";

/**
 * Simple section-wise image manager for the wedding site.
 *
 * Open it at /#/admin (or /admin when deployed). Uploads go straight
 * from the browser to ImageKit using a short-lived signature minted by
 * /api/ik-auth — the private key never reaches this code. Replacing a
 * fixed slot overwrites its managed copy in /wedding/<section>/;
 * removing it restores the pristine migrated original.
 */

interface SlotEntry {
  url: string;
  fileId: string;
  name: string;
  source: "managed" | "default";
}

interface GalleryEntry {
  base: string;
  url: string;
  name: string;
  source: "managed" | "default";
  fileIds: string[];
  managedFileId: string | null;
  defaultFileId: string | null;
}

interface ImageIndex {
  slots: Record<string, SlotEntry>;
  managed: Record<string, SlotEntry>;
  defaults: Record<string, SlotEntry>;
  gallery: GalleryEntry[];
}

const PASSWORD_KEY = "wedding-admin-password";

function storedPassword(): string {
  try {
    return sessionStorage.getItem(PASSWORD_KEY) ?? "";
  } catch {
    return "";
  }
}

async function apiError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    if (body.error) return body.error;
  } catch {
    /* fall through */
  }
  return `Request failed (${res.status})`;
}

async function verifyPassword(password: string): Promise<boolean> {
  const res = await fetch("/api/ik-verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) throw new Error(await apiError(res));
  const body = (await res.json()) as { ok: boolean };
  return body.ok;
}

async function fetchIndex(password: string): Promise<ImageIndex> {
  const res = await fetch("/api/ik-list", { headers: { "x-admin-password": password } });
  if (!res.ok) throw new Error(await apiError(res));
  return (await res.json()) as ImageIndex;
}

async function deleteFiles(password: string, fileIds: string[]): Promise<void> {
  const res = await fetch("/api/ik-delete", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-password": password },
    body: JSON.stringify({ fileIds }),
  });
  if (!res.ok) throw new Error(await apiError(res));
}

function extOf(file: File): string {
  const match = file.name.match(/\.\w+$/);
  return match ? match[0].toLowerCase() : ".jpg";
}

/** Upload one file directly to ImageKit with a server-minted signature. */
async function uploadImage(password: string, file: File, folder: string, fileName: string): Promise<void> {
  const authRes = await fetch("/api/ik-auth", { headers: { "x-admin-password": password } });
  if (!authRes.ok) throw new Error(await apiError(authRes));
  const auth = (await authRes.json()) as {
    token: string;
    expire: number;
    signature: string;
    publicKey: string;
  };

  const form = new FormData();
  form.append("file", file, fileName);
  form.append("publicKey", auth.publicKey);
  form.append("token", auth.token);
  form.append("expire", String(auth.expire));
  form.append("signature", auth.signature);
  form.append("fileName", fileName);
  form.append("folder", folder);
  form.append("useUniqueFileName", "false");

  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    let message = `Upload failed (${res.status})`;
    try {
      const body = (await res.json()) as { message?: string };
      if (body.message) message = body.message;
    } catch {
      /* keep default message */
    }
    throw new Error(message);
  }
}

function useObjectUrl(file: File | null): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return url;
}

const btnBase =
  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors disabled:cursor-not-allowed disabled:opacity-50";
const btnPrimary = `${btnBase} bg-ink text-off hover:bg-graphite`;
const btnGhost = `${btnBase} border border-ink/20 text-ink hover:border-champagne-deep hover:text-champagne-deep`;
const btnDanger = `${btnBase} border border-red-800/30 text-red-800 hover:bg-red-800 hover:text-white`;

function SourceBadge({ source }: { source: "managed" | "default" }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.2em] ${
        source === "managed" ? "bg-champagne-deep text-white" : "bg-ink/8 text-ink/60"
      }`}
    >
      {source === "managed" ? "Custom" : "Original"}
    </span>
  );
}

function SlotCard({
  def,
  entry,
  hasManaged,
  password,
  onChanged,
}: {
  def: SlotDef;
  entry: SlotEntry;
  hasManaged: boolean;
  password: string;
  onChanged: () => Promise<void>;
}) {
  const [pending, setPending] = useState<File | null>(null);
  const previewUrl = useObjectUrl(pending);
  const [busy, setBusy] = useState<"upload" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const save = async () => {
    if (!pending) return;
    setBusy("upload");
    setError(null);
    setSaved(false);
    try {
      await uploadImage(password, pending, `/wedding/${def.section}`, `${def.base}${extOf(pending)}`);
      setPending(null);
      setSaved(true);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(null);
    }
  };

  const removeCustom = async () => {
    setBusy("delete");
    setError(null);
    setSaved(false);
    try {
      await deleteFiles(password, [entry.fileId]);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <article className="overflow-hidden rounded-3xl border border-ink/10 bg-white/70 shadow-[0_18px_40px_-24px_rgba(20,18,16,0.35)]">
      <div className="relative aspect-[4/3] bg-paper">
        <img
          src={previewUrl ?? entry.url}
          alt={def.label}
          className="h-full w-full object-cover"
          style={{ filter: "none" }}
        />
        <span className="absolute right-3 top-3">
          <SourceBadge source={entry.source} />
        </span>
        {pending && (
          <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-white">
            New — not saved yet
          </span>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl italic text-ink">{def.label}</h3>
            <p className="mt-1 break-all font-sans text-[11px] text-mid">
              wedding/{def.section}/{pending ? `${def.base}${extOf(pending)}` : entry.name}
            </p>
          </div>
        </div>

        {error && <p className="mt-3 rounded-xl bg-red-800/10 px-3 py-2 text-[12px] text-red-800">{error}</p>}
        {saved && !pending && (
          <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-champagne/20 px-3 py-2 text-[12px] text-ink">
            <Check size={13} /> Saved — the site now uses this image.
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              setPending(e.target.files?.[0] ?? null);
              setSaved(false);
              setError(null);
              e.target.value = "";
            }}
          />
          <button type="button" className={btnGhost} onClick={() => inputRef.current?.click()} disabled={busy !== null}>
            <ImagePlus size={14} /> {pending ? "Choose another" : "Replace image"}
          </button>
          {pending && (
            <>
              <button type="button" className={btnPrimary} onClick={save} disabled={busy !== null}>
                {busy === "upload" ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                Save image
              </button>
              <button type="button" className={btnGhost} onClick={() => setPending(null)} disabled={busy !== null}>
                <X size={14} /> Cancel
              </button>
            </>
          )}
          {hasManaged && !pending && (
            <button type="button" className={btnDanger} onClick={removeCustom} disabled={busy !== null}>
              {busy === "delete" ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              Remove custom
            </button>
          )}
        </div>
        {hasManaged && (
          <p className="mt-3 text-[11px] leading-5 text-mid">
            “Remove custom” deletes your replacement and restores the original photo.
          </p>
        )}
      </div>
    </article>
  );
}

function GalleryCard({
  item,
  password,
  onChanged,
}: {
  item: GalleryEntry;
  password: string;
  onChanged: () => Promise<void>;
}) {
  const [pending, setPending] = useState<File | null>(null);
  const previewUrl = useObjectUrl(pending);
  const [busy, setBusy] = useState<"upload" | "delete" | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const save = async () => {
    if (!pending) return;
    setBusy("upload");
    setError(null);
    try {
      await uploadImage(password, pending, "/wedding/gallery", `${item.base}${extOf(pending)}`);
      setPending(null);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    setBusy("delete");
    setError(null);
    try {
      await deleteFiles(password, item.fileIds);
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
      setConfirmingDelete(false);
    } finally {
      setBusy(null);
    }
  };

  return (
    <article className="overflow-hidden rounded-3xl border border-ink/10 bg-white/70">
      <div className="relative aspect-[4/3] bg-paper">
        <img
          src={previewUrl ?? item.url}
          alt={item.base}
          className="h-full w-full object-cover"
          style={{ filter: "none" }}
        />
        <span className="absolute right-3 top-3">
          <SourceBadge source={item.source} />
        </span>
        {pending && (
          <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-white">
            New — not saved yet
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="break-all font-sans text-[11px] text-mid">{item.name}</p>
        {error && <p className="mt-2 text-[12px] text-red-800">{error}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              setPending(e.target.files?.[0] ?? null);
              setError(null);
              e.target.value = "";
            }}
          />
          <button type="button" className={btnGhost} onClick={() => inputRef.current?.click()} disabled={busy !== null}>
            <ImagePlus size={14} /> Replace
          </button>
          {pending && (
            <>
              <button type="button" className={btnPrimary} onClick={save} disabled={busy !== null}>
                {busy === "upload" ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                Save
              </button>
              <button type="button" className={btnGhost} onClick={() => setPending(null)} disabled={busy !== null}>
                <X size={14} />
              </button>
            </>
          )}
          {!pending &&
            (confirmingDelete ? (
              <>
                <button type="button" className={btnDanger} onClick={remove} disabled={busy !== null}>
                  {busy === "delete" ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  Confirm delete
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => setConfirmingDelete(false)}
                  disabled={busy !== null}
                >
                  Keep
                </button>
              </>
            ) : (
              <button
                type="button"
                className={btnDanger}
                onClick={() => setConfirmingDelete(true)}
                disabled={busy !== null}
              >
                <Trash2 size={14} /> Delete
              </button>
            ))}
        </div>
      </div>
    </article>
  );
}

function AddGalleryPhotos({ password, onChanged }: { password: string; onChanged: () => Promise<void> }) {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const clearPreviews = () => setFiles([]);

  const uploadAll = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    setDone(0);
    try {
      const stamp = Date.now();
      for (let i = 0; i < files.length; i++) {
        await uploadImage(password, files[i], "/wedding/gallery", `gallery-${stamp + i}${extOf(files[i])}`);
        setDone(i + 1);
      }
      clearPreviews();
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-3xl border border-dashed border-ink/25 bg-white/50 p-5">
      <h3 className="font-serif text-xl italic text-ink">Add new gallery photos</h3>
      <p className="mt-1 text-[12px] leading-5 text-mid">
        Select one or more photos, check the previews, then upload. They appear at the end of the gallery reel.
      </p>

      {files.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
          {files.map((file, i) => (
            <PendingThumb key={`${file.name}-${i}`} file={file} />
          ))}
        </div>
      )}

      {error && <p className="mt-3 rounded-xl bg-red-800/10 px-3 py-2 text-[12px] text-red-800">{error}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            setFiles(Array.from(e.target.files ?? []));
            setError(null);
            e.target.value = "";
          }}
        />
        <button type="button" className={btnGhost} onClick={() => inputRef.current?.click()} disabled={busy}>
          <ImagePlus size={14} /> Choose photos
        </button>
        {files.length > 0 && (
          <>
            <button type="button" className={btnPrimary} onClick={uploadAll} disabled={busy}>
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              Upload {files.length} photo{files.length > 1 ? "s" : ""}
              {busy && done > 0 ? ` (${done}/${files.length})` : ""}
            </button>
            <button type="button" className={btnGhost} onClick={clearPreviews} disabled={busy}>
              <X size={14} /> Clear
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function PendingThumb({ file }: { file: File }) {
  const url = useObjectUrl(file);
  return (
    <figure className="overflow-hidden rounded-2xl border border-ink/10 bg-paper">
      {url && <img src={url} alt={file.name} className="aspect-[4/3] w-full object-cover" style={{ filter: "none" }} />}
      <figcaption className="truncate px-2 py-1.5 text-[10px] text-mid">{file.name}</figcaption>
    </figure>
  );
}

const SECTIONS: { id: string; title: string; note: string }[] = [
  { id: "hero", title: "Hero", note: "Full-screen cover. Mobile shows on small screens, desktop on larger ones." },
  { id: "story", title: "Our Story", note: "The three photographs in the “road to forever” section." },
  { id: "couple", title: "The Couple", note: "Bride and groom portraits in the arch frames." },
  { id: "details", title: "Venue banner", note: "The wide photo behind the names in “Where & when we wed”." },
];

export default function AdminPanel() {
  const [password, setPassword] = useState("");
  const [authedPassword, setAuthedPassword] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [index, setIndex] = useState<ImageIndex | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async (pw: string) => {
    setLoading(true);
    setLoadError(null);
    try {
      setIndex(await fetchIndex(pw));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load images.");
      if (err instanceof Error && /password/i.test(err.message)) {
        setAuthedPassword(null);
        try {
          sessionStorage.removeItem(PASSWORD_KEY);
        } catch {
          /* ignore */
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Restore a previous login from this browser session.
  useEffect(() => {
    const saved = storedPassword();
    if (saved) {
      setAuthedPassword(saved);
      void load(saved);
    }
  }, [load]);

  const login = async () => {
    setLoggingIn(true);
    setLoginError(null);
    try {
      const ok = await verifyPassword(password);
      if (!ok) {
        setLoginError("That password doesn’t match. Please try again.");
        return;
      }
      try {
        sessionStorage.setItem(PASSWORD_KEY, password);
      } catch {
        /* session storage unavailable */
      }
      setAuthedPassword(password);
      await load(password);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Could not reach the server.");
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = () => {
    setAuthedPassword(null);
    setIndex(null);
    setPassword("");
    try {
      sessionStorage.removeItem(PASSWORD_KEY);
    } catch {
      /* ignore */
    }
  };

  if (!authedPassword) {
    return (
      <main className="grid min-h-svh place-items-center bg-off px-5 py-16 text-ink">
        <div className="w-full max-w-md rounded-[2rem] border border-ink/10 bg-white/70 p-8 shadow-[0_30px_60px_-30px_rgba(20,18,16,0.4)]">
          <p className="text-center font-sans text-[10px] uppercase tracking-[0.45em] text-champagne-deep">
            Anudas &amp; Sikhila
          </p>
          <h1 className="mt-3 text-center font-display text-3xl">Image manager</h1>
          <p className="mt-2 text-center text-[13px] leading-6 text-mid">
            Enter the admin password to add, replace or remove photos for each section.
          </p>
          <form
            className="mt-6 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void login();
            }}
          >
            <label className="flex items-center gap-2 rounded-full border border-ink/20 bg-white px-4 py-3 focus-within:border-champagne-deep">
              <Lock size={15} className="shrink-0 text-mid" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin password"
                autoComplete="current-password"
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-mid/70"
              />
            </label>
            {loginError && <p className="text-center text-[12px] text-red-800">{loginError}</p>}
            <button
              type="submit"
              disabled={loggingIn || password.length === 0}
              className={`${btnPrimary} w-full justify-center py-3.5`}
            >
              {loggingIn ? <Loader2 size={15} className="animate-spin" /> : null}
              Open image manager
            </button>
          </form>
          <p className="mt-5 text-center">
            <a href="/" className="font-serif text-sm italic text-champagne-deep underline-offset-4 hover:underline">
              ← Back to the wedding site
            </a>
          </p>
        </div>
      </main>
    );
  }

  const refresh = () => load(authedPassword);

  return (
    <main className="min-h-svh bg-off px-5 py-10 text-ink md:px-10 md:py-14">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="font-sans text-[10px] uppercase tracking-[0.45em] text-champagne-deep">
              Anudas &amp; Sikhila — admin
            </p>
            <h1 className="mt-2 font-display text-4xl md:text-5xl">Image manager</h1>
            <p className="mt-2 max-w-xl text-[13px] leading-6 text-mid">
              Manage every photo by section. Pick a new image, preview it, then save — the site updates
              immediately, with no code changes. “Original” means the migrated photo; “Custom” means you
              replaced it here.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="/" className={btnGhost}>
              View site
            </a>
            <button type="button" className={btnGhost} onClick={() => void refresh()} disabled={loading}>
              {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              Refresh
            </button>
            <button type="button" className={btnGhost} onClick={logout}>
              <LogOut size={14} /> Log out
            </button>
          </div>
        </header>

        {loadError && (
          <p className="mt-6 rounded-2xl bg-red-800/10 px-4 py-3 text-[13px] text-red-800">
            {loadError} — check that the server has IMAGEKIT_PRIVATE_KEY and ADMIN_PASSWORD set, then refresh.
          </p>
        )}

        {loading && !index ? (
          <p className="mt-16 flex items-center justify-center gap-2 text-mid">
            <Loader2 size={16} className="animate-spin" /> Loading images from ImageKit…
          </p>
        ) : index ? (
          <div className="mt-10 space-y-14">
            {SECTIONS.map((section) => (
              <section key={section.id} aria-label={section.title}>
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h2 className="font-serif text-3xl italic">{section.title}</h2>
                  <p className="text-[12px] text-mid">{section.note}</p>
                </div>
                <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {SLOTS.filter((s) => s.section === section.id).map((def) => {
                    const entry = index.slots[def.key] ?? {
                      url: defaultUrlForKey(def.key),
                      fileId: "",
                      name: def.file,
                      source: "default" as const,
                    };
                    return (
                      <SlotCard
                        key={def.key}
                        def={def}
                        entry={entry}
                        hasManaged={Boolean(index.managed[def.key])}
                        password={authedPassword}
                        onChanged={refresh}
                      />
                    );
                  })}
                </div>
              </section>
            ))}

            <section aria-label="Gallery">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h2 className="font-serif text-3xl italic">Gallery</h2>
                <p className="text-[12px] text-mid">
                  Photos in “Our favourite frames”. Replace any frame, delete unwanted ones, or add new photos
                  at the end.
                </p>
              </div>

              <div className="mt-5">
                <AddGalleryPhotos password={authedPassword} onChanged={refresh} />
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {index.gallery.map((item) => (
                  <GalleryCard key={item.base} item={item} password={authedPassword} onChanged={refresh} />
                ))}
              </div>
              {index.gallery.length === 0 && (
                <p className="mt-6 text-[13px] text-mid">No gallery photos yet — add some above.</p>
              )}
            </section>
          </div>
        ) : null}
      </div>
    </main>
  );
}
