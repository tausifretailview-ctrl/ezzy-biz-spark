import { useEffect, useRef, useState } from "react";
import { HIGH_PRIORITY, INSTAGRAM, NAVY, track } from "../site";
import type { ReelData } from "../reels";

/* ------------------------------------------------------------------ *
 * A vertical video (reel) with a thumbnail and a play button.
 *
 * Nothing but the thumbnail loads until the visitor presses play, so a
 * page with a reel costs the same to open as one without.
 *
 * On play the file is downloaded whole and handed to the player as a
 * local blob, instead of pointing <video> at the file. The website's
 * host answers byte-range requests with the whole file (no "206 Partial
 * Content"), and Safari on iPhone, iPad and Mac refuses to play a video
 * from such a server. A blob needs no range requests, and seeking works
 * in every browser. The reels are a few MB, so the wait is short.
 * ------------------------------------------------------------------ */

type State =
  | { kind: "idle" }
  | { kind: "loading"; percent: number | null }
  | { kind: "ready"; url: string }
  | { kind: "failed" };

export default function Reel({ reel, location, priority = false, light = false }: {
  reel: ReelData;
  /** Where it is shown, for the play event. */
  location: string;
  /** The thumbnail is the page's main image (hero): load it first. */
  priority?: boolean;
  /** On a dark background: light caption text. */
  light?: boolean;
}) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const video = useRef<HTMLVideoElement>(null);
  const url = state.kind === "ready" ? state.url : null;

  // Start as soon as the blob is in place. If the browser refuses because the tap was too long
  // ago, the player's own controls are on screen and one more tap starts it.
  useEffect(() => {
    if (!url) return;
    video.current?.play().catch(() => {});
    return () => URL.revokeObjectURL(url);
  }, [url]);

  async function play() {
    if (state.kind === "loading") return;
    setState({ kind: "loading", percent: null });
    track("video_play", { video: reel.file, location });
    try {
      const res = await fetch(reel.file);
      // The host answers a missing file with the app's HTML and a 200.
      if (!res.ok || (res.headers.get("content-type") || "").startsWith("text/html")) throw new Error("not a video");
      const total = Number(res.headers.get("content-length")) || 0;
      const chunks: BlobPart[] = [];
      if (res.body) {
        const reader = res.body.getReader();
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          got += value.length;
          if (total) setState({ kind: "loading", percent: Math.min(99, Math.round((100 * got) / total)) });
        }
      } else {
        chunks.push(await res.arrayBuffer());
      }
      setState({ kind: "ready", url: URL.createObjectURL(new Blob(chunks, { type: "video/mp4" })) });
    } catch {
      setState({ kind: "failed" });
    }
  }

  const frame = { width: "100%", height: "100%", display: "block", borderRadius: 20, objectFit: "cover" } as const;
  const length = `0:${String(reel.seconds).padStart(2, "0")}`;

  return (
    <figure style={{ margin: 0, width: "min(300px, 78vw)" }}>
      <div style={{ aspectRatio: "9 / 16", background: NAVY, borderRadius: 27, padding: 7, boxShadow: "0 24px 56px rgba(15,23,42,.34)", border: "1px solid rgba(255,255,255,.16)" }}>
        {url ? (
          <video ref={video} src={url} poster={reel.poster} controls playsInline aria-label={reel.title} style={{ ...frame, background: "#000" }} />
        ) : (
          <button type="button" onClick={play} aria-label={`Play video: ${reel.title} (${reel.seconds} seconds)`} style={{ position: "relative", width: "100%", height: "100%", padding: 0, border: 0, borderRadius: 20, overflow: "hidden", cursor: "pointer", background: NAVY, display: "block", font: "inherit" }}>
            <picture>
              <source srcSet={reel.poster.replace(/\.jpg$/, ".webp")} type="image/webp" />
              <img src={reel.poster} width={720} height={1280} alt={reel.alt} {...(priority ? HIGH_PRIORITY : { loading: "lazy" as const })} style={frame} />
            </picture>
            <span aria-hidden="true" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "linear-gradient(180deg, rgba(15,23,42,0) 55%, rgba(15,23,42,.5))" }}>
              <span style={{ display: "grid", placeItems: "center", minWidth: 74, height: 74, padding: state.kind === "loading" ? "0 20px" : 0, borderRadius: 999, background: "#fff", color: NAVY, fontSize: 15, fontWeight: 600, boxShadow: "0 12px 30px rgba(15,23,42,.4)" }}>
                {state.kind === "loading" ? (
                  `Loading${state.percent === null ? "…" : ` ${state.percent}%`}`
                ) : (
                  <svg width="26" height="26" viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l11-6.5a1 1 0 0 0 0-1.8l-11-6.5A1 1 0 0 0 8 5.5z" fill="currentColor" /></svg>
                )}
              </span>
            </span>
            <span aria-hidden="true" style={{ position: "absolute", left: 12, bottom: 12, padding: "4px 10px", borderRadius: 999, background: "rgba(15,23,42,.82)", color: "#fff", fontSize: 13, fontVariantNumeric: "tabular-nums" }}>{length}</span>
          </button>
        )}
      </div>
      <figcaption style={{ marginTop: 12, fontSize: 14.5, lineHeight: 1.4, color: light ? "rgba(255,255,255,.7)" : "#5f6d85" }}>
        {reel.title}
        {state.kind === "failed" && (
          <span role="alert" style={{ display: "block", marginTop: 6, color: light ? "#fca5a5" : "#b42318" }}>
            The video could not be loaded. <a href={INSTAGRAM} target="_blank" rel="noopener" style={{ color: "inherit", textDecoration: "underline" }}>Watch it on our Instagram</a>.
          </span>
        )}
      </figcaption>
    </figure>
  );
}
