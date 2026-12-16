export type VideoSource =
  | { type: "youtube"; embedUrl: string; thumbnail: string }
  | { type: "vimeo"; embedUrl: string }
  | { type: "file"; src: string };

/** Turn a YouTube/Vimeo page URL or an MP4 URL into an embeddable source. */
export function parseVideoUrl(url: string): VideoSource | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\./, "");
  let ytId: string | null = null;
  if (host === "youtu.be") ytId = u.pathname.slice(1);
  else if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
    ytId = u.searchParams.get("v") ?? u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{6,})/)?.[1] ?? null;
  }
  if (ytId && /^[\w-]{6,}$/.test(ytId)) {
    return {
      type: "youtube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`,
      thumbnail: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
    };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = u.pathname.match(/(\d{5,})/)?.[1];
    if (id) return { type: "vimeo", embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1` };
  }
  if (/\.(mp4|webm)$/i.test(u.pathname)) return { type: "file", src: url };
  return null;
}
