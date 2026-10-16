import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { i as authMiddleware, l as isIsoDate } from "./schedule-D1ms2btA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-CzHVhHjv.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
function todayOf(input) {
	if (!isIsoDate(input?.today)) throw new Error("Need a calendar date.");
	return input.today;
}
function asChoice(value) {
	if (value === "spread" || value === "shift" || value === "ease" || value === "restart") return value;
	throw new Error("Choose an option.");
}
function asStatusInput(value) {
	if (value === "todo" || value === "doing" || value === "done") return value;
	throw new Error("Unknown status.");
}
function asKind(value) {
	if (value === "study" || value === "life") return value;
	return "career";
}
function asLevel(value) {
	if (value === "new" || value === "some" || value === "practicing" || value === "working") return value;
	return "some";
}
var openDesk_createServerFn_handler = createServerRpc({
	id: "4a5517b0913af912048593abfce2aff5b477aa0d84a708b4c5588b7fab3d18d0",
	name: "openDesk",
	filename: "src/lib/meridian/api.ts"
}, (opts) => openDesk.__executeServer(opts));
var openDesk = createServerFn({ method: "POST" }).validator((input) => ({ today: todayOf(input) })).middleware([authMiddleware]).handler(openDesk_createServerFn_handler, async ({ context, data }) => {
	const { readBoard } = await import("./board.server-gs6dwOka.mjs");
	return readBoard(context.userId, data.today);
});
var saveManualPlan_createServerFn_handler = createServerRpc({
	id: "09ad217178d4e4cbfcc673628e737fd9d3d653c578e1e72828c8ea84944cf568",
	name: "saveManualPlan",
	filename: "src/lib/meridian/api.ts"
}, (opts) => saveManualPlan.__executeServer(opts));
var saveManualPlan = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	title: input.title ?? "",
	intent: input.intent ?? "",
	kind: asKind(input.kind),
	milestones: Array.isArray(input.milestones) ? input.milestones : []
})).middleware([authMiddleware]).handler(saveManualPlan_createServerFn_handler, async ({ context, data }) => {
	const { saveManual } = await import("./board.server-gs6dwOka.mjs");
	return saveManual(context.userId, data.today, data);
});
var saveProposedPlan_createServerFn_handler = createServerRpc({
	id: "b7c766104361cb1960c116134721926cc11de9537fad513e7454ae9f4374ca14",
	name: "saveProposedPlan",
	filename: "src/lib/meridian/api.ts"
}, (opts) => saveProposedPlan.__executeServer(opts));
var saveProposedPlan = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	title: input.title ?? "",
	intent: input.intent ?? "",
	kind: asKind(input.kind),
	proposal: input.proposal
})).middleware([authMiddleware]).handler(saveProposedPlan_createServerFn_handler, async ({ context, data }) => {
	const { saveProposal } = await import("./board.server-gs6dwOka.mjs");
	return saveProposal(context.userId, data.today, data);
});
var loadSampleDesk_createServerFn_handler = createServerRpc({
	id: "08bb1629308cf56a91af68e058f0f7568043cae4a3e5c55e823287580d7c5ed7",
	name: "loadSampleDesk",
	filename: "src/lib/meridian/api.ts"
}, (opts) => loadSampleDesk.__executeServer(opts));
var loadSampleDesk = createServerFn({ method: "POST" }).validator((input) => ({ today: todayOf(input) })).middleware([authMiddleware]).handler(loadSampleDesk_createServerFn_handler, async ({ context, data }) => {
	const { loadStarter } = await import("./board.server-gs6dwOka.mjs");
	return loadStarter(context.userId, data.today);
});
var setMilestoneStatus_createServerFn_handler = createServerRpc({
	id: "803872a93ae614988438827dd5071236d117844a3c0c9163066b0b6843fde062",
	name: "setMilestoneStatus",
	filename: "src/lib/meridian/api.ts"
}, (opts) => setMilestoneStatus.__executeServer(opts));
var setMilestoneStatus = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	milestoneId: input.milestoneId,
	status: asStatusInput(input.status)
})).middleware([authMiddleware]).handler(setMilestoneStatus_createServerFn_handler, async ({ context, data }) => {
	const { setStatus } = await import("./board.server-gs6dwOka.mjs");
	return setStatus(context.userId, data.today, data.milestoneId, data.status);
});
var toggleTaskDone_createServerFn_handler = createServerRpc({
	id: "852efc538f0c7484395f30559951422ba88c1323f95243da32ea46da758137e9",
	name: "toggleTaskDone",
	filename: "src/lib/meridian/api.ts"
}, (opts) => toggleTaskDone.__executeServer(opts));
var toggleTaskDone = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	taskId: input.taskId
})).middleware([authMiddleware]).handler(toggleTaskDone_createServerFn_handler, async ({ context, data }) => {
	const { toggleTask } = await import("./board.server-gs6dwOka.mjs");
	return toggleTask(context.userId, data.today, data.taskId);
});
var addMilestoneTask_createServerFn_handler = createServerRpc({
	id: "9d9b2454ba702c559c32b015c9f2b21a564de6955875008b8dda3626ac64ed31",
	name: "addMilestoneTask",
	filename: "src/lib/meridian/api.ts"
}, (opts) => addMilestoneTask.__executeServer(opts));
var addMilestoneTask = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	milestoneId: input.milestoneId,
	name: input.name ?? ""
})).middleware([authMiddleware]).handler(addMilestoneTask_createServerFn_handler, async ({ context, data }) => {
	const { addTask } = await import("./board.server-gs6dwOka.mjs");
	return addTask(context.userId, data.today, data.milestoneId, data.name);
});
var removeTask_createServerFn_handler = createServerRpc({
	id: "aa5d3eb12a3804ecd4a6f39f9b642641b130d896fe6c6ce47560fa7af904d69c",
	name: "removeTask",
	filename: "src/lib/meridian/api.ts"
}, (opts) => removeTask.__executeServer(opts));
var removeTask = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	taskId: input.taskId
})).middleware([authMiddleware]).handler(removeTask_createServerFn_handler, async ({ context, data }) => {
	const { deleteTask } = await import("./board.server-gs6dwOka.mjs");
	return deleteTask(context.userId, data.today, data.taskId);
});
var removeMilestone_createServerFn_handler = createServerRpc({
	id: "99a631bca15b8ff48ceec226fe81adaa9146eded7e02d4e1e21ef47d86972700",
	name: "removeMilestone",
	filename: "src/lib/meridian/api.ts"
}, (opts) => removeMilestone.__executeServer(opts));
var removeMilestone = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	milestoneId: input.milestoneId
})).middleware([authMiddleware]).handler(removeMilestone_createServerFn_handler, async ({ context, data }) => {
	const { deleteMilestone } = await import("./board.server-gs6dwOka.mjs");
	return deleteMilestone(context.userId, data.today, data.milestoneId);
});
var removeGoal_createServerFn_handler = createServerRpc({
	id: "59b0ec0942a76f2000669bf5bc5ece34889b45f5409ce52c648c81ad67d166df",
	name: "removeGoal",
	filename: "src/lib/meridian/api.ts"
}, (opts) => removeGoal.__executeServer(opts));
var removeGoal = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	goalId: input.goalId
})).middleware([authMiddleware]).handler(removeGoal_createServerFn_handler, async ({ context, data }) => {
	const { deleteGoal } = await import("./board.server-gs6dwOka.mjs");
	return deleteGoal(context.userId, data.today, data.goalId);
});
var toggleHabitDay_createServerFn_handler = createServerRpc({
	id: "f5af9709d5bcfd4c601a7515d7b9d3d332e136f37b1021e831008a3ab3db0cc3",
	name: "toggleHabitDay",
	filename: "src/lib/meridian/api.ts"
}, (opts) => toggleHabitDay.__executeServer(opts));
var toggleHabitDay = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	habitId: input.habitId
})).middleware([authMiddleware]).handler(toggleHabitDay_createServerFn_handler, async ({ context, data }) => {
	const { toggleHabit } = await import("./board.server-gs6dwOka.mjs");
	return toggleHabit(context.userId, data.today, data.habitId);
});
var addHabit_createServerFn_handler = createServerRpc({
	id: "4c8fae410af2180d9418783ebcbb73b72161ce617d4df92e0defb94682ddd360",
	name: "addHabit",
	filename: "src/lib/meridian/api.ts"
}, (opts) => addHabit.__executeServer(opts));
var addHabit = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	name: input.name ?? "",
	note: input.note ?? "",
	frequencyCron: input.frequencyCron ?? ""
})).middleware([authMiddleware]).handler(addHabit_createServerFn_handler, async ({ context, data }) => {
	const { createHabit } = await import("./board.server-gs6dwOka.mjs");
	return createHabit(context.userId, data.today, data);
});
var removeHabit_createServerFn_handler = createServerRpc({
	id: "c79333167f287bcf748e39956302d290247c6a1480d21b0a215ee6e76eb06f2f",
	name: "removeHabit",
	filename: "src/lib/meridian/api.ts"
}, (opts) => removeHabit.__executeServer(opts));
var removeHabit = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	habitId: input.habitId
})).middleware([authMiddleware]).handler(removeHabit_createServerFn_handler, async ({ context, data }) => {
	const { deleteHabit } = await import("./board.server-gs6dwOka.mjs");
	return deleteHabit(context.userId, data.today, data.habitId);
});
var resolveNote_createServerFn_handler = createServerRpc({
	id: "b496f19c6aaf15df8f0ca1af16e1a2903c3c73424e4855886ac7e21ed76b6d57",
	name: "resolveNote",
	filename: "src/lib/meridian/api.ts"
}, (opts) => resolveNote.__executeServer(opts));
var resolveNote = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	interventionId: input.interventionId,
	choice: asChoice(input.choice)
})).middleware([authMiddleware]).handler(resolveNote_createServerFn_handler, async ({ context, data }) => {
	const { resolveIntervention } = await import("./board.server-gs6dwOka.mjs");
	return resolveIntervention(context.userId, data.today, data.interventionId, data.choice);
});
var dismissNote_createServerFn_handler = createServerRpc({
	id: "a2a5766d32bff62d395b897a271fc371cef4eb8e2addc5254e8811b886de8099",
	name: "dismissNote",
	filename: "src/lib/meridian/api.ts"
}, (opts) => dismissNote.__executeServer(opts));
var dismissNote = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	interventionId: input.interventionId
})).middleware([authMiddleware]).handler(dismissNote_createServerFn_handler, async ({ context, data }) => {
	const { dismissIntervention } = await import("./board.server-gs6dwOka.mjs");
	return dismissIntervention(context.userId, data.today, data.interventionId);
});
var draftPlan_createServerFn_handler = createServerRpc({
	id: "595d5564dc6392a24a76e0bf4f3747aa85b94e58a4abe18881595090f87f93a0",
	name: "draftPlan",
	filename: "src/lib/meridian/api.ts"
}, (opts) => draftPlan.__executeServer(opts));
var draftPlan = createServerFn({ method: "POST" }).validator((input) => {
	const hours = Number(input.hoursPerWeek);
	const months = Number(input.months);
	return {
		today: todayOf(input),
		intake: {
			title: input.title ?? "",
			intent: input.intent ?? "",
			kind: asKind(input.kind),
			level: asLevel(input.level),
			hoursPerWeek: [
				4,
				8,
				12,
				20
			].includes(hours) ? hours : 8,
			months: months === 3 || months === 12 ? months : 6,
			constraints: (input.constraints ?? "").slice(0, 500),
			doneLooksLike: (input.doneLooksLike ?? "").slice(0, 500)
		}
	};
}).middleware([authMiddleware]).handler(draftPlan_createServerFn_handler, async ({ context, data }) => {
	if (data.intake.title.trim().length < 3) throw new Error("Give the goal a name.");
	const { draftRoadmap } = await import("./engine.server-19e67iVt.mjs");
	return { proposal: await draftRoadmap(context.userId, data.today, data.intake) };
});
//#endregion
export { addHabit_createServerFn_handler, addMilestoneTask_createServerFn_handler, dismissNote_createServerFn_handler, draftPlan_createServerFn_handler, loadSampleDesk_createServerFn_handler, openDesk_createServerFn_handler, removeGoal_createServerFn_handler, removeHabit_createServerFn_handler, removeMilestone_createServerFn_handler, removeTask_createServerFn_handler, resolveNote_createServerFn_handler, saveManualPlan_createServerFn_handler, saveProposedPlan_createServerFn_handler, setMilestoneStatus_createServerFn_handler, toggleHabitDay_createServerFn_handler, toggleTaskDone_createServerFn_handler };
