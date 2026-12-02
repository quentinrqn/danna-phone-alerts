/**
 * Envoi e-mail optionnel via Resend.
 * Sans RESEND_API_KEY + ORDER_NOTIFY_EMAIL → no-op (ntfy seul).
 */
export async function sendOrderEmail(summary: {
  subject: string;
  text: string;
}): Promise<{ sent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.ORDER_NOTIFY_EMAIL?.trim();
  const from =
    process.env.ORDER_NOTIFY_FROM?.trim() || "DannaPatiss <onboarding@resend.dev>";

  if (!apiKey || !to) {
    return { sent: false };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: summary.subject,
        text: summary.text,
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { sent: false, error: `resend ${res.status}: ${text.slice(0, 200)}` };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : "email network error",
    };
  }
}
