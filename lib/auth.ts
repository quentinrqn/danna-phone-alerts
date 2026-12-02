import { getNotifySecret } from "./config";

/**
 * Exige NOTIFY_SECRET (Bearer ou X-Notify-Secret).
 * Sans secret configuré, tous les POST sont refusés.
 */
export function checkNotifyAuth(request: Request): boolean {
  const secret = getNotifySecret();
  if (!secret) return false;

  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ") && header.slice(7) === secret) {
    return true;
  }
  const x = request.headers.get("x-notify-secret");
  return x === secret;
}
