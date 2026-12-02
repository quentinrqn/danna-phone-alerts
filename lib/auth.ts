import { getNotifySecret } from "./config";

/** Si NOTIFY_SECRET est défini, exige Bearer ou X-Notify-Secret. Sinon laisse passer. */
export function checkNotifyAuth(request: Request): boolean {
  const secret = getNotifySecret();
  if (!secret) return true;

  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ") && header.slice(7) === secret) {
    return true;
  }
  const x = request.headers.get("x-notify-secret");
  return x === secret;
}
