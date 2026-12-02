export const ALLOWED_ORIGINS = [
  "https://dannapatiss.fr",
  "https://www.dannapatiss.fr",
  "https://danna-patiss-even.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
] as const;

/** Topic ntfy — uniquement via secret/env `NTFY_TOPIC` (aucun défaut en clair). */
export function getNtfyTopic(): string | null {
  const t = process.env.NTFY_TOPIC?.trim();
  return t ? t : null;
}

export function getNtfyServer(): string {
  const raw = (process.env.NTFY_SERVER || "https://ntfy.sh").trim();
  return raw.replace(/\/$/, "");
}

/** Secret partagé obligatoire pour POST /api/visit et /api/order. */
export function getNotifySecret(): string | null {
  const s = process.env.NOTIFY_SECRET?.trim();
  return s ? s : null;
}
