import { getSql, type Sql } from "@/lib/db";
import { rewriteSchedule, type RewritePatch } from "./engine.server";
import {
  addDays,
  asStatus,
  consecutiveMisses,
  computeStreak,
  isIsoDate,
  normalizeCron,
  prettyDate,
} from "./schedule";
import { buildStarter } from "./starter";
import type {
  Board,
  Choice,
  DraftMilestone,
  GoalKind,
  Habit,
  HabitLog,
  Intervention,
  Milestone,
  Proposal,
  Status,
  Task,
} from "./types";

type GoalInput = { title: string; intent: string; kind: GoalKind };

type MilestoneInput = {
  name: string;
  detail: string;
  status?: Status;
  targetDate: string | null;
  tasks: { name: string; done?: boolean; dueDate: string | null }[];
};

type HabitInput = {
  name: string;
  note: string;
  frequencyCron: string;
  logDates?: string[];
};

function clip(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function asDate(value: unknown): string | null {
  if (value == null) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value === "string" && isIsoDate(value.slice(0, 10))) return value.slice(0, 10);
  return null;
}

function asBool(value: unknown): boolean {
  return value === true || value === "t" || value === "true" || value === 1;
}

function asKind(value: unknown): GoalKind {
  if (value === "study" || value === "life" || value === "career") return value;
  return "career";
}

function optionalDate(value: unknown): string | null {
  const text = clip(value, 10);
  return isIsoDate(text) ? text : null;
}

async function sqlClient(): Promise<Sql> {
  return getSql();
}

async function syncStreaks(sql: Sql, userId: string, today: string) {
  const habits = await sql<{ id: string; frequency_cron: string; paused_until: unknown }>`
    select id, frequency_cron, paused_until from habits where user_id = ${userId}
  `;
  const since = addDays(today, -420);
  const logs = await sql<{ habit_id: string; completed_on: unknown }>`
    select habit_id, completed_on from habit_logs
    where user_id = ${userId} and completed_on >= ${since}
  `;
  const byHabit = new Map<string, Set<string>>();
  for (const log of logs) {
    const date = asDate(log.completed_on);
    if (!date) continue;
    const set = byHabit.get(log.habit_id) ?? new Set<string>();
    set.add(date);
    byHabit.set(log.habit_id, set);
  }
  for (const habit of habits) {
    const logged = byHabit.get(habit.id) ?? new Set<string>();
    const paused = asDate(habit.paused_until);
    const streak = computeStreak(habit.frequency_cron, paused, logged, today);
    const last = [...logged].filter((date) => date <= today).sort().at(-1) ?? null;
    await sql`
      update habits set streak_count = ${streak}, last_completed = ${last}
      where id = ${habit.id} and user_id = ${userId}
    `;
  }
}

async function ensureInterventions(sql: Sql, userId: string, today: string) {
  await sql`
    delete from interventions
    where user_id = ${userId} and status = 'open' and kind = 'milestone'
      and not exists (
        select 1 from milestones m where m.id = interventions.subject_id and m.user_id = interventions.user_id
      )
  `;
  await sql`
    delete from interventions
    where user_id = ${userId} and status = 'open' and kind = 'habit'
      and not exists (
        select 1 from habits h where h.id = interventions.subject_id and h.user_id = interventions.user_id
      )
  `;
  const recent = await sql<{ kind: string; subject_id: string }>`
    select kind, subject_id from interventions
    where user_id = ${userId}
      and (status = 'open' or created_at > now() - interval '7 days')
  `;
  const seen = new Set(recent.map((row) => `${row.kind}:${row.subject_id}`));
  let created = 0;

  const milestones = await sql<{ id: string; name: string; status: string; target_date: unknown }>`
    select id, name, status, target_date from milestones where user_id = ${userId}
  `;
  for (const milestone of milestones) {
    if (created >= 5) break;
    const target = asDate(milestone.target_date);
    if (!target || milestone.status === "done" || target >= today) continue;
    const key = `milestone:${milestone.id}`;
    if (seen.has(key)) continue;
    const prompt = `“${milestone.name}” was set for ${prettyDate(target, today)} and it isn’t finished. Should the remaining work spread across the next two weeks, or should the finish line move?`;
    await sql`
      insert into interventions (id, user_id, kind, subject_id, prompt)
      values (${crypto.randomUUID()}, ${userId}, 'milestone', ${milestone.id}, ${prompt})
    `;
    seen.add(key);
    created += 1;
  }

  const habits = await sql<{ id: string; name: string; frequency_cron: string; paused_until: unknown }>`
    select id, name, frequency_cron, paused_until from habits where user_id = ${userId}
  `;
  const since = addDays(today, -90);
  const logs = await sql<{ habit_id: string; completed_on: unknown }>`
    select habit_id, completed_on from habit_logs
    where user_id = ${userId} and completed_on >= ${since}
  `;
  const byHabit = new Map<string, Set<string>>();
  for (const log of logs) {
    const date = asDate(log.completed_on);
    if (!date) continue;
    const set = byHabit.get(log.habit_id) ?? new Set<string>();
    set.add(date);
    byHabit.set(log.habit_id, set);
  }
  for (const habit of habits) {
    if (created >= 5) break;
    const missed = consecutiveMisses(
      habit.frequency_cron,
      asDate(habit.paused_until),
      byHabit.get(habit.id) ?? new Set<string>(),
      today,
    );
    if (missed < 3) continue;
    const key = `habit:${habit.id}`;
    if (seen.has(key)) continue;
    const prompt = `“${habit.name}” has been quiet for ${missed} scheduled days. We can rest it for a week, or leave the cadence and simply start again.`;
    await sql`
      insert into interventions (id, user_id, kind, subject_id, prompt)
      values (${crypto.randomUUID()}, ${userId}, 'habit', ${habit.id}, ${prompt})
    `;
    seen.add(key);
    created += 1;
  }
}

export async function readBoard(userId: string, today: string): Promise<Board> {
  const sql = await sqlClient();
  await syncStreaks(sql, userId, today);
  await ensureInterventions(sql, userId, today);

  const goals = await sql<{ id: string; title: string; intent: string; kind: string }>`
    select id, title, intent, kind from goals where user_id = ${userId} order by created_at
  `;
  const milestones = await sql<{
    id: string;
    goal_id: string;
    name: string;
    detail: string;
    status: string;
    target_date: unknown;
    sort_order: number | string;
  }>`
    select id, goal_id, name, detail, status, target_date, sort_order
    from milestones where user_id = ${userId}
    order by target_date nulls last, sort_order, name
  `;
  const tasks = await sql<{
    id: string;
    milestone_id: string;
    name: string;
    done: unknown;
    due_date: unknown;
    sort_order: number | string;
  }>`
    select id, milestone_id, name, done, due_date, sort_order
    from tasks where user_id = ${userId}
    order by sort_order, name
  `;
  const habits = await sql<{
    id: string;
    name: string;
    note: string;
    frequency_cron: string;
    streak_count: number | string;
    last_completed: unknown;
    paused_until: unknown;
  }>`
    select id, name, note, frequency_cron, streak_count, last_completed, paused_until
    from habits where user_id = ${userId} order by created_at
  `;
  const logSince = addDays(today, -21);
  const logs = await sql<{ habit_id: string; completed_on: unknown }>`
    select habit_id, completed_on from habit_logs
    where user_id = ${userId} and completed_on >= ${logSince}
  `;
  const interventions = await sql<{
    id: string;
    kind: string;
    subject_id: string;
    prompt: string;
    status: string;
    resolution: string | null;
  }>`
    select id, kind, subject_id, prompt, status, resolution
    from interventions
    where user_id = ${userId}
      and (
        status = 'open'
        or (status = 'applied' and created_at > now() - interval '3 days')
      )
    order by created_at desc
  `;

  const habitIds = new Set(habits.map((habit) => habit.id));
  const milestoneIds = new Set(milestones.map((milestone) => milestone.id));

  return {
    today,
    goals: goals.map((goal) => ({
      id: goal.id,
      title: goal.title,
      intent: goal.intent,
      kind: asKind(goal.kind),
      createdAt: "",
    })),
    milestones: milestones.map((milestone) => ({
      id: milestone.id,
      goalId: milestone.goal_id,
      name: milestone.name,
      detail: milestone.detail,
      status: asStatus(milestone.status),
      targetDate: asDate(milestone.target_date),
      sortOrder: Number(milestone.sort_order) || 0,
    })),
    tasks: tasks
      .filter((task) => milestoneIds.has(task.milestone_id))
      .map((task) => ({
        id: task.id,
        milestoneId: task.milestone_id,
        name: task.name,
        done: asBool(task.done),
        dueDate: asDate(task.due_date),
        sortOrder: Number(task.sort_order) || 0,
      })),
    habits: habits.map((habit) => ({
      id: habit.id,
      name: habit.name,
      note: habit.note,
      frequencyCron: habit.frequency_cron,
      streakCount: Number(habit.streak_count) || 0,
      lastCompleted: asDate(habit.last_completed),
      pausedUntil: asDate(habit.paused_until),
    })),
    logs: logs
      .map((log) => ({ habitId: log.habit_id, completedOn: asDate(log.completed_on) ?? "" }))
      .filter((log): log is HabitLog => habitIds.has(log.habitId) && isIsoDate(log.completedOn)),
    interventions: interventions
      .filter((row) =>
        row.kind === "milestone" ? milestoneIds.has(row.subject_id) : habitIds.has(row.subject_id),
      )
      .map((row) => ({
        id: row.id,
        kind: row.kind === "habit" ? "habit" : "milestone",
        subjectId: row.subject_id,
        prompt: row.prompt,
        status: row.status === "applied" ? "applied" : row.status === "dismissed" ? "dismissed" : "open",
        resolution: row.resolution ?? "",
      })),
  };
}

async function insertPlan(
  sql: Sql,
  userId: string,
  goal: GoalInput,
  milestones: MilestoneInput[],
  habits: HabitInput[] = [],
) {
  const goalId = crypto.randomUUID();
  const habitIds: string[] = [];
  await sql`
    insert into goals (id, user_id, title, intent, kind)
    values (${goalId}, ${userId}, ${goal.title}, ${goal.intent}, ${goal.kind})
  `;
  try {
    for (let i = 0; i < milestones.length; i += 1) {
      const milestone = milestones[i];
      const milestoneId = crypto.randomUUID();
      await sql`
        insert into milestones (id, user_id, goal_id, name, detail, status, target_date, sort_order)
        values (
          ${milestoneId}, ${userId}, ${goalId}, ${milestone.name}, ${milestone.detail},
          ${milestone.status ?? "todo"}, ${milestone.targetDate}, ${i}
        )
      `;
      for (let j = 0; j < milestone.tasks.length; j += 1) {
        const task = milestone.tasks[j];
        await sql`
          insert into tasks (id, user_id, milestone_id, name, done, due_date, sort_order)
          values (
            ${crypto.randomUUID()}, ${userId}, ${milestoneId}, ${task.name},
            ${task.done ?? false}, ${task.dueDate}, ${j}
          )
        `;
      }
    }
    for (const habit of habits) {
      const habitId = crypto.randomUUID();
      habitIds.push(habitId);
      await sql`
        insert into habits (id, user_id, name, note, frequency_cron)
        values (${habitId}, ${userId}, ${habit.name}, ${habit.note}, ${normalizeCron(habit.frequencyCron)})
      `;
      for (const date of habit.logDates ?? []) {
        if (!isIsoDate(date)) continue;
        await sql`
          insert into habit_logs (habit_id, user_id, completed_on)
          values (${habitId}, ${userId}, ${date})
        `;
      }
    }
  } catch (error) {
    for (const habitId of habitIds) {
      await sql`delete from habits where id = ${habitId} and user_id = ${userId}`;
    }
    await sql`delete from goals where id = ${goalId} and user_id = ${userId}`;
    throw error;
  }
}

function cleanMilestones(input: DraftMilestone[], requireDates: boolean): MilestoneInput[] {
  return input
    .map((milestone) => {
      const name = clip(milestone.name, 140);
      if (!name) return null;
      const tasks = (milestone.tasks ?? [])
        .map((task) => {
          const taskName = clip(task.name, 140);
          if (!taskName) return null;
          return { name: taskName, dueDate: optionalDate(task.dueDate) };
        })
        .filter((task): task is { name: string; dueDate: string | null } => task !== null)
        .slice(0, 8);
      const targetDate = optionalDate(milestone.targetDate);
      if (requireDates && !targetDate) return null;
      return { name, detail: clip(milestone.detail, 400), targetDate, tasks };
    })
    .filter((milestone): milestone is MilestoneInput => milestone !== null)
    .slice(0, 8);
}

export async function saveManual(
  userId: string,
  today: string,
  input: { title: string; intent: string; kind: GoalKind; milestones: DraftMilestone[] },
): Promise<Board> {
  const title = clip(input.title, 160);
  if (title.length < 3) throw new Error("Give the goal a name.");
  const milestones = cleanMilestones(input.milestones, false);
  if (milestones.length === 0) throw new Error("Add at least one milestone.");
  const sql = await sqlClient();
  await insertPlan(
    sql,
    userId,
    { title, intent: clip(input.intent, 600), kind: asKind(input.kind) },
    milestones,
  );
  return readBoard(userId, today);
}

export async function saveProposal(
  userId: string,
  today: string,
  input: { title: string; intent: string; kind: GoalKind; proposal: Proposal },
): Promise<Board> {
  const title = clip(input.title, 160);
  if (title.length < 3) throw new Error("Give the goal a name.");
  const milestones = cleanMilestones(input.proposal.milestones ?? [], true);
  if (milestones.length === 0) throw new Error("The roadmap needs at least one dated milestone.");
  const habits = (input.proposal.habits ?? [])
    .map((habit) => {
      const name = clip(habit.name, 120);
      if (!name) return null;
      return { name, note: clip(habit.note, 240), frequencyCron: normalizeCron(habit.frequencyCron) };
    })
    .filter((habit): habit is HabitInput => habit !== null)
    .slice(0, 4);
  const summary = clip(input.proposal.summary, 500);
  const intent = [clip(input.intent, 400), summary].filter(Boolean).join("\n\n");
  const sql = await sqlClient();
  await insertPlan(sql, userId, { title, intent, kind: asKind(input.kind) }, milestones, habits);
  return readBoard(userId, today);
}

export async function loadStarter(userId: string, today: string): Promise<Board> {
  const starter = buildStarter(today);
  const sql = await sqlClient();
  await insertPlan(sql, userId, starter.goal, starter.milestones, starter.habits);
  return readBoard(userId, today);
}

async function ownedMilestone(sql: Sql, userId: string, milestoneId: string) {
  const rows = await sql<{ id: string }>`
    select id from milestones where id = ${milestoneId} and user_id = ${userId}
  `;
  if (!rows[0]) throw new Error("That milestone is gone.");
}

export async function setStatus(
  userId: string,
  today: string,
  milestoneId: string,
  status: Status,
): Promise<Board> {
  const sql = await sqlClient();
  await sql`
    update milestones set status = ${status}
    where id = ${milestoneId} and user_id = ${userId}
  `;
  return readBoard(userId, today);
}

export async function toggleTask(userId: string, today: string, taskId: string): Promise<Board> {
  const sql = await sqlClient();
  const rows = await sql<{ id: string; done: unknown; milestone_id: string }>`
    select id, done, milestone_id from tasks where id = ${taskId} and user_id = ${userId}
  `;
  const task = rows[0];
  if (!task) throw new Error("That task is gone.");
  const next = !asBool(task.done);
  await sql`update tasks set done = ${next} where id = ${taskId} and user_id = ${userId}`;
  if (next) {
    await sql`
      update milestones set status = 'doing'
      where id = ${task.milestone_id} and user_id = ${userId} and status = 'todo'
    `;
  }
  return readBoard(userId, today);
}

export async function addTask(
  userId: string,
  today: string,
  milestoneId: string,
  name: string,
): Promise<Board> {
  const taskName = clip(name, 140);
  if (!taskName) throw new Error("Name the task.");
  const sql = await sqlClient();
  await ownedMilestone(sql, userId, milestoneId);
  const maxRows = await sql<{ m: number | string | null }>`
    select coalesce(max(sort_order), -1) as m from tasks
    where milestone_id = ${milestoneId} and user_id = ${userId}
  `;
  const sort = Number(maxRows[0]?.m ?? -1) + 1;
  await sql`
    insert into tasks (id, user_id, milestone_id, name, sort_order)
    values (${crypto.randomUUID()}, ${userId}, ${milestoneId}, ${taskName}, ${sort})
  `;
  return readBoard(userId, today);
}

export async function deleteTask(userId: string, today: string, taskId: string): Promise<Board> {
  const sql = await sqlClient();
  await sql`delete from tasks where id = ${taskId} and user_id = ${userId}`;
  return readBoard(userId, today);
}

export async function deleteMilestone(userId: string, today: string, milestoneId: string): Promise<Board> {
  const sql = await sqlClient();
  await sql`
    delete from interventions
    where user_id = ${userId} and kind = 'milestone' and subject_id = ${milestoneId}
  `;
  await sql`delete from milestones where id = ${milestoneId} and user_id = ${userId}`;
  return readBoard(userId, today);
}

export async function deleteGoal(userId: string, today: string, goalId: string): Promise<Board> {
  const sql = await sqlClient();
  await sql`
    delete from interventions
    where user_id = ${userId} and kind = 'milestone'
      and subject_id in (select id from milestones where goal_id = ${goalId} and user_id = ${userId})
  `;
  await sql`delete from goals where id = ${goalId} and user_id = ${userId}`;
  return readBoard(userId, today);
}

export async function toggleHabit(userId: string, today: string, habitId: string): Promise<Board> {
  const sql = await sqlClient();
  const habits = await sql<{ id: string }>`
    select id from habits where id = ${habitId} and user_id = ${userId}
  `;
  if (!habits[0]) throw new Error("That habit is gone.");
  const existing = await sql<{ habit_id: string }>`
    select habit_id from habit_logs
    where habit_id = ${habitId} and user_id = ${userId} and completed_on = ${today}
  `;
  if (existing[0]) {
    await sql`
      delete from habit_logs
      where habit_id = ${habitId} and user_id = ${userId} and completed_on = ${today}
    `;
  } else {
    await sql`
      insert into habit_logs (habit_id, user_id, completed_on)
      values (${habitId}, ${userId}, ${today})
    `;
  }
  return readBoard(userId, today);
}

export async function createHabit(
  userId: string,
  today: string,
  input: { name: string; note: string; frequencyCron: string },
): Promise<Board> {
  const name = clip(input.name, 120);
  if (!name) throw new Error("Name the habit.");
  const sql = await sqlClient();
  await sql`
    insert into habits (id, user_id, name, note, frequency_cron)
    values (${crypto.randomUUID()}, ${userId}, ${name}, ${clip(input.note, 240)}, ${normalizeCron(input.frequencyCron)})
  `;
  return readBoard(userId, today);
}

export async function deleteHabit(userId: string, today: string, habitId: string): Promise<Board> {
  const sql = await sqlClient();
  await sql`
    delete from interventions
    where user_id = ${userId} and kind = 'habit' and subject_id = ${habitId}
  `;
  await sql`delete from habits where id = ${habitId} and user_id = ${userId}`;
  return readBoard(userId, today);
}

async function applyPatch(
  sql: Sql,
  userId: string,
  kind: "milestone" | "habit",
  subjectId: string,
  choice: Choice,
  patch: RewritePatch,
) {
  if (kind === "milestone" && (choice === "spread" || choice === "shift")) {
    if (patch.targetDate) {
      await sql`
        update milestones set target_date = ${patch.targetDate}, status = case when status = 'todo' then 'doing' else status end
        where id = ${subjectId} and user_id = ${userId}
      `;
    }
    for (const task of patch.tasks) {
      await sql`
        update tasks set due_date = ${task.dueDate}
        where id = ${task.id} and user_id = ${userId} and milestone_id = ${subjectId}
      `;
    }
    return;
  }
  if (kind === "habit" && choice === "ease") {
    await sql`
      update habits
      set paused_until = ${patch.pausedUntil},
          frequency_cron = coalesce(${patch.frequencyCron}, frequency_cron)
      where id = ${subjectId} and user_id = ${userId}
    `;
  }
}

export async function resolveIntervention(
  userId: string,
  today: string,
  interventionId: string,
  choice: Choice,
): Promise<Board> {
  const sql = await sqlClient();
  const rows = await sql<{ id: string; kind: string; subject_id: string; status: string }>`
    select id, kind, subject_id, status from interventions
    where id = ${interventionId} and user_id = ${userId}
  `;
  const intervention = rows[0];
  if (!intervention || intervention.status !== "open") throw new Error("That note is already closed.");
  const kind = intervention.kind === "habit" ? "habit" : "milestone";
  if (kind === "milestone" && choice !== "spread" && choice !== "shift") {
    throw new Error("Choose whether to spread the work or move the finish line.");
  }
  if (kind === "habit" && choice !== "ease" && choice !== "restart") {
    throw new Error("Choose whether to rest the habit or start again.");
  }

  let message = "Nothing moved.";
  if (choice === "restart") {
    const habits = await sql<{ name: string }>`
      select name from habits where id = ${intervention.subject_id} and user_id = ${userId}
    `;
    const name = habits[0]?.name ?? "This habit";
    message = `Nothing moved. The next time you check off “${name}”, the streak starts clean.`;
  } else {
    if (kind === "milestone") {
      const milestones = await sql<{ name: string; target_date: unknown }>`
        select name, target_date from milestones where id = ${intervention.subject_id} and user_id = ${userId}
      `;
      const milestone = milestones[0];
      if (!milestone) throw new Error("That milestone is gone.");
      const tasks = await sql<{ id: string; name: string; done: unknown; due_date: unknown }>`
        select id, name, done, due_date from tasks
        where milestone_id = ${intervention.subject_id} and user_id = ${userId}
      `;
      const patch = await rewriteSchedule(userId, {
        choice,
        today,
        name: milestone.name,
        targetDate: asDate(milestone.target_date),
        frequencyCron: null,
        tasks: tasks.map((task) => ({
          id: task.id,
          name: task.name,
          done: asBool(task.done),
          dueDate: asDate(task.due_date),
        })),
      });
      message = patch.message;
      await applyPatch(sql, userId, kind, intervention.subject_id, choice, patch);
    } else {
      const habits = await sql<{ name: string; frequency_cron: string }>`
        select name, frequency_cron from habits where id = ${intervention.subject_id} and user_id = ${userId}
      `;
      const habit = habits[0];
      if (!habit) throw new Error("That habit is gone.");
      const patch = await rewriteSchedule(userId, {
        choice,
        today,
        name: habit.name,
        targetDate: null,
        frequencyCron: habit.frequency_cron,
        tasks: [],
      });
      message = patch.message;
      await applyPatch(sql, userId, kind, intervention.subject_id, choice, patch);
    }
  }

  await sql`
    update interventions set status = 'applied', resolution = ${message}
    where id = ${interventionId} and user_id = ${userId}
  `;
  return readBoard(userId, today);
}

export async function dismissIntervention(
  userId: string,
  today: string,
  interventionId: string,
): Promise<Board> {
  const sql = await sqlClient();
  await sql`
    update interventions set status = 'dismissed'
    where id = ${interventionId} and user_id = ${userId}
  `;
  return readBoard(userId, today);
}

export type { Board, Habit, Intervention, Milestone, Task };
