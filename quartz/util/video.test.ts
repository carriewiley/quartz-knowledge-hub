import { describe, it } from "node:test"
import assert from "node:assert/strict"

import {
  detectVideoPlatform,
  extractYouTubeId,
  getYouTubeThumbnail,
  resolveVideoThumbnail,
} from "./video"

const VIDEO_ID = "iUdr4TKO65E"
const SECOND_VIDEO_ID = "Bzh9sBe2gGk"

const YOUTUBE_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}`

const TIKTOK_URL = "https://www.tiktok.com/@speakspanishfaster/video/7720435573533527310"

const THUMBNAIL_URL = `https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`

// --------------------------------------------------
// Platform detection
// --------------------------------------------------

describe("detectVideoPlatform", () => {
  it("detects standard YouTube URLs", () => {
    assert.equal(detectVideoPlatform(YOUTUBE_URL), "YouTube")
  })

  it("detects shortened YouTube URLs", () => {
    assert.equal(detectVideoPlatform(`https://youtu.be/${VIDEO_ID}`), "YouTube")
  })

  it("detects YouTube Shorts", () => {
    assert.equal(detectVideoPlatform(`https://www.youtube.com/shorts/${VIDEO_ID}`), "YouTube")
  })

  it("detects TikTok", () => {
    assert.equal(detectVideoPlatform(TIKTOK_URL), "TikTok")
  })

  it("detects Vimeo", () => {
    assert.equal(detectVideoPlatform("https://vimeo.com/123456789"), "Vimeo")
  })

  it("detects Instagram", () => {
    assert.equal(detectVideoPlatform("https://www.instagram.com/reel/example/"), "Instagram")
  })

  it("handles unknown platforms", () => {
    assert.equal(detectVideoPlatform("https://example.com/video"), "Other")
  })

  it("handles invalid URLs", () => {
    assert.equal(detectVideoPlatform("not-a-url"), "Other")
  })

  it("handles missing URLs", () => {
    assert.equal(detectVideoPlatform(), "Other")
  })

  it("rejects misleading domain names", () => {
    assert.equal(detectVideoPlatform("https://fake-youtube.com/watch?v=123"), "Other")
  })
})

// --------------------------------------------------
// YouTube video ID extraction
// --------------------------------------------------

describe("extractYouTubeId", () => {
  it("extracts IDs from standard URLs", () => {
    assert.equal(extractYouTubeId(YOUTUBE_URL), VIDEO_ID)
  })

  it("extracts IDs from shortened URLs", () => {
    assert.equal(extractYouTubeId(`https://youtu.be/${SECOND_VIDEO_ID}`), SECOND_VIDEO_ID)
  })

  it("handles additional query parameters", () => {
    assert.equal(extractYouTubeId(`https://youtu.be/${VIDEO_ID}?si=example&t=30`), VIDEO_ID)
  })

  it("extracts IDs from Shorts URLs", () => {
    assert.equal(extractYouTubeId(`https://www.youtube.com/shorts/${VIDEO_ID}`), VIDEO_ID)
  })

  it("extracts IDs from embed URLs", () => {
    assert.equal(extractYouTubeId(`https://www.youtube.com/embed/${VIDEO_ID}`), VIDEO_ID)
  })

  it("extracts IDs from live video URLs", () => {
    assert.equal(extractYouTubeId(`https://www.youtube.com/live/${VIDEO_ID}`), VIDEO_ID)
  })

  it("supports privacy-enhanced embed URLs", () => {
    assert.equal(extractYouTubeId(`https://www.youtube-nocookie.com/embed/${VIDEO_ID}`), VIDEO_ID)
  })

  it("rejects invalid video IDs", () => {
    assert.equal(extractYouTubeId("https://youtu.be/invalid"), null)
  })

  it("rejects YouTube URLs without a video ID", () => {
    assert.equal(extractYouTubeId("https://www.youtube.com/watch"), null)
  })

  it("rejects non-YouTube URLs", () => {
    assert.equal(extractYouTubeId(TIKTOK_URL), null)
  })

  it("handles missing URLs", () => {
    assert.equal(extractYouTubeId(), null)
  })
})

// --------------------------------------------------
// Automatic thumbnail generation
// --------------------------------------------------

describe("getYouTubeThumbnail", () => {
  it("generates the expected thumbnail URL", () => {
    assert.equal(getYouTubeThumbnail(YOUTUBE_URL), THUMBNAIL_URL)
  })

  it("supports shortened YouTube URLs", () => {
    assert.equal(
      getYouTubeThumbnail(`https://youtu.be/${SECOND_VIDEO_ID}`),
      `https://i.ytimg.com/vi/${SECOND_VIDEO_ID}/hqdefault.jpg`,
    )
  })

  it("returns null for unsupported platforms", () => {
    assert.equal(getYouTubeThumbnail(TIKTOK_URL), null)
  })

  it("returns null for invalid URLs", () => {
    assert.equal(getYouTubeThumbnail("invalid"), null)
  })
})

// --------------------------------------------------
// Thumbnail resolution hierarchy
// --------------------------------------------------

describe("resolveVideoThumbnail", () => {
  it("prioritizes custom thumbnails", () => {
    assert.equal(
      resolveVideoThumbnail(YOUTUBE_URL, "/images/custom-thumbnail.jpg"),
      "/images/custom-thumbnail.jpg",
    )
  })

  it("generates automatic YouTube thumbnails", () => {
    assert.equal(resolveVideoThumbnail(YOUTUBE_URL), THUMBNAIL_URL)
  })

  it("ignores empty custom thumbnails", () => {
    assert.equal(resolveVideoThumbnail(YOUTUBE_URL, ""), THUMBNAIL_URL)
  })

  it("ignores whitespace-only custom thumbnails", () => {
    assert.equal(resolveVideoThumbnail(YOUTUBE_URL, "   "), THUMBNAIL_URL)
  })

  it("trims custom thumbnail paths", () => {
    assert.equal(resolveVideoThumbnail(TIKTOK_URL, "  /images/tiktok.jpg  "), "/images/tiktok.jpg")
  })

  it("supports custom TikTok thumbnails", () => {
    assert.equal(resolveVideoThumbnail(TIKTOK_URL, "/images/tiktok.jpg"), "/images/tiktok.jpg")
  })

  it("returns null when no thumbnail is available", () => {
    assert.equal(resolveVideoThumbnail(TIKTOK_URL), null)
  })

  it("handles missing metadata", () => {
    assert.equal(resolveVideoThumbnail(), null)
  })
})
