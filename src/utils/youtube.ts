/**
 * Safely extracts the 11-character YouTube video ID from various YouTube URL formats.
 * Supported formats:
 * - Clean ID: "33IDz7utJjs" or "Ca4Yx3tgWAs"
 * - Embed link: "https://www.youtube.com/embed/33IDz7utJjs?si=jo_sTg9JgNxyuU3l"
 * - Short Link: "https://youtu.be/Ca4Yx3tgWAs?si=6qhOZ3gGGgYSj8OC"
 * - Standard Watch Link: "https://www.youtube.com/watch?v=33IDz7utJjs"
 */
export function getYouTubeId(urlOrId: string): string {
  if (!urlOrId) return "";
  const trimmed = urlOrId.trim();

  // If it's already a clean 11-character ID, return it directly
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    // 1. Match embed URLs: /embed/ID
    const embedMatch = trimmed.match(/\/embed\/([a-zA-Z0-9_-]{11})/i);
    if (embedMatch && embedMatch[1]) return embedMatch[1];

    // 2. Match short URLs: youtu.be/ID
    const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/i);
    if (shortMatch && shortMatch[1]) return shortMatch[1];

    // 3. Match standard watch URLs: ?v=ID or &v=ID
    const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/i);
    if (watchMatch && watchMatch[1]) return watchMatch[1];

    // 4. Match search parameter or path segment containing exactly 11 valid characters as a fallback
    const parts = trimmed.split(/[/?&=]/);
    for (const part of parts) {
      if (/^[a-zA-Z0-9_-]{11}$/.test(part)) {
        return part;
      }
    }
  } catch (e) {
    console.error("Error parsing YouTube ID:", e);
  }

  return trimmed;
}
