import { getNtfyServer, getNtfyTopic } from "@/lib/config";

export const runtime = "nodejs";

export function GET() {
  return Response.json({
    ok: true,
    service: "danna-phone-alerts",
    ntfyServer: getNtfyServer(),
    // On n’expose que le préfixe du topic, jamais le suffixe complet via health public
    topicConfigured: Boolean(getNtfyTopic()),
  });
}
