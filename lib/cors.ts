import { ALLOWED_ORIGINS } from "./config";

export function corsHeaders(request: Request): HeadersInit {
  const origin = request.headers.get("origin");
  const allow =
    origin && (ALLOWED_ORIGINS as readonly string[]).includes(origin)
      ? origin
      : ALLOWED_ORIGINS[0];

  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, X-Notify-Secret",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export function isOriginAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  // Appels serveur (Vercel / curl) sans Origin : OK
  if (!origin) return true;
  return (ALLOWED_ORIGINS as readonly string[]).includes(origin);
}

export function optionsResponse(request: Request): Response {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}
