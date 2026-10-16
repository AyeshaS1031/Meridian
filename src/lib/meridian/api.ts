import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { isIsoDate } from "./schedule";
import type { Choice, DraftMilestone, GoalKind, Intake, Proposal, Status } from "./types";

function todayOf(input: { today?: unknown }): string {
  if (!isIsoDate(input?.today)) throw new Error("Need a calendar date.");
  return input.today;
}

function asChoice(value: unknown): Choice {
  if (value === "spread" || value === "shift" || value === "ease" || value === "restart") return value;
  throw new Error("Choose an option.");
}

function asStatusInput(value: unknown): Status {
  if (value === "todo" || value === "doing" || value === "done") return value;
  throw new Error("Unknown status.");
}

function asKind(value: unknown): GoalKind {
  if (value === "study" || value === "life") return value;
  return "career";
}

function asLevel(value: unknown): string {
  if (value === "new" || value === "some" || value === "practicing" || value === "working") return value;
  return "some";
}

export const openDesk = createServerFn({ method: "POST" })
  .validator((input: { today: string }) => ({ today: todayOf(input) }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { readBoard } = await import("./board.server");
    return readBoard(context.userId, data.today);
  });

export const saveManualPlan = createServerFn({ method: "POST" })
  .validator(
    (input: { today: string; title: string; intent: string; kind: GoalKind; milestones: DraftMilestone[] }) => ({
      today: todayOf(input),
      title: input.title ?? "",
      intent: input.intent ?? "",
      kind: asKind(input.kind),
      milestones: Array.isArray(input.milestones) ? input.milestones : [],
    }),
  )
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { saveManual } = await import("./board.server");
    return saveManual(context.userId, data.today, data);
  });

export const saveProposedPlan = createServerFn({ method: "POST" })
  .validator(
    (input: { today: string; title: string; intent: string; kind: GoalKind; proposal: Proposal }) => ({
      today: todayOf(input),
      title: input.title ?? "",
      intent: input.intent ?? "",
      kind: asKind(input.kind),
      proposal: input.proposal,
    }),
  )
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { saveProposal } = await import("./board.server");
    return saveProposal(context.userId, data.today, data);
  });

export const loadSampleDesk = createServerFn({ method: "POST" })
  .validator((input: { today: string }) => ({ today: todayOf(input) }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { loadStarter } = await import("./board.server");
    return loadStarter(context.userId, data.today);
  });

export const setMilestoneStatus = createServerFn({ method: "POST" })
  .validator((input: { today: string; milestoneId: string; status: Status }) => ({
    today: todayOf(input),
    milestoneId: input.milestoneId,
    status: asStatusInput(input.status),
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { setStatus } = await import("./board.server");
    return setStatus(context.userId, data.today, data.milestoneId, data.status);
  });

export const toggleTaskDone = createServerFn({ method: "POST" })
  .validator((input: { today: string; taskId: string }) => ({
    today: todayOf(input),
    taskId: input.taskId,
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { toggleTask } = await import("./board.server");
    return toggleTask(context.userId, data.today, data.taskId);
  });

export const addMilestoneTask = createServerFn({ method: "POST" })
  .validator((input: { today: string; milestoneId: string; name: string }) => ({
    today: todayOf(input),
    milestoneId: input.milestoneId,
    name: input.name ?? "",
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { addTask } = await import("./board.server");
    return addTask(context.userId, data.today, data.milestoneId, data.name);
  });

export const removeTask = createServerFn({ method: "POST" })
  .validator((input: { today: string; taskId: string }) => ({
    today: todayOf(input),
    taskId: input.taskId,
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { deleteTask } = await import("./board.server");
    return deleteTask(context.userId, data.today, data.taskId);
  });

export const removeMilestone = createServerFn({ method: "POST" })
  .validator((input: { today: string; milestoneId: string }) => ({
    today: todayOf(input),
    milestoneId: input.milestoneId,
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { deleteMilestone } = await import("./board.server");
    return deleteMilestone(context.userId, data.today, data.milestoneId);
  });

export const removeGoal = createServerFn({ method: "POST" })
  .validator((input: { today: string; goalId: string }) => ({
    today: todayOf(input),
    goalId: input.goalId,
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { deleteGoal } = await import("./board.server");
    return deleteGoal(context.userId, data.today, data.goalId);
  });

export const toggleHabitDay = createServerFn({ method: "POST" })
  .validator((input: { today: string; habitId: string }) => ({
    today: todayOf(input),
    habitId: input.habitId,
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { toggleHabit } = await import("./board.server");
    return toggleHabit(context.userId, data.today, data.habitId);
  });

export const addHabit = createServerFn({ method: "POST" })
  .validator((input: { today: string; name: string; note: string; frequencyCron: string }) => ({
    today: todayOf(input),
    name: input.name ?? "",
    note: input.note ?? "",
    frequencyCron: input.frequencyCron ?? "",
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { createHabit } = await import("./board.server");
    return createHabit(context.userId, data.today, data);
  });

export const removeHabit = createServerFn({ method: "POST" })
  .validator((input: { today: string; habitId: string }) => ({
    today: todayOf(input),
    habitId: input.habitId,
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { deleteHabit } = await import("./board.server");
    return deleteHabit(context.userId, data.today, data.habitId);
  });

export const resolveNote = createServerFn({ method: "POST" })
  .validator((input: { today: string; interventionId: string; choice: Choice }) => ({
    today: todayOf(input),
    interventionId: input.interventionId,
    choice: asChoice(input.choice),
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { resolveIntervention } = await import("./board.server");
    return resolveIntervention(context.userId, data.today, data.interventionId, data.choice);
  });

export const dismissNote = createServerFn({ method: "POST" })
  .validator((input: { today: string; interventionId: string }) => ({
    today: todayOf(input),
    interventionId: input.interventionId,
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { dismissIntervention } = await import("./board.server");
    return dismissIntervention(context.userId, data.today, data.interventionId);
  });

export const draftPlan = createServerFn({ method: "POST" })
  .validator((input: Intake & { today: string }) => {
    const hours = Number(input.hoursPerWeek);
    const months = Number(input.months);
    return {
      today: todayOf(input),
      intake: {
        title: input.title ?? "",
        intent: input.intent ?? "",
        kind: asKind(input.kind),
        level: asLevel(input.level),
        hoursPerWeek: [4, 8, 12, 20].includes(hours) ? hours : 8,
        months: months === 3 || months === 12 ? months : 6,
        constraints: (input.constraints ?? "").slice(0, 500),
        doneLooksLike: (input.doneLooksLike ?? "").slice(0, 500),
      } satisfies Intake,
    };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    if (data.intake.title.trim().length < 3) throw new Error("Give the goal a name.");
    const { draftRoadmap } = await import("./engine.server");
    const proposal = await draftRoadmap(context.userId, data.today, data.intake);
    return { proposal };
  });
