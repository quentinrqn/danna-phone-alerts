import { checkNotifyAuth } from "@/lib/auth";
import { corsHeaders, isOriginAllowed, optionsResponse } from "@/lib/cors";
import { enqueueVisit } from "@/lib/visit-batch";

export const runtime = "nodejs";

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}

export async function POST(request: Request) {
  const headers = corsHeaders(request);

  if (!isOriginAllowed(request)) {
    return Response.json(
      { ok: false, error: "origin_not_allowed" },
      { status: 403, headers },
    );
  }

  if (!checkNotifyAuth(request)) {
    return Response.json(
      { ok: false, error: "unauthorized" },
      { status: 401, headers },
    );
  }

  let body: { path?: string; referrer?: string; url?: string } = {};
  try {
    const text = await request.text();
    if (text) body = JSON.parse(text) as typeof body;
  } catch {
    // corps vide ou non-JSON : on accepte quand même un ping
  }

  const path =
    (typeof body.path === "string" && body.path) ||
    (typeof body.url === "string" && body.url) ||
    "/";

  const result = enqueueVisit({
    path: path.slice(0, 200),
    referrer:
      typeof body.referrer === "string" ? body.referrer.slice(0, 300) : undefined,
  });

  return Response.json(
    {
      ok: true,
      queued: result.queued,
      flushedNow: result.flushedNow,
      note: "Les visites sont regroupées (~45s) avant l’envoi ntfy.",
    },
    { status: 202, headers },
  );
}
