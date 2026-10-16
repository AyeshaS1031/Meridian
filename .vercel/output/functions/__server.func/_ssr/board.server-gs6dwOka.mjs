import { a as computeStreak, f as normalizeCron, l as isIsoDate, m as prettyDate, n as addDays, o as consecutiveMisses, p as pastScheduled, r as asStatus, t as CRON_PRESETS } from "./schedule-D1ms2btA.mjs";
import { r as getSql } from "./db-DOOr6fY_.mjs";
import { rewriteSchedule } from "./engine.server-19e67iVt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/board.server-gs6dwOka.js
function buildStarter(today) {
	return {
		goal: {
			title: "Land a remote bioinformatics software engineering role",
			intent: "Turn domain knowledge into software a hiring manager can clone and run.",
			kind: "career"
		},
		milestones: [
			{
				name: "Refresh the math you will actually use",
				detail: "Linear algebra and probability, only the parts that show up in sequence work.",
				status: "done",
				targetDate: addDays(today, -18),
				tasks: [{
					name: "Matrix multiplication, ten problems by hand",
					done: true,
					dueDate: addDays(today, -24)
				}, {
					name: "One-page note on what a PCA plot is hiding",
					done: true,
					dueDate: addDays(today, -18)
				}]
			},
			{
				name: "Finish the Python foundation",
				detail: "A CS50P-style pass: functions, files, tests, and a tiny HTTP client.",
				status: "doing",
				targetDate: addDays(today, -1),
				tasks: [{
					name: "Functions, files, and dictionaries",
					done: true,
					dueDate: addDays(today, -10)
				}, {
					name: "Tests and a small API client",
					done: false,
					dueDate: addDays(today, -1)
				}]
			},
			{
				name: "Ship a gene-expression chart",
				detail: "A public dataset, one interactive view, and a README someone else can follow.",
				status: "todo",
				targetDate: addDays(today, 21),
				tasks: [
					{
						name: "Choose a public expression dataset",
						done: false,
						dueDate: addDays(today, 7)
					},
					{
						name: "Interactive chart with a clear default view",
						done: false,
						dueDate: addDays(today, 16)
					},
					{
						name: "README with the question the chart answers",
						done: false,
						dueDate: addDays(today, 21)
					}
				]
			},
			{
				name: "Portfolio and a first application wave",
				detail: "Two small tools, a tight resume, and a short list of remote teams.",
				status: "todo",
				targetDate: addDays(today, 70),
				tasks: [
					{
						name: "Second tool: a file-format converter",
						done: false,
						dueDate: addDays(today, 42)
					},
					{
						name: "Resume aimed at remote bioinformatics software roles",
						done: false,
						dueDate: addDays(today, 56)
					},
					{
						name: "Eight tailored applications",
						done: false,
						dueDate: addDays(today, 70)
					}
				]
			}
		],
		habits: [
			{
				name: "Tretinoin and vitamin C, in order",
				note: "Vitamin C in the morning. Tretinoin at night. Skip a night if skin is angry.",
				frequencyCron: CRON_PRESETS.daily,
				logDates: pastScheduled(CRON_PRESETS.daily, today, 14).slice(3)
			},
			{
				name: "Upper and lower strength",
				note: "Alternate upper and lower. Stop two reps before form breaks.",
				frequencyCron: CRON_PRESETS.mwf,
				logDates: pastScheduled(CRON_PRESETS.mwf, today, 28)
			},
			{
				name: "Ninety-minute deep work",
				note: "One block. Phone in another room. One milestone task only.",
				frequencyCron: CRON_PRESETS.weekdays,
				logDates: pastScheduled(CRON_PRESETS.weekdays, today, 16)
			}
		]
	};
}
function clip(value, max) {
	if (typeof value !== "string") return "";
	return value.trim().slice(0, max);
}
function asDate(value) {
	if (value == null) return null;
	if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
	if (typeof value === "string" && isIsoDate(value.slice(0, 10))) return value.slice(0, 10);
	return null;
}
function asBool(value) {
	return value === true || value === "t" || value === "true" || value === 1;
}
function asKind(value) {
	if (value === "study" || value === "life" || value === "career") return value;
	return "career";
}
function optionalDate(value) {
	const text = clip(value, 10);
	return isIsoDate(text) ? text : null;
}
async function sqlClient() {
	return getSql();
}
async function syncStreaks(sql, userId, today) {
	const habits = await sql`
    select id, frequency_cron, paused_until from habits where user_id = ${userId}
  `;
	const logs = await sql`
    select habit_id, completed_on from habit_logs
    where user_id = ${userId} and completed_on >= ${addDays(today, -420)}
  `;
	const byHabit = /* @__PURE__ */ new Map();
	for (const log of logs) {
		const date = asDate(log.completed_on);
		if (!date) continue;
		const set = byHabit.get(log.habit_id) ?? /* @__PURE__ */ new Set();
		set.add(date);
		byHabit.set(log.habit_id, set);
	}
	for (const habit of habits) {
		const logged = byHabit.get(habit.id) ?? /* @__PURE__ */ new Set();
		const paused = asDate(habit.paused_until);
		await sql`
      update habits set streak_count = ${computeStreak(habit.frequency_cron, paused, logged, today)}, last_completed = ${[...logged].filter((date) => date <= today).sort().at(-1) ?? null}
      where id = ${habit.id} and user_id = ${userId}
    `;
	}
}
async function ensureInterventions(sql, userId, today) {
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
	const recent = await sql`
    select kind, subject_id from interventions
    where user_id = ${userId}
      and (status = 'open' or created_at > now() - interval '7 days')
  `;
	const seen = new Set(recent.map((row) => `${row.kind}:${row.subject_id}`));
	let created = 0;
	const milestones = await sql`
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
	const habits = await sql`
    select id, name, frequency_cron, paused_until from habits where user_id = ${userId}
  `;
	const logs = await sql`
    select habit_id, completed_on from habit_logs
    where user_id = ${userId} and completed_on >= ${addDays(today, -90)}
  `;
	const byHabit = /* @__PURE__ */ new Map();
	for (const log of logs) {
		const date = asDate(log.completed_on);
		if (!date) continue;
		const set = byHabit.get(log.habit_id) ?? /* @__PURE__ */ new Set();
		set.add(date);
		byHabit.set(log.habit_id, set);
	}
	for (const habit of habits) {
		if (created >= 5) break;
		const missed = consecutiveMisses(habit.frequency_cron, asDate(habit.paused_until), byHabit.get(habit.id) ?? /* @__PURE__ */ new Set(), today);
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
async function readBoard(userId, today) {
	const sql = await sqlClient();
	await syncStreaks(sql, userId, today);
	await ensureInterventions(sql, userId, today);
	const goals = await sql`
    select id, title, intent, kind from goals where user_id = ${userId} order by created_at
  `;
	const milestones = await sql`
    select id, goal_id, name, detail, status, target_date, sort_order
    from milestones where user_id = ${userId}
    order by target_date nulls last, sort_order, name
  `;
	const tasks = await sql`
    select id, milestone_id, name, done, due_date, sort_order
    from tasks where user_id = ${userId}
    order by sort_order, name
  `;
	const habits = await sql`
    select id, name, note, frequency_cron, streak_count, last_completed, paused_until
    from habits where user_id = ${userId} order by created_at
  `;
	const logs = await sql`
    select habit_id, completed_on from habit_logs
    where user_id = ${userId} and completed_on >= ${addDays(today, -21)}
  `;
	const interventions = await sql`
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
			createdAt: ""
		})),
		milestones: milestones.map((milestone) => ({
			id: milestone.id,
			goalId: milestone.goal_id,
			name: milestone.name,
			detail: milestone.detail,
			status: asStatus(milestone.status),
			targetDate: asDate(milestone.target_date),
			sortOrder: Number(milestone.sort_order) || 0
		})),
		tasks: tasks.filter((task) => milestoneIds.has(task.milestone_id)).map((task) => ({
			id: task.id,
			milestoneId: task.milestone_id,
			name: task.name,
			done: asBool(task.done),
			dueDate: asDate(task.due_date),
			sortOrder: Number(task.sort_order) || 0
		})),
		habits: habits.map((habit) => ({
			id: habit.id,
			name: habit.name,
			note: habit.note,
			frequencyCron: habit.frequency_cron,
			streakCount: Number(habit.streak_count) || 0,
			lastCompleted: asDate(habit.last_completed),
			pausedUntil: asDate(habit.paused_until)
		})),
		logs: logs.map((log) => ({
			habitId: log.habit_id,
			completedOn: asDate(log.completed_on) ?? ""
		})).filter((log) => habitIds.has(log.habitId) && isIsoDate(log.completedOn)),
		interventions: interventions.filter((row) => row.kind === "milestone" ? milestoneIds.has(row.subject_id) : habitIds.has(row.subject_id)).map((row) => ({
			id: row.id,
			kind: row.kind === "habit" ? "habit" : "milestone",
			subjectId: row.subject_id,
			prompt: row.prompt,
			status: row.status === "applied" ? "applied" : row.status === "dismissed" ? "dismissed" : "open",
			resolution: row.resolution ?? ""
		}))
	};
}
async function insertPlan(sql, userId, goal, milestones, habits = []) {
	const goalId = crypto.randomUUID();
	const habitIds = [];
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
		for (const habitId of habitIds) await sql`delete from habits where id = ${habitId} and user_id = ${userId}`;
		await sql`delete from goals where id = ${goalId} and user_id = ${userId}`;
		throw error;
	}
}
function cleanMilestones(input, requireDates) {
	return input.map((milestone) => {
		const name = clip(milestone.name, 140);
		if (!name) return null;
		const tasks = (milestone.tasks ?? []).map((task) => {
			const taskName = clip(task.name, 140);
			if (!taskName) return null;
			return {
				name: taskName,
				dueDate: optionalDate(task.dueDate)
			};
		}).filter((task) => task !== null).slice(0, 8);
		const targetDate = optionalDate(milestone.targetDate);
		if (requireDates && !targetDate) return null;
		return {
			name,
			detail: clip(milestone.detail, 400),
			targetDate,
			tasks
		};
	}).filter((milestone) => milestone !== null).slice(0, 8);
}
async function saveManual(userId, today, input) {
	const title = clip(input.title, 160);
	if (title.length < 3) throw new Error("Give the goal a name.");
	const milestones = cleanMilestones(input.milestones, false);
	if (milestones.length === 0) throw new Error("Add at least one milestone.");
	await insertPlan(await sqlClient(), userId, {
		title,
		intent: clip(input.intent, 600),
		kind: asKind(input.kind)
	}, milestones);
	return readBoard(userId, today);
}
async function saveProposal(userId, today, input) {
	const title = clip(input.title, 160);
	if (title.length < 3) throw new Error("Give the goal a name.");
	const milestones = cleanMilestones(input.proposal.milestones ?? [], true);
	if (milestones.length === 0) throw new Error("The roadmap needs at least one dated milestone.");
	const habits = (input.proposal.habits ?? []).map((habit) => {
		const name = clip(habit.name, 120);
		if (!name) return null;
		return {
			name,
			note: clip(habit.note, 240),
			frequencyCron: normalizeCron(habit.frequencyCron)
		};
	}).filter((habit) => habit !== null).slice(0, 4);
	const summary = clip(input.proposal.summary, 500);
	const intent = [clip(input.intent, 400), summary].filter(Boolean).join("\n\n");
	await insertPlan(await sqlClient(), userId, {
		title,
		intent,
		kind: asKind(input.kind)
	}, milestones, habits);
	return readBoard(userId, today);
}
async function loadStarter(userId, today) {
	const starter = buildStarter(today);
	await insertPlan(await sqlClient(), userId, starter.goal, starter.milestones, starter.habits);
	return readBoard(userId, today);
}
async function ownedMilestone(sql, userId, milestoneId) {
	if (!(await sql`
    select id from milestones where id = ${milestoneId} and user_id = ${userId}
  `)[0]) throw new Error("That milestone is gone.");
}
async function setStatus(userId, today, milestoneId, status) {
	await (await sqlClient())`
    update milestones set status = ${status}
    where id = ${milestoneId} and user_id = ${userId}
  `;
	return readBoard(userId, today);
}
async function toggleTask(userId, today, taskId) {
	const sql = await sqlClient();
	const task = (await sql`
    select id, done, milestone_id from tasks where id = ${taskId} and user_id = ${userId}
  `)[0];
	if (!task) throw new Error("That task is gone.");
	const next = !asBool(task.done);
	await sql`update tasks set done = ${next} where id = ${taskId} and user_id = ${userId}`;
	if (next) await sql`
      update milestones set status = 'doing'
      where id = ${task.milestone_id} and user_id = ${userId} and status = 'todo'
    `;
	return readBoard(userId, today);
}
async function addTask(userId, today, milestoneId, name) {
	const taskName = clip(name, 140);
	if (!taskName) throw new Error("Name the task.");
	const sql = await sqlClient();
	await ownedMilestone(sql, userId, milestoneId);
	const maxRows = await sql`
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
async function deleteTask(userId, today, taskId) {
	await (await sqlClient())`delete from tasks where id = ${taskId} and user_id = ${userId}`;
	return readBoard(userId, today);
}
async function deleteMilestone(userId, today, milestoneId) {
	const sql = await sqlClient();
	await sql`
    delete from interventions
    where user_id = ${userId} and kind = 'milestone' and subject_id = ${milestoneId}
  `;
	await sql`delete from milestones where id = ${milestoneId} and user_id = ${userId}`;
	return readBoard(userId, today);
}
async function deleteGoal(userId, today, goalId) {
	const sql = await sqlClient();
	await sql`
    delete from interventions
    where user_id = ${userId} and kind = 'milestone'
      and subject_id in (select id from milestones where goal_id = ${goalId} and user_id = ${userId})
  `;
	await sql`delete from goals where id = ${goalId} and user_id = ${userId}`;
	return readBoard(userId, today);
}
async function toggleHabit(userId, today, habitId) {
	const sql = await sqlClient();
	if (!(await sql`
    select id from habits where id = ${habitId} and user_id = ${userId}
  `)[0]) throw new Error("That habit is gone.");
	if ((await sql`
    select habit_id from habit_logs
    where habit_id = ${habitId} and user_id = ${userId} and completed_on = ${today}
  `)[0]) await sql`
      delete from habit_logs
      where habit_id = ${habitId} and user_id = ${userId} and completed_on = ${today}
    `;
	else await sql`
      insert into habit_logs (habit_id, user_id, completed_on)
      values (${habitId}, ${userId}, ${today})
    `;
	return readBoard(userId, today);
}
async function createHabit(userId, today, input) {
	const name = clip(input.name, 120);
	if (!name) throw new Error("Name the habit.");
	await (await sqlClient())`
    insert into habits (id, user_id, name, note, frequency_cron)
    values (${crypto.randomUUID()}, ${userId}, ${name}, ${clip(input.note, 240)}, ${normalizeCron(input.frequencyCron)})
  `;
	return readBoard(userId, today);
}
async function deleteHabit(userId, today, habitId) {
	const sql = await sqlClient();
	await sql`
    delete from interventions
    where user_id = ${userId} and kind = 'habit' and subject_id = ${habitId}
  `;
	await sql`delete from habits where id = ${habitId} and user_id = ${userId}`;
	return readBoard(userId, today);
}
async function applyPatch(sql, userId, kind, subjectId, choice, patch) {
	if (kind === "milestone" && (choice === "spread" || choice === "shift")) {
		if (patch.targetDate) await sql`
        update milestones set target_date = ${patch.targetDate}, status = case when status = 'todo' then 'doing' else status end
        where id = ${subjectId} and user_id = ${userId}
      `;
		for (const task of patch.tasks) await sql`
        update tasks set due_date = ${task.dueDate}
        where id = ${task.id} and user_id = ${userId} and milestone_id = ${subjectId}
      `;
		return;
	}
	if (kind === "habit" && choice === "ease") await sql`
      update habits
      set paused_until = ${patch.pausedUntil},
          frequency_cron = coalesce(${patch.frequencyCron}, frequency_cron)
      where id = ${subjectId} and user_id = ${userId}
    `;
}
async function resolveIntervention(userId, today, interventionId, choice) {
	const sql = await sqlClient();
	const intervention = (await sql`
    select id, kind, subject_id, status from interventions
    where id = ${interventionId} and user_id = ${userId}
  `)[0];
	if (!intervention || intervention.status !== "open") throw new Error("That note is already closed.");
	const kind = intervention.kind === "habit" ? "habit" : "milestone";
	if (kind === "milestone" && choice !== "spread" && choice !== "shift") throw new Error("Choose whether to spread the work or move the finish line.");
	if (kind === "habit" && choice !== "ease" && choice !== "restart") throw new Error("Choose whether to rest the habit or start again.");
	let message = "Nothing moved.";
	if (choice === "restart") message = `Nothing moved. The next time you check off “${(await sql`
      select name from habits where id = ${intervention.subject_id} and user_id = ${userId}
    `)[0]?.name ?? "This habit"}”, the streak starts clean.`;
	else if (kind === "milestone") {
		const milestone = (await sql`
        select name, target_date from milestones where id = ${intervention.subject_id} and user_id = ${userId}
      `)[0];
		if (!milestone) throw new Error("That milestone is gone.");
		const tasks = await sql`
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
				dueDate: asDate(task.due_date)
			}))
		});
		message = patch.message;
		await applyPatch(sql, userId, kind, intervention.subject_id, choice, patch);
	} else {
		const habit = (await sql`
        select name, frequency_cron from habits where id = ${intervention.subject_id} and user_id = ${userId}
      `)[0];
		if (!habit) throw new Error("That habit is gone.");
		const patch = await rewriteSchedule(userId, {
			choice,
			today,
			name: habit.name,
			targetDate: null,
			frequencyCron: habit.frequency_cron,
			tasks: []
		});
		message = patch.message;
		await applyPatch(sql, userId, kind, intervention.subject_id, choice, patch);
	}
	await sql`
    update interventions set status = 'applied', resolution = ${message}
    where id = ${interventionId} and user_id = ${userId}
  `;
	return readBoard(userId, today);
}
async function dismissIntervention(userId, today, interventionId) {
	await (await sqlClient())`
    update interventions set status = 'dismissed'
    where id = ${interventionId} and user_id = ${userId}
  `;
	return readBoard(userId, today);
}
//#endregion
export { addTask, createHabit, deleteGoal, deleteHabit, deleteMilestone, deleteTask, dismissIntervention, loadStarter, readBoard, resolveIntervention, saveManual, saveProposal, setStatus, toggleHabit, toggleTask };
