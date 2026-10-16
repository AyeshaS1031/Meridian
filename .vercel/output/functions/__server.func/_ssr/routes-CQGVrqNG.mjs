import { o as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Y as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { _ as weekdayName, d as localToday, i as authMiddleware, l as isIsoDate, m as prettyDate, n as addDays, s as cronLabel, t as CRON_PRESETS, u as isScheduled } from "./schedule-D1ms2btA.mjs";
import { i as signOut } from "./client-1vAx-gM_.mjs";
import { a as hasGateSessionMarker } from "./server-CLxnXZAA.mjs";
import { a as Label, c as Select, d as errorText, f as useCurrentUser, i as Input, l as TextArea, n as Button, o as Landing, p as useCurrentUserState, r as Card, s as Notice, t as AppSkeleton, u as cn } from "./landing-sDMT0fpb.mjs";
import { a as Plus, i as Repeat, n as Sun, o as Check, r as Route } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CQGVrqNG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var subscribeToNothing = () => () => {};
var noGateSessionOnServer = () => false;
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of) and the session is not
* gate-materialized — behind the gate the next request signs the viewer
* straight back in, so a sign-out control there is a broken loop.
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const gateSession = (0, import_react.useSyncExternalStore)(subscribeToNothing, hasGateSessionMarker, noGateSessionOnServer);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			!gateSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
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
var openDesk = createServerFn({ method: "POST" }).validator((input) => ({ today: todayOf(input) })).middleware([authMiddleware]).handler(createSsrRpc("4a5517b0913af912048593abfce2aff5b477aa0d84a708b4c5588b7fab3d18d0"));
var saveManualPlan = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	title: input.title ?? "",
	intent: input.intent ?? "",
	kind: asKind(input.kind),
	milestones: Array.isArray(input.milestones) ? input.milestones : []
})).middleware([authMiddleware]).handler(createSsrRpc("09ad217178d4e4cbfcc673628e737fd9d3d653c578e1e72828c8ea84944cf568"));
var saveProposedPlan = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	title: input.title ?? "",
	intent: input.intent ?? "",
	kind: asKind(input.kind),
	proposal: input.proposal
})).middleware([authMiddleware]).handler(createSsrRpc("b7c766104361cb1960c116134721926cc11de9537fad513e7454ae9f4374ca14"));
var loadSampleDesk = createServerFn({ method: "POST" }).validator((input) => ({ today: todayOf(input) })).middleware([authMiddleware]).handler(createSsrRpc("08bb1629308cf56a91af68e058f0f7568043cae4a3e5c55e823287580d7c5ed7"));
var setMilestoneStatus = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	milestoneId: input.milestoneId,
	status: asStatusInput(input.status)
})).middleware([authMiddleware]).handler(createSsrRpc("803872a93ae614988438827dd5071236d117844a3c0c9163066b0b6843fde062"));
var toggleTaskDone = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	taskId: input.taskId
})).middleware([authMiddleware]).handler(createSsrRpc("852efc538f0c7484395f30559951422ba88c1323f95243da32ea46da758137e9"));
var addMilestoneTask = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	milestoneId: input.milestoneId,
	name: input.name ?? ""
})).middleware([authMiddleware]).handler(createSsrRpc("9d9b2454ba702c559c32b015c9f2b21a564de6955875008b8dda3626ac64ed31"));
var removeTask = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	taskId: input.taskId
})).middleware([authMiddleware]).handler(createSsrRpc("aa5d3eb12a3804ecd4a6f39f9b642641b130d896fe6c6ce47560fa7af904d69c"));
var removeMilestone = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	milestoneId: input.milestoneId
})).middleware([authMiddleware]).handler(createSsrRpc("99a631bca15b8ff48ceec226fe81adaa9146eded7e02d4e1e21ef47d86972700"));
var removeGoal = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	goalId: input.goalId
})).middleware([authMiddleware]).handler(createSsrRpc("59b0ec0942a76f2000669bf5bc5ece34889b45f5409ce52c648c81ad67d166df"));
var toggleHabitDay = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	habitId: input.habitId
})).middleware([authMiddleware]).handler(createSsrRpc("f5af9709d5bcfd4c601a7515d7b9d3d332e136f37b1021e831008a3ab3db0cc3"));
var addHabit = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	name: input.name ?? "",
	note: input.note ?? "",
	frequencyCron: input.frequencyCron ?? ""
})).middleware([authMiddleware]).handler(createSsrRpc("4c8fae410af2180d9418783ebcbb73b72161ce617d4df92e0defb94682ddd360"));
var removeHabit = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	habitId: input.habitId
})).middleware([authMiddleware]).handler(createSsrRpc("c79333167f287bcf748e39956302d290247c6a1480d21b0a215ee6e76eb06f2f"));
var resolveNote = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	interventionId: input.interventionId,
	choice: asChoice(input.choice)
})).middleware([authMiddleware]).handler(createSsrRpc("b496f19c6aaf15df8f0ca1af16e1a2903c3c73424e4855886ac7e21ed76b6d57"));
var dismissNote = createServerFn({ method: "POST" }).validator((input) => ({
	today: todayOf(input),
	interventionId: input.interventionId
})).middleware([authMiddleware]).handler(createSsrRpc("a2a5766d32bff62d395b897a271fc371cef4eb8e2addc5254e8811b886de8099"));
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
}).middleware([authMiddleware]).handler(createSsrRpc("595d5564dc6392a24a76e0bf4f3747aa85b94e58a4abe18881595090f87f93a0"));
var STATUSES = [
	{
		id: "todo",
		label: "To do"
	},
	{
		id: "doing",
		label: "Doing"
	},
	{
		id: "done",
		label: "Done"
	}
];
function goalTitle(board, goalId) {
	return board.goals.find((goal) => goal.id === goalId)?.title ?? "Goal";
}
function tasksFor(board, milestoneId) {
	return board.tasks.filter((task) => task.milestoneId === milestoneId);
}
function TodayPanel({ board, busy, onToggleHabit, onToggleTask, onResolve, onDismiss, onStarter, onPlan, onHabits }) {
	const due = board.habits.filter((habit) => isScheduled(habit.frequencyCron, board.today, habit.pausedUntil));
	const resting = board.habits.filter((habit) => habit.pausedUntil && habit.pausedUntil >= board.today);
	const openTasks = board.tasks.filter((task) => !task.done && task.dueDate && task.dueDate <= board.today);
	const notes = board.interventions.filter((item) => item.status === "open");
	const applied = board.interventions.filter((item) => item.status === "applied" && item.resolution);
	const empty = board.goals.length === 0 && board.habits.length === 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "font-display text-3xl text-ink md:text-4xl",
				children: [weekdayName(board.today), " desk"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: prettyDate(board.today)
			})] }),
			notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "rise bg-pine-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xl leading-snug text-ink",
						children: note.prompt
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "This rewrites dates. It does not keep a transcript."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: [note.kind === "milestone" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							onClick: () => onResolve(note.id, "spread"),
							children: "Spread two weeks"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							disabled: busy,
							onClick: () => onResolve(note.id, "shift"),
							children: "Move the finish line"
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							onClick: () => onResolve(note.id, "ease"),
							children: "Rest for a week"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							disabled: busy,
							onClick: () => onResolve(note.id, "restart"),
							children: "Keep the rhythm"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "quiet",
							disabled: busy,
							onClick: () => onDismiss(note.id),
							children: "Not now"
						})]
					})
				]
			}, note.id)),
			applied.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ink",
				children: note.resolution
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "quiet",
				className: "mt-2 px-0",
				disabled: busy,
				onClick: () => onDismiss(note.id),
				children: "Dismiss"
			})] }, note.id)),
			empty ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: "Nothing on the desk yet"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-prose text-sm text-muted",
					children: "Start with your own goal, or open a sample: a remote bioinformatics software role, a strength split, and a skincare habit that has already gone quiet — so you can see a rewrite."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: busy,
						onClick: onPlan,
						children: "Plan a goal"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						disabled: busy,
						onClick: onStarter,
						children: "Open the sample desk"
					})]
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-baseline justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium text-ink",
								children: "Habits due"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-sm text-muted hover:text-ink",
								onClick: onHabits,
								children: "All habits"
							})]
						}),
						due.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Nothing scheduled today."
						}) : due.map((habit) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HabitCheck, {
							habit,
							board,
							busy,
							onToggle: onToggleHabit
						}, habit.id)),
						resting.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								"Resting: ",
								resting.map((habit) => habit.name).join(", "),
								resting[0]?.pausedUntil ? ` through ${prettyDate(resting[0].pausedUntil, board.today)}` : "",
								"."
							]
						}) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium text-ink",
						children: "Open work"
					}), openTasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "No milestone tasks dated for today or earlier."
					}) : openTasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TaskRow, {
						board,
						task,
						busy,
						onToggle: onToggleTask
					}, task.id))]
				})]
			})
		]
	});
}
function HabitCheck({ habit, board, busy, onToggle }) {
	const done = board.logs.some((log) => log.habitId === habit.id && log.completedOn === board.today);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		disabled: busy,
		"aria-pressed": done,
		onClick: () => onToggle(habit.id),
		className: "flex w-full items-center gap-3 rounded-lg border border-line bg-card p-3 text-left",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("grid size-6 shrink-0 place-items-center rounded-full border", done ? "border-pine bg-pine text-paper" : "border-line bg-card"),
				children: done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
					className: "size-3.5",
					strokeWidth: 2.5
				}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm font-medium text-ink",
					children: habit.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm text-muted",
					children: cronLabel(habit.frequencyCron)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "tabular-nums text-sm text-muted",
				children: [habit.streakCount, " day streak"]
			})
		]
	});
}
function TaskRow({ board, task, busy, onToggle }) {
	const milestone = board.milestones.find((item) => item.id === task.milestoneId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		disabled: busy,
		onClick: () => onToggle(task.id),
		className: "flex w-full items-start gap-3 rounded-lg border border-line bg-card p-3 text-left",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line",
			children: task.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }) : null
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-sm font-medium text-ink",
			children: task.name
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "block text-sm text-muted",
			children: [milestone?.name ?? "Milestone", task.dueDate ? ` · ${task.dueDate < board.today ? "Was due" : "Due"} ${prettyDate(task.dueDate, board.today)}` : ""]
		})] })]
	});
}
function RoadmapPanel({ board, busy, onStatus, onToggleTask, onAddTask, onDeleteTask, onDeleteMilestone, onDeleteGoal, onPlan }) {
	const [mode, setMode] = (0, import_react.useState)("board");
	const [goalId, setGoalId] = (0, import_react.useState)("all");
	const milestones = board.milestones.filter((milestone) => goalId === "all" || milestone.goalId === goalId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-3xl md:text-4xl",
					children: "Roadmap"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Linear milestones. Habits live on their own desk."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					onClick: onPlan,
					children: "New plan"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: mode === "board" ? "primary" : "secondary",
					onClick: () => setMode("board"),
					children: "Board"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: mode === "timeline" ? "primary" : "secondary",
					onClick: () => setMode("timeline"),
					children: "Timeline"
				})]
			}),
			board.goals.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: goalId === "all" ? "primary" : "ghost",
					onClick: () => setGoalId("all"),
					children: "All goals"
				}), board.goals.map((goal) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: goalId === goal.id ? "primary" : "ghost",
					onClick: () => setGoalId(goal.id),
					children: goal.title
				}, goal.id))]
			}) : null,
			board.goals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No milestones yet."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-3",
				onClick: onPlan,
				children: "Plan a goal"
			})] }) : mode === "board" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 md:grid-cols-3",
				children: STATUSES.map((column) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium text-muted",
						children: column.label
					}), milestones.filter((milestone) => milestone.status === column.id).map((milestone) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MilestoneCard, {
						board,
						milestone,
						busy,
						onStatus,
						onToggleTask,
						onAddTask,
						onDeleteTask,
						onDeleteMilestone,
						onDeleteGoal
					}, milestone.id))]
				}, column.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-0",
				children: [...milestones].sort((a, b) => (a.targetDate ?? "9999").localeCompare(b.targetDate ?? "9999")).map((milestone) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-[1rem_1fr] gap-x-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mt-3 size-2.5 rounded-full bg-pine" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-px flex-1 bg-line" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pb-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MilestoneCard, {
							board,
							milestone,
							busy,
							onStatus,
							onToggleTask,
							onAddTask,
							onDeleteTask,
							onDeleteMilestone,
							onDeleteGoal
						})
					})]
				}, milestone.id))
			})
		]
	});
}
function MilestoneCard({ board, milestone, busy, onStatus, onToggleTask, onAddTask, onDeleteTask, onDeleteMilestone, onDeleteGoal }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [taskName, setTaskName] = (0, import_react.useState)("");
	const [armed, setArmed] = (0, import_react.useState)(null);
	const tasks = tasksFor(board, milestone.id);
	const done = tasks.filter((task) => task.done).length;
	const pct = tasks.length ? Math.round(done / tasks.length * 100) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted",
			children: goalTitle(board, milestone.goalId)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "mt-1 text-base font-medium text-ink",
			children: milestone.name
		}),
		milestone.detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted",
			children: milestone.detail
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-2 text-sm tabular-nums text-muted",
			children: [milestone.targetDate ? prettyDate(milestone.targetDate, board.today) : "No date", tasks.length ? ` · ${done}/${tasks.length}` : ""]
		}),
		tasks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2 h-1 overflow-hidden rounded-full bg-line",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-full bg-pine",
				style: { width: `${pct}%` }
			})
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 flex flex-wrap gap-1",
			children: STATUSES.map((status) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: milestone.status === status.id ? "primary" : "ghost",
				disabled: busy,
				onClick: () => onStatus(milestone.id, status.id),
				children: status.label
			}, status.id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "mt-3 text-sm text-muted hover:text-ink",
			onClick: () => setOpen((v) => !v),
			children: open ? "Hide tasks" : "Tasks"
		}),
		open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 space-y-2",
			children: [
				tasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: busy,
						onClick: () => onToggleTask(task.id),
						className: "flex min-w-0 flex-1 items-start gap-2 text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border", task.done ? "border-pine bg-pine text-paper" : "border-line"),
							children: task.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3" }) : null
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: cn(task.done && "text-muted"),
							children: [task.name, task.dueDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-faint",
								children: prettyDate(task.dueDate, board.today)
							}) : null]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "quiet",
						disabled: busy,
						onClick: () => onDeleteTask(task.id),
						children: "Remove"
					})]
				}, task.id)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "flex gap-2",
					onSubmit: (event) => {
						event.preventDefault();
						if (!taskName.trim()) return;
						onAddTask(milestone.id, taskName.trim());
						setTaskName("");
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: taskName,
						onChange: (event) => setTaskName(event.target.value),
						placeholder: "Add a task",
						"aria-label": "New task"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "secondary",
						disabled: busy,
						children: "Add"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "quiet",
						disabled: busy,
						onClick: () => {
							if (armed === "milestone") onDeleteMilestone(milestone.id);
							else setArmed("milestone");
						},
						children: armed === "milestone" ? "Confirm remove milestone" : "Remove milestone"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "quiet",
						disabled: busy,
						onClick: () => {
							if (armed === "goal") onDeleteGoal(milestone.goalId);
							else setArmed("goal");
						},
						children: armed === "goal" ? "Confirm remove goal" : "Remove whole goal"
					})]
				})
			]
		}) : null
	] });
}
function HabitsPanel({ board, busy, onToggleHabit, onCreate, onDelete }) {
	const [name, setName] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [frequencyCron, setFrequencyCron] = (0, import_react.useState)(CRON_PRESETS.daily);
	const [armed, setArmed] = (0, import_react.useState)(null);
	const days = Array.from({ length: 14 }, (_, index) => addDays(board.today, index - 13));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl md:text-4xl",
				children: "Habits"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-prose text-sm text-muted",
				children: "Recurring routines. They never sit on the milestone board, and a missed day does not turn the roadmap red."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3",
				onSubmit: (event) => {
					event.preventDefault();
					if (!name.trim()) return;
					onCreate({
						name: name.trim(),
						note: note.trim(),
						frequencyCron
					});
					setName("");
					setNote("");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "habit-name",
						children: "New habit"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "habit-name",
						value: name,
						onChange: (event) => setName(event.target.value),
						placeholder: "Evening stretch"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "habit-note",
						children: "Note"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "habit-note",
						value: note,
						onChange: (event) => setNote(event.target.value),
						placeholder: "Optional"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "habit-cadence",
						children: "Cadence"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						id: "habit-cadence",
						value: frequencyCron,
						onChange: (event) => setFrequencyCron(event.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: CRON_PRESETS.daily,
								children: "Every day"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: CRON_PRESETS.weekdays,
								children: "Weekdays"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: CRON_PRESETS.mwf,
								children: "Mon, Wed, Fri"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: CRON_PRESETS.weekends,
								children: "Weekends"
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						disabled: busy || !name.trim(),
						className: "w-full sm:w-auto",
						children: "Add habit"
					})
				]
			}) }),
			board.habits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No habits yet."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3",
				children: board.habits.map((habit) => {
					const doneToday = board.logs.some((log) => log.habitId === habit.id && log.completedOn === board.today);
					const due = isScheduled(habit.frequencyCron, board.today, habit.pausedUntil);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-base font-medium",
									children: habit.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted",
									children: [cronLabel(habit.frequencyCron), habit.pausedUntil && habit.pausedUntil >= board.today ? ` · resting through ${prettyDate(habit.pausedUntil, board.today)}` : ""]
								}),
								habit.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted",
									children: habit.note
								}) : null
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "tabular-nums text-sm text-muted",
								children: [habit.streakCount, " day streak"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 flex gap-1",
							"aria-hidden": "true",
							children: days.map((day) => {
								const scheduled = isScheduled(habit.frequencyCron, day, habit.pausedUntil);
								const logged = board.logs.some((log) => log.habitId === habit.id && log.completedOn === day);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: prettyDate(day, board.today),
									className: cn("size-2.5 rounded-sm", !scheduled && "bg-line/70", scheduled && logged && "bg-pine", scheduled && !logged && day === board.today && "border-2 border-pine", scheduled && !logged && day < board.today && "border border-line", scheduled && !logged && day > board.today && "bg-line")
								}, day);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: doneToday ? "primary" : "secondary",
								disabled: busy || !due,
								onClick: () => onToggleHabit(habit.id),
								children: doneToday ? "Checked today" : due ? "Check today" : "Not scheduled today"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "quiet",
								disabled: busy,
								onClick: () => {
									if (armed === habit.id) onDelete(habit.id);
									else setArmed(habit.id);
								},
								children: armed === habit.id ? "Confirm remove" : "Remove"
							})]
						})
					] }) }, habit.id);
				})
			})
		]
	});
}
var KINDS = [
	{
		id: "career",
		label: "Career"
	},
	{
		id: "study",
		label: "Study"
	},
	{
		id: "life",
		label: "Life"
	}
];
var LEVELS = [
	{
		id: "new",
		label: "New to this"
	},
	{
		id: "some",
		label: "Some exposure"
	},
	{
		id: "practicing",
		label: "Practicing regularly"
	},
	{
		id: "working",
		label: "Already doing it at work"
	}
];
var HOURS = [
	4,
	8,
	12,
	20
];
var MONTHS = [
	3,
	6,
	12
];
function blankMilestone() {
	return {
		name: "",
		detail: "",
		targetDate: "",
		tasks: [{
			name: "",
			dueDate: ""
		}]
	};
}
function PlanPanel({ onBoard, onCancel }) {
	const [step, setStep] = (0, import_react.useState)("title");
	const [title, setTitle] = (0, import_react.useState)("");
	const [intent, setIntent] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("career");
	const [milestones, setMilestones] = (0, import_react.useState)([blankMilestone()]);
	const [q, setQ] = (0, import_react.useState)(0);
	const [level, setLevel] = (0, import_react.useState)("some");
	const [hours, setHours] = (0, import_react.useState)(8);
	const [months, setMonths] = (0, import_react.useState)(6);
	const [constraints, setConstraints] = (0, import_react.useState)("");
	const [doneLooksLike, setDoneLooksLike] = (0, import_react.useState)("");
	const [proposal, setProposal] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [pending, setPending] = (0, import_react.useState)(false);
	async function draft() {
		setPending(true);
		setError(null);
		const intake = {
			title: title.trim(),
			intent: intent.trim(),
			kind,
			level,
			hoursPerWeek: hours,
			months,
			constraints: constraints.trim(),
			doneLooksLike: doneLooksLike.trim()
		};
		try {
			const result = await draftPlan({ data: {
				...intake,
				today: localToday()
			} });
			setProposal(result.proposal);
			setStep("review");
		} catch (caught) {
			setError(errorText(caught));
		} finally {
			setPending(false);
		}
	}
	async function saveManual() {
		setPending(true);
		setError(null);
		try {
			onBoard(await saveManualPlan({ data: {
				today: localToday(),
				title,
				intent,
				kind,
				milestones
			} }));
		} catch (caught) {
			setError(errorText(caught));
			setPending(false);
		}
	}
	async function saveProposal() {
		if (!proposal) return;
		setPending(true);
		setError(null);
		try {
			onBoard(await saveProposedPlan({ data: {
				today: localToday(),
				title,
				intent,
				kind,
				proposal
			} }));
		} catch (caught) {
			setError(errorText(caught));
			setPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-3xl md:text-4xl",
					children: "New plan"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "A goal is a line of milestones. Habits are added only if you want a rhythm."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "quiet",
					onClick: onCancel,
					children: "Close"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, { children: error }) : null,
			step === "title" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "goal-title",
						children: "Goal"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "goal-title",
						value: title,
						onChange: (event) => setTitle(event.target.value),
						placeholder: "Land a remote bioinformatics software role"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "goal-intent",
						children: "What done looks like, in one or two lines"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
						id: "goal-intent",
						value: intent,
						onChange: (event) => setIntent(event.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: KINDS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: kind === item.id ? "primary" : "secondary",
							onClick: () => setKind(item.id),
							children: item.label
						}, item.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: title.trim().length < 3,
						onClick: () => setStep("path"),
						children: "Continue"
					})
				]
			}) : null,
			step === "path" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "rounded-xl border border-line bg-card p-4 text-left hover:bg-paper",
						onClick: () => setStep("manual"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-medium",
							children: "I already have a plan"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-sm text-muted",
							children: "Lay in milestones, tasks, and dates yourself."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "rounded-xl border border-line bg-card p-4 text-left hover:bg-paper",
						onClick: () => {
							setQ(0);
							setStep("ask");
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-medium",
							children: "Build the plan with me"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-sm text-muted",
							children: "Five questions, then Grok drafts a roadmap you can edit."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "quiet",
						className: "justify-start px-0",
						onClick: () => setStep("title"),
						children: "Back"
					})
				]
			}) : null,
			step === "manual" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [milestones.map((milestone, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							htmlFor: `m-${index}`,
							children: ["Milestone ", index + 1]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: `m-${index}`,
							value: milestone.name,
							onChange: (event) => updateMilestone(index, { name: event.target.value })
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: `d-${index}`,
							children: "Detail"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: `d-${index}`,
							value: milestone.detail,
							onChange: (event) => updateMilestone(index, { detail: event.target.value })
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: `date-${index}`,
							children: "Target date"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: `date-${index}`,
							type: "date",
							value: milestone.targetDate,
							onChange: (event) => updateMilestone(index, { targetDate: event.target.value })
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium",
									children: "Tasks"
								}),
								milestone.tasks.map((task, taskIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-2 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										"aria-label": `Task ${taskIndex + 1}`,
										value: task.name,
										onChange: (event) => updateTask(index, taskIndex, { name: event.target.value }),
										placeholder: "Task"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										"aria-label": `Due date ${taskIndex + 1}`,
										type: "date",
										value: task.dueDate,
										onChange: (event) => updateTask(index, taskIndex, { dueDate: event.target.value })
									})]
								}, taskIndex)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "secondary",
									onClick: () => updateMilestone(index, { tasks: [...milestone.tasks, {
										name: "",
										dueDate: ""
									}] }),
									children: "Add task"
								})
							]
						})
					]
				}, index)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							onClick: () => setMilestones((list) => [...list, blankMilestone()]),
							children: "Add milestone"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: pending,
							onClick: () => void saveManual(),
							children: pending ? "Saving…" : "Save plan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "quiet",
							onClick: () => setStep("path"),
							children: "Back"
						})
					]
				})]
			}) : null,
			step === "ask" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm tabular-nums text-muted",
						children: [q + 1, " / 5"]
					}),
					q === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceList, {
						legend: "Where are you starting?",
						value: level,
						options: LEVELS,
						onChange: setLevel
					}) : null,
					q === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceList, {
						legend: "Hours you can give this each week",
						value: String(hours),
						options: HOURS.map((value) => ({
							id: String(value),
							label: `${value} hours`
						})),
						onChange: (value) => setHours(Number(value))
					}) : null,
					q === 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceList, {
						legend: "How long should the roadmap run?",
						value: String(months),
						options: MONTHS.map((value) => ({
							id: String(value),
							label: `${value} months`
						})),
						onChange: (value) => setMonths(Number(value))
					}) : null,
					q === 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "constraints",
						children: "Constraints"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
						id: "constraints",
						value: constraints,
						onChange: (event) => setConstraints(event.target.value),
						placeholder: "A job, caregiving, travel — or leave this blank."
					})] }) : null,
					q === 4 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "done",
						children: "What should exist when this is done?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
						id: "done",
						value: doneLooksLike,
						onChange: (event) => setDoneLooksLike(event.target.value),
						placeholder: "A portfolio repo, a certificate, eight applications…"
					})] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							onClick: () => {
								if (q === 0) setStep("path");
								else setQ((value) => value - 1);
							},
							children: "Back"
						}), q < 4 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => setQ((value) => value + 1),
							children: "Next"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: pending,
							onClick: () => void draft(),
							children: pending ? "Drafting the roadmap…" : "Draft the roadmap"
						})]
					})
				]
			}) : null,
			step === "review" && proposal ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Drafted by Grok. Edit anything, then save."
					}),
					proposal.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-ink",
						children: proposal.summary
					}) : null,
					proposal.milestones.map((milestone, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": `Milestone ${index + 1}`,
								value: milestone.name,
								onChange: (event) => patchMilestone(index, { name: event.target.value })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Detail",
								value: milestone.detail,
								onChange: (event) => patchMilestone(index, { detail: event.target.value })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Target date",
								type: "date",
								value: milestone.targetDate,
								onChange: (event) => patchMilestone(index, { targetDate: event.target.value })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1 text-sm text-muted",
								children: milestone.tasks.map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [task.name, task.dueDate ? ` · ${task.dueDate}` : ""] }, task.name))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "quiet",
								onClick: () => setProposal({
									...proposal,
									milestones: proposal.milestones.filter((_, item) => item !== index)
								}),
								children: "Remove milestone"
							})
						]
					}, index)),
					proposal.habits.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium",
						children: "Suggested habits"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-2 text-sm",
						children: proposal.habits.map((habit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: habit.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted",
								children: [" · ", cronLabel(habit.frequencyCron || CRON_PRESETS.daily)]
							}),
							habit.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-muted",
								children: habit.note
							}) : null
						] }, habit.name))
					})] }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: pending || proposal.milestones.length === 0,
							onClick: () => void saveProposal(),
							children: pending ? "Saving…" : "Save roadmap"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							onClick: () => setStep("ask"),
							children: "Back to questions"
						})]
					})
				]
			}) : null
		]
	});
	function updateMilestone(index, patch) {
		setMilestones((list) => list.map((item, i) => i === index ? {
			...item,
			...patch
		} : item));
	}
	function updateTask(milestoneIndex, taskIndex, patch) {
		setMilestones((list) => list.map((item, i) => i === milestoneIndex ? {
			...item,
			tasks: item.tasks.map((task, j) => j === taskIndex ? {
				...task,
				...patch
			} : task)
		} : item));
	}
	function patchMilestone(index, patch) {
		setProposal((current) => current ? {
			...current,
			milestones: current.milestones.map((item, i) => i === index ? {
				...item,
				...patch
			} : item)
		} : current);
	}
}
function ChoiceList({ legend, value, options, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
			className: "text-base font-medium text-ink",
			children: legend
		}), options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: value === option.id ? "primary" : "secondary",
			className: "w-full justify-start",
			onClick: () => onChange(option.id),
			children: option.label
		}, option.id))]
	});
}
var NAV = [
	{
		id: "today",
		label: "Today",
		icon: Sun
	},
	{
		id: "roadmap",
		label: "Roadmap",
		icon: Route
	},
	{
		id: "habits",
		label: "Habits",
		icon: Repeat
	},
	{
		id: "plan",
		label: "New plan",
		icon: Plus
	}
];
function Desk() {
	const [view, setView] = (0, import_react.useState)("today");
	const [board, setBoard] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancel = false;
		openDesk({ data: { today: localToday() } }).then((next) => {
			if (!cancel) setBoard(next);
		}).catch((caught) => {
			if (!cancel) setError(errorText(caught));
		}).finally(() => {
			if (!cancel) setLoading(false);
		});
		return () => {
			cancel = true;
		};
	}, []);
	async function commit(run) {
		if (busy) return;
		setBusy(true);
		setError(null);
		try {
			setBoard(await run());
		} catch (caught) {
			setError(errorText(caught));
			try {
				setBoard(await openDesk({ data: { today: localToday() } }));
			} catch {}
		} finally {
			setBusy(false);
		}
	}
	const today = () => localToday();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-paper text-ink md:flex",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "hidden w-56 shrink-0 flex-col justify-between border-r border-line md:flex",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl",
						children: "Meridian"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Goals and habits"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex flex-col gap-1 px-3",
					"aria-label": "Desk",
					children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavButton, {
						item,
						active: view === item.id,
						onSelect: setView
					}, item.id))
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center justify-between border-b border-line px-4 py-3 md:hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-xl",
						children: "Meridian"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "safe-bottom mx-auto w-full max-w-5xl px-4 py-6 md:px-8 md:py-8",
					children: [error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, { children: error })
					}) : null, loading || !board ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-40 animate-pulse rounded-md bg-line" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-4 h-32 animate-pulse rounded-xl bg-line" })] }) : view === "today" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TodayPanel, {
						board,
						busy,
						onToggleHabit: (habitId) => commit(() => toggleHabitDay({ data: {
							today: today(),
							habitId
						} })),
						onToggleTask: (taskId) => commit(() => toggleTaskDone({ data: {
							today: today(),
							taskId
						} })),
						onResolve: (interventionId, choice) => commit(() => resolveNote({ data: {
							today: today(),
							interventionId,
							choice
						} })),
						onDismiss: (interventionId) => commit(() => dismissNote({ data: {
							today: today(),
							interventionId
						} })),
						onStarter: () => commit(() => loadSampleDesk({ data: { today: today() } })),
						onPlan: () => setView("plan"),
						onHabits: () => setView("habits")
					}) : view === "roadmap" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoadmapPanel, {
						board,
						busy,
						onStatus: (milestoneId, status) => commit(() => setMilestoneStatus({ data: {
							today: today(),
							milestoneId,
							status
						} })),
						onToggleTask: (taskId) => commit(() => toggleTaskDone({ data: {
							today: today(),
							taskId
						} })),
						onAddTask: (milestoneId, name) => commit(() => addMilestoneTask({ data: {
							today: today(),
							milestoneId,
							name
						} })),
						onDeleteTask: (taskId) => commit(() => removeTask({ data: {
							today: today(),
							taskId
						} })),
						onDeleteMilestone: (milestoneId) => commit(() => removeMilestone({ data: {
							today: today(),
							milestoneId
						} })),
						onDeleteGoal: (goalId) => commit(() => removeGoal({ data: {
							today: today(),
							goalId
						} })),
						onPlan: () => setView("plan")
					}) : view === "habits" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HabitsPanel, {
						board,
						busy,
						onToggleHabit: (habitId) => commit(() => toggleHabitDay({ data: {
							today: today(),
							habitId
						} })),
						onCreate: (input) => commit(() => addHabit({ data: {
							today: today(),
							...input
						} })),
						onDelete: (habitId) => commit(() => removeHabit({ data: {
							today: today(),
							habitId
						} }))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanPanel, {
						onCancel: () => setView("today"),
						onBoard: (next) => {
							setBoard(next);
							setView("roadmap");
						}
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "dock fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper md:hidden",
				"aria-label": "Desk",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-4",
					children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-current": view === item.id ? "page" : void 0,
						onClick: () => setView(item.id),
						className: cn("flex h-14 flex-col items-center justify-center gap-1 text-xs", view === item.id ? "text-pine" : "text-muted"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, {
							className: "size-5",
							strokeWidth: 1.75
						}), item.label]
					}, item.id))
				})
			})
		]
	});
}
function NavButton({ item, active, onSelect }) {
	const Icon = item.icon;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		variant: "ghost",
		className: cn("w-full justify-start", active && "bg-pine-soft"),
		"aria-current": active ? "page" : void 0,
		onClick: () => onSelect(item.id),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			className: "size-4",
			strokeWidth: 1.75
		}), item.label]
	});
}
function Home() {
	const { user, isPending } = useCurrentUserState();
	const [mounted, setMounted] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setMounted(true), []);
	if (!mounted || isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppSkeleton, {});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landing, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desk, {});
}
//#endregion
export { Home as component };
