/** Topic ntfy par défaut (surchargeable via NTFY_TOPIC). Documenté pour Quentin. */
export const DEFAULT_NTFY_TOPIC = "dannapatiss-alerts-42bb6c17cdba8190";

export const ALLOWED_ORIGINS = [
  "https://dannapatiss.fr",
  "https://www.dannapatiss.fr",
  "https://danna-patiss-even.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
] as const;

export function getNtfyTopic(): string {
  return (process.env.NTFY_TOPIC || DEFAULT_NTFY_TOPIC).trim();
}

export function getNtfyServer(): string {
  const raw = (process.env.NTFY_SERVER || "https://ntfy.sh").trim();
  return raw.replace(/\/$/, "");
}

export function getNotifySecret(): string | null {
  const s = process.env.NOTIFY_SECRET?.trim();
  return s ? s : null;
}
