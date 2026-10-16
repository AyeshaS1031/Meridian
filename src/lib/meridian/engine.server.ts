import type { Choice, Intake, Proposal } from "./types";
import {
  addDays,
  CRON_PRESETS,
  daysBetween,
  isIsoDate,
  normalizeCron,
  prettyDate,
  shiftDays,
  spreadDates,
} from "./schedule";

type ChatBody = {
  choices?: { message?: { content?: unknown } }[];
};

const stamps = new Map<string, number[]>();

function allowAiCall(userId: string): boolean {
  const now = Date.now();
  const kept = (stamps.get(userId) ?? []).filter((t) => now - t < 3_600_000);
  if (kept.length >= 8) {
    stamps.set(userId, kept);
    return false;
  }
  kept.push(now);
  stamps.set(userId, kept);
  return true;
}

function clip(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function extractText(body: ChatBody): string {
  const content = body.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          const text = (part as { text?: unknown }).text;
          return typeof text === "string" ? text : "";
        }
        return "";
      })
      .join("");
  }
  return "";
}

function parseObject(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(trimmed.slice(start, end + 1)) as unknown;
    throw new Error("Grok's reply was not a plan. Try again.");
  }
}

async function complete(system: string, user: string, maxTokens: number, jsonMode: boolean): Promise<string> {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) throw new Error("NO_KEY");
  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(28_000),
    body: JSON.stringify({
      model: "grok-4.5",
      temperature: 0.3,
      max_tokens: maxTokens,
      ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) {
    if (jsonMode && res.status === 400) return complete(system, user, maxTokens, false);
    throw new Error(`Grok couldn't answer (${res.status}). Try again in a moment.`);
  }
  const body = (await res.json()) as ChatBody;
  const text = extractText(body).trim();
  if (!text) throw new Error("Grok returned an empty reply. Try again.");
  return text;
}

function clampFuture(value: unknown, fallback: string, today: string): string {
  if (typeof value === "string" && isIsoDate(value.slice(0, 10)) && value.slice(0, 10) >= today) {
    return value.slice(0, 10);
  }
  return fallback;
}

export function parseProposal(raw: unknown, today: string, months: number): Proposal {
  if (!raw || typeof raw !== "object") throw new Error("The plan came back empty.");
  const record = raw as Record<string, unknown>;
  const incoming = Array.isArray(record.milestones) ? record.milestones.slice(0, 6) : [];
  const horizon = addDays(today, Math.max(30, months * 30));
  const milestones = incoming
    .map((item, index) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      const fallback = addDays(today, Math.round(((index + 1) * daysBetween(today, horizon)) / Math.max(incoming.length, 1)));
      const targetDate = clampFuture(row.targetDate, fallback > horizon ? horizon : fallback, today);
      const tasksIn = Array.isArray(row.tasks) ? row.tasks.slice(0, 5) : [];
      const tasks = tasksIn
        .map((task, taskIndex) => {
          const t = task && typeof task === "object" ? (task as Record<string, unknown>) : {};
          const name = clip(t.name, 140);
          if (!name) return null;
          const dueFallback = addDays(today, Math.max(1, Math.round(((taskIndex + 1) * Math.max(1, daysBetween(today, targetDate))) / Math.max(tasksIn.length, 1))));
          return { name, dueDate: clampFuture(t.dueDate, dueFallback > targetDate ? targetDate : dueFallback, today) };
        })
        .filter((task): task is { name: string; dueDate: string } => task !== null);
      const name = clip(row.name, 140);
      if (!name) return null;
      return { name, detail: clip(row.detail, 400), targetDate, tasks };
    })
    .filter((m): m is Proposal["milestones"][number] => m !== null);
  if (milestones.length < 2) throw new Error("The plan didn't include enough milestones. Try again.");
  const habitsIn = Array.isArray(record.habits) ? record.habits.slice(0, 3) : [];
  const habits = habitsIn
    .map((item) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      const name = clip(row.name, 120);
      if (!name) return null;
      return { name, note: clip(row.note, 240), frequencyCron: normalizeCron(row.frequencyCron) };
    })
    .filter((h): h is Proposal["habits"][number] => h !== null);
  return { summary: clip(record.summary, 500), milestones, habits };
}

export async function draftRoadmap(userId: string, today: string, intake: Intake): Promise<Proposal> {
  if (!process.env.XAI_API_KEY) {
    throw new Error("Grok isn't available here yet. You can still write the milestones yourself.");
  }
  if (!allowAiCall(userId)) {
    throw new Error("You've drafted several plans this hour. Write the next one by hand, or try again later.");
  }
  const end = addDays(today, intake.months * 30);
  const system = [
    "You are Meridian, a calm planning partner for one person's long goal.",
    "Return only JSON. No markdown.",
    "Name concrete artifacts a person can finish, not motivational slogans.",
    "Do not invent unrelated lifestyle habits. Habits only if the goal needs a practice rhythm.",
    "Dates are YYYY-MM-DD, on or after today, in order, and the last milestone lands on or before the horizon.",
    'Schema: {"summary": string, "milestones": [{"name": string, "detail": string, "targetDate": string, "tasks": [{"name": string, "dueDate": string}]}], "habits": [{"name": string, "note": string, "frequencyCron": string}]}',
    'frequencyCron must be one of: "0 8 * * *", "0 8 * * 1-5", "0 8 * * 1,3,5", "0 8 * * 0,6".',
    "3 to 5 milestones. 2 to 4 tasks each. 0 to 3 habits.",
  ].join(" ");
  const user = [
    `Today: ${today}. Horizon end: ${end}.`,
    `Goal: ${intake.title}`,
    `Why it matters: ${intake.intent || "not stated"}`,
    `Kind: ${intake.kind}`,
    `Current level: ${intake.level}`,
    `Hours per week: ${intake.hoursPerWeek}`,
    `Constraints: ${intake.constraints || "none stated"}`,
    `Done looks like: ${intake.doneLooksLike || "not stated"}`,
  ].join("\n");
  const text = await complete(system, user, 1600, true);
  return parseProposal(parseObject(text), today, intake.months);
}

export type RewriteInput = {
  choice: Exclude<Choice, "restart">;
  today: string;
  name: string;
  targetDate: string | null;
  frequencyCron: string | null;
  tasks: { id: string; name: string; done: boolean; dueDate: string | null }[];
};

export type RewritePatch = {
  message: string;
  source: "grok" | "local";
  targetDate: string | null;
  tasks: { id: string; dueDate: string }[];
  pausedUntil: string | null;
  frequencyCron: string | null;
};

export function localRewrite(input: RewriteInput): RewritePatch {
  if (input.choice === "ease") {
    const pausedUntil = addDays(input.today, 6);
    const daily = !input.frequencyCron || cronIsDaily(input.frequencyCron);
    const frequencyCron = daily ? CRON_PRESETS.weekdays : null;
    const extra = frequencyCron ? " I also narrowed it to weekdays." : "";
    return {
      message: `I rested “${input.name}” through ${prettyDate(pausedUntil, input.today)}. It will not count as missed while you take the week.${extra}`,
      source: "local",
      targetDate: null,
      tasks: [],
      pausedUntil,
      frequencyCron,
    };
  }
  const open = input.tasks.filter((task) => !task.done);
  if (input.choice === "spread") {
    const dates = spreadDates(input.today, open.length, 14);
    const targetDate = addDays(input.today, 14);
    return {
      message: `I spread the remaining work on “${input.name}” across the next two weeks. The finish line is now ${prettyDate(targetDate, input.today)}.`,
      source: "local",
      targetDate,
      tasks: open.map((task, index) => ({ id: task.id, dueDate: dates[index] ?? targetDate })),
      pausedUntil: null,
      frequencyCron: null,
    };
  }
  const base = input.targetDate ?? input.today;
  const days = shiftDays(input.targetDate, input.today);
  const targetDate = addDays(base, days);
  return {
    message: `I moved “${input.name}” out by ${days} days, to ${prettyDate(targetDate, input.today)}, and slid the open tasks with it.`,
    source: "local",
    targetDate,
    tasks: open
      .filter((task) => task.dueDate)
      .map((task) => ({ id: task.id, dueDate: addDays(task.dueDate as string, days) })),
    pausedUntil: null,
    frequencyCron: null,
  };
}

function cronIsDaily(cron: string): boolean {
  return normalizeCron(cron) === CRON_PRESETS.daily;
}

function parseRewrite(raw: unknown, input: RewriteInput, fallback: RewritePatch): RewritePatch {
  if (!raw || typeof raw !== "object") return fallback;
  const row = raw as Record<string, unknown>;
  const message = clip(row.message, 400) || fallback.message;
  const allowed = new Set(input.tasks.map((task) => task.id));
  const tasks = Array.isArray(row.tasks)
    ? row.tasks
        .map((item) => {
          const task = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
          const id = typeof task.id === "string" ? task.id : "";
          const due = typeof task.dueDate === "string" ? task.dueDate.slice(0, 10) : "";
          if (!allowed.has(id) || !isIsoDate(due) || due < input.today) return null;
          return { id, dueDate: due };
        })
        .filter((task): task is { id: string; dueDate: string } => task !== null)
    : [];
  const target =
    typeof row.targetDate === "string" && isIsoDate(row.targetDate.slice(0, 10)) && row.targetDate.slice(0, 10) >= input.today
      ? row.targetDate.slice(0, 10)
      : fallback.targetDate;
  const paused =
    typeof row.pausedUntil === "string" && isIsoDate(row.pausedUntil.slice(0, 10)) && row.pausedUntil.slice(0, 10) >= input.today
      ? row.pausedUntil.slice(0, 10)
      : null;
  const known = new Set<string>(Object.values(CRON_PRESETS));
  const frequency =
    typeof row.frequencyCron === "string" && known.has(row.frequencyCron.trim())
      ? row.frequencyCron.trim()
      : null;
  if (input.choice === "ease") {
    return {
      message,
      source: "grok",
      targetDate: null,
      tasks: [],
      pausedUntil: paused ?? fallback.pausedUntil,
      frequencyCron: frequency,
    };
  }
  return {
    message,
    source: "grok",
    targetDate: target,
    tasks: tasks.length > 0 ? tasks : fallback.tasks,
    pausedUntil: null,
    frequencyCron: null,
  };
}

export async function rewriteSchedule(userId: string, input: RewriteInput): Promise<RewritePatch> {
  const fallback = localRewrite(input);
  if (!process.env.XAI_API_KEY || !allowAiCall(userId)) return fallback;
  const system = [
    "You reschedule one item for Meridian. You do not scold. Return only JSON.",
    'Schema: {"message": string, "targetDate": string | null, "tasks": [{"id": string, "dueDate": string}], "pausedUntil": string | null, "frequencyCron": string | null}',
    "message is one or two calm sentences naming what moved.",
    "Dates are YYYY-MM-DD on or after today. Only use task ids from the list.",
    input.choice === "ease"
      ? "The user wants a week of rest. Set pausedUntil about 6 days out. You may set frequencyCron to 0 8 * * 1-5 if it was daily. Leave targetDate null and tasks empty."
      : input.choice === "spread"
        ? "Spread unfinished tasks across the next 14 days. Set targetDate about 14 days out."
        : "Move the finish line later by at least a week, more if it is already late, and shift open task dates by the same gap.",
  ].join(" ");
  const user = JSON.stringify({
    today: input.today,
    choice: input.choice,
    name: input.name,
    targetDate: input.targetDate,
    frequencyCron: input.frequencyCron,
    tasks: input.tasks,
  });
  try {
    const text = await complete(system, user, 700, true);
    return parseRewrite(parseObject(text), input, fallback);
  } catch (error) {
    if (error instanceof Error && error.message === "NO_KEY") return fallback;
    return {
      ...fallback,
      message: `${fallback.message} Grok didn't answer, so this is a straight adjustment.`,
    };
  }
}
