import { checkNotifyAuth } from "@/lib/auth";
import { corsHeaders, isOriginAllowed, optionsResponse } from "@/lib/cors";
import { sendOrderEmail } from "@/lib/email";
import { sendNtfy } from "@/lib/ntfy";

export const runtime = "nodejs";

type OrderBody = {
  orderId?: string;
  customerName?: string;
  customerEmail?: string;
  total?: string | number;
  currency?: string;
  items?: Array<{ name?: string; qty?: number; price?: string | number }>;
  note?: string;
  raw?: unknown;
};

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}

function formatOrder(body: OrderBody): { title: string; message: string } {
  const id = body.orderId ? `#${body.orderId}` : "nouvelle";
  const total =
    body.total !== undefined && body.total !== null
      ? `${body.total}${body.currency ? ` ${body.currency}` : " €"}`
      : "montant inconnu";
  const who =
    [body.customerName, body.customerEmail].filter(Boolean).join(" · ") ||
    "client inconnu";

  const lines: string[] = [
    `Commande ${id}`,
    `Client : ${who}`,
    `Total : ${total}`,
  ];

  if (Array.isArray(body.items) && body.items.length > 0) {
    lines.push("Articles :");
    for (const item of body.items.slice(0, 20)) {
      const qty = item.qty ?? 1;
      const name = item.name || "article";
      const price = item.price !== undefined ? ` (${item.price})` : "";
      lines.push(`- ${qty}× ${name}${price}`);
    }
  }

  if (body.note) lines.push(`Note : ${String(body.note).slice(0, 400)}`);

  return {
    title: `DannaPatiss — commande ${id}`,
    message: lines.join("\n"),
  };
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

  let body: OrderBody = {};
  try {
    const text = await request.text();
    if (text) body = JSON.parse(text) as OrderBody;
  } catch {
    return Response.json(
      { ok: false, error: "invalid_json" },
      { status: 400, headers },
    );
  }

  const { title, message } = formatOrder(body);

  const ntfy = await sendNtfy({
    title,
    message,
    priority: 5,
    tags: ["cupcake", "rotating_light", "danna"],
  });

  const email = await sendOrderEmail({
    subject: title,
    text: message,
  });

  return Response.json(
    {
      ok: ntfy.ok,
      ntfy,
      email: {
        attempted: Boolean(
          process.env.RESEND_API_KEY?.trim() &&
            process.env.ORDER_NOTIFY_EMAIL?.trim(),
        ),
        ...email,
      },
    },
    { status: ntfy.ok ? 200 : 502, headers },
  );
}
