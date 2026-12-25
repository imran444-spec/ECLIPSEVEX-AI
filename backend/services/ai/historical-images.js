"use strict";

const API_URL = "https://commons.wikimedia.org/w/api.php";

function cleanText(value, maxLength = 500) {
  return String(value || "")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .trim()
    .slice(0, maxLength);
}

function scoreRelevance(title, query) {
  const t = String(title || "").toLowerCase();
  const q = String(query || "").toLowerCase();

  // Exclude documents and book scans from image results.
  if (/\.(pdf|djvu|epub|docx?|pptx?)$/i.test(t)) return -100;
  if (/\b(book cover|textbook|text-book|handbook|travel guide|guide book)\b/i.test(t)) {
    return -100;
  }

  // Prevent common landmark-search false positives.
  if (/\btaj mahal\b/i.test(q) &&
      /\b(hotel|mumbai|cruise ship|agra fort|red fort of agra)\b/i.test(t)) {
    return -100;
  }

  const tokens = q
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter(word => word.length >= 3);

  let score = 0;

  for (const token of tokens) {
    if (t.includes(token)) score += 2;
  }

  if (/\btaj mahal\b/i.test(q) && /\btaj mahal\b/i.test(t)) {
    score += 12;
  }

  if (/\b(architecture|architectural|marble|mausoleum|dome|minaret)\b/i.test(t)) {
    score += 2;
  }

  if (/\b(construction|1632|1653|historical|history)\b/i.test(q) &&
      /\b(old|vintage|painting|engraving|drawing|illustration|historical)\b/i.test(t)) {
    score += 3;
  }

  // Prefer images of the whole landmark over decorative close-ups.
  if (/\btaj mahal\b/i.test(q)) {
    if (/\btaj mahal\b/i.test(t)) score += 15;
    if (/\b(monument|exterior|panorama|panoramic|front view|main building|complex)\b/i.test(t)) score += 8;
    if (/\b(inlay|close.?up|detail|flowers in marble|calligraphy|inscription|carving|pietra dura)\b/i.test(t)) score -= 8;
  }

  return score;
}

async function searchHistoricalImages(query, limit = 6) {
  const text = String(query || "").trim();

  if (!text) {
    throw new Error("An image-search query is required.");
  }

  const safeLimit = Math.min(Math.max(Number(limit) || 6, 1), 10);

  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: text,
    gsrnamespace: "6",
    gsrwhat: "text",
    gsrlimit: String(Math.min(safeLimit * 4, 40)),
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "900",
    format: "json",
    origin: "*"
  });

  const response = await fetch(`${API_URL}?${params}`, {
    headers: {
      "User-Agent": "ECLIPSEVEX-AI/1.0 (historical image search)"
    },
    signal: AbortSignal.timeout(20000)
  });

  if (!response.ok) {
    throw new Error(`Wikimedia Commons returned HTTP ${response.status}.`);
  }

  const payload = await response.json();
  const pages = Object.values(payload?.query?.pages || {});

  const images = pages
    .map(page => {
      const info = page?.imageinfo?.[0];
      if (!info?.thumburl || !info?.descriptionurl) return null;

      const metadata = info.extmetadata || {};
      const title = cleanText(
        page.title
          ?.replace(/^File:/, "")
          .replace(/\.(jpe?g|png|svg|gif|webp|tiff?)$/i, "")
          .replace(/_/g, " ")
      );
      const relevance = scoreRelevance(title, text);

      if (relevance < 1) return null;

      return {
        title,
        thumbnailUrl: info.thumburl,
        sourceUrl: info.descriptionurl,
        originalUrl: info.url || "",
        artist: cleanText(metadata.Artist?.value || "", 300),
        license: cleanText(metadata.LicenseShortName?.value || "", 100),
        attribution: cleanText(metadata.Attribution?.value || "", 500),
        credit: cleanText(metadata.Credit?.value || "", 300),
        relevance
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, safeLimit)
    .map(({ relevance, ...image }) => image);

  return {
    query: text,
    source: "Wikimedia Commons",
    images
  };
}

module.exports = { searchHistoricalImages };
