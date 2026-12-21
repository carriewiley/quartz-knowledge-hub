/**
 * Video utilities for metadata-driven learning collections.
 */

export type VideoPlatform = "YouTube" | "TikTok" | "Vimeo" | "Instagram" | "Other"

/**
 * Detect the video platform from its URL.
 */
export function detectVideoPlatform(videoUrl?: string | null): VideoPlatform {
  if (!videoUrl) return "Other"

  try {
    const url = new URL(videoUrl)
    const host = url.hostname.toLowerCase()

    const matches = (domain: string) => host === domain || host.endsWith(`.${domain}`)

    if (matches("youtube.com") || matches("youtu.be") || matches("youtube-nocookie.com")) {
      return "YouTube"
    }

    if (matches("tiktok.com")) return "TikTok"
    if (matches("vimeo.com")) return "Vimeo"
    if (matches("instagram.com")) return "Instagram"

    return "Other"
  } catch {
    return "Other"
  }
}

/**
 * Extract an 11-character YouTube video ID.
 *
 * Supports standard, shortened, Shorts,
 * embedded and live video URLs.
 */
export function extractYouTubeId(videoUrl?: string | null): string | null {
  if (!videoUrl) return null

  try {
    const url = new URL(videoUrl)

    if (detectVideoPlatform(videoUrl) !== "YouTube") {
      return null
    }

    const host = url.hostname.toLowerCase()
    const segments = url.pathname.split("/").filter(Boolean)

    let id: string | null = null

    if (host === "youtu.be" || host.endsWith(".youtu.be")) {
      id = segments[0] ?? null
    } else if (segments[0] === "watch") {
      id = url.searchParams.get("v")
    } else if (["shorts", "embed", "live", "v"].includes(segments[0])) {
      id = segments[1] ?? null
    }

    return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}

/**
 * Generate a YouTube thumbnail URL.
 */
export function getYouTubeThumbnail(videoUrl?: string | null): string | null {
  const id = extractYouTubeId(videoUrl)

  if (!id) return null

  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

/**
 * Resolve a video thumbnail.
 *
 * Priority:
 * 1. Custom thumbnail
 * 2. Automatic YouTube thumbnail
 * 3. Null (render a placeholder)
 */
export function resolveVideoThumbnail(
  videoUrl?: string | null,
  customThumbnail?: string | null,
): string | null {
  const thumbnail = customThumbnail?.trim()

  if (thumbnail) return thumbnail

  return getYouTubeThumbnail(videoUrl)
}
