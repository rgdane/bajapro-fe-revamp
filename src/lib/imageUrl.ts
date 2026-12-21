export function resolveImageUrl(value?: string | null): string {
  const url = (value ?? "").trim();
  if (!url) return "";
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:") || url.startsWith("/")) {
    return url;
  }
  return `/${url}`;
}

const BADGE_ORDER = [
  "warrior",
  "elite",
  "master",
  "grandmaster",
  "epic",
  "king",
  "divine",
];

const MAX_BADGE_LEVEL = 7;

// Gambar badge dari DB memakai nama file (`warrior.png`, dst), sedangkan aset
// yang tersedia di public/assets/gamification bernama `lv 1.png`..`lv 7.png`.
export function resolveBadgeImage(
  value?: string | null,
  badgeName?: string | null,
): string {
  const raw = (value ?? "").trim();
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith("data:")) return raw;

  const needle = `${raw} ${badgeName ?? ""}`
    .toLowerCase()
    .replace(/\s+/g, "");
  const index = BADGE_ORDER.findIndex((name) => needle.includes(name));
  if (index >= 0) {
    const level = Math.min(index + 1, MAX_BADGE_LEVEL);
    return `/assets/gamification/lv ${level}.png`;
  }

  return resolveImageUrl(raw);
}

export default resolveImageUrl;
