import { sendNtfy } from "./ntfy";

type VisitEvent = {
  path?: string;
  referrer?: string;
  at: number;
};

type BatchState = {
  events: VisitEvent[];
  timer: ReturnType<typeof setTimeout> | null;
  flushing: boolean;
};

const FLUSH_MS = 45_000;
const MAX_BATCH = 40;

const globalForBatch = globalThis as unknown as {
  __dannaVisitBatch?: BatchState;
};

function state(): BatchState {
  if (!globalForBatch.__dannaVisitBatch) {
    globalForBatch.__dannaVisitBatch = {
      events: [],
      timer: null,
      flushing: false,
    };
  }
  return globalForBatch.__dannaVisitBatch;
}

function summarize(events: VisitEvent[]): string {
  const paths = new Map<string, number>();
  for (const e of events) {
    const p = e.path || "/";
    paths.set(p, (paths.get(p) || 0) + 1);
  }
  const top = [...paths.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([p, n]) => `${p} ×${n}`)
    .join("\n");
  return `${events.length} visite(s) récente(s)\n${top}`;
}

async function flush(): Promise<void> {
  const s = state();
  if (s.flushing) return;
  s.flushing = true;
  if (s.timer) {
    clearTimeout(s.timer);
    s.timer = null;
  }
  const events = s.events.splice(0, s.events.length);
  s.flushing = false;
  if (events.length === 0) return;

  await sendNtfy({
    title: "DannaPatiss — visites",
    message: summarize(events),
    priority: 2,
    tags: ["eyes", "danna"],
  });
}

/** Ajoute une visite au lot ; flush après ~45s ou MAX_BATCH. */
export function enqueueVisit(event: Omit<VisitEvent, "at">): {
  queued: number;
  flushedNow: boolean;
} {
  const s = state();
  s.events.push({ ...event, at: Date.now() });
  let flushedNow = false;

  if (s.events.length >= MAX_BATCH) {
    void flush();
    flushedNow = true;
  } else if (!s.timer) {
    s.timer = setTimeout(() => {
      void flush();
    }, FLUSH_MS);
  }

  return { queued: s.events.length, flushedNow };
}

/** Flush immédiat (tests / arrêt). */
export async function flushVisitsNow(): Promise<void> {
  await flush();
}
