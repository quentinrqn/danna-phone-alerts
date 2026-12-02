import { getNtfyServer, getNtfyTopic } from "./config";

export type NtfyPayload = {
  title: string;
  message: string;
  priority?: 1 | 2 | 3 | 4 | 5;
  tags?: string[];
};

/** Publie via l’API JSON ntfy (titres UTF-8 OK, contrairement aux headers HTTP). */
export async function sendNtfy(
  payload: NtfyPayload,
): Promise<{ ok: boolean; error?: string }> {
  const topic = getNtfyTopic();
  if (!topic) {
    return { ok: false, error: "NTFY_TOPIC is not configured" };
  }
  const server = getNtfyServer();
  const url = `${server}/`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        topic,
        title: payload.title,
        message: payload.message,
        priority: payload.priority ?? 3,
        tags: payload.tags ?? [],
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { ok: false, error: `ntfy ${res.status}: ${text.slice(0, 200)}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "ntfy network error",
    };
  }
}
