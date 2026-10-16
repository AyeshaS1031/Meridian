import { n as createMiddleware } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/schedule-D1ms2btA.js
/**
* Auth middleware for server functions — the standard way to get the caller's
* verified user id. When deployed the session cookie is same-origin and rides
* along automatically. In the live preview the client also forwards the bearer
* token (partitioned cookies) via the `.client` hook below — call sites do not
* thread it themselves.
*
*   import { createServerFn } from "@tanstack/react-start";
*   import { getSql } from "@/lib/db";
*   import { authMiddleware } from "@/lib/auth/middleware";
*
*   export const listTodos = createServerFn({ method: "GET" })
*     .middleware([authMiddleware])
*     .handler(async ({ context }) => {
*       const sql = await getSql();
*       return sql`select * from todos where user_id = ${context.userId}`;
*     });
*
* Signed out with auth on (live preview included) -> throws `UnauthorizedError`
* (see `verify.server.ts`). With auth disabled (`VITE_AUTH_ENABLED=false`, the
* shipped default) it resolves the shared dev user — but throws instead when a
* `DATABASE_URL` is also set, so an app without sign-in must not use this at
* all. On the auth-on path, use it on every server function that touches
* per-user data and scope every query by `context.userId`.
*/
var authMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { getBearerToken } = await import("./client-1vAx-gM_.mjs").then((n) => n.n).then((n) => n.n);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-CGNg1r0B.mjs");
	const { requireUserId } = await import("./verify.server-DjExHrHG.mjs");
	assertSameSiteRequest();
	return next({ context: { userId: await requireUserId(context.bearerToken) } });
});
var ISO = /^\d{4}-\d{2}-\d{2}$/;
var MONTHS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
var WEEKDAYS = [
	"Sunday",
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday"
];
var CRON_PRESETS = {
	daily: "0 8 * * *",
	weekdays: "0 8 * * 1-5",
	mwf: "0 8 * * 1,3,5",
	weekends: "0 8 * * 0,6"
};
function isIsoDate(value) {
	if (typeof value !== "string" || !ISO.test(value)) return false;
	const [y, m, d] = value.split("-").map(Number);
	const dt = new Date(Date.UTC(y, m - 1, d));
	return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
function addDays(iso, days) {
	const [y, m, d] = iso.split("-").map(Number);
	const dt = new Date(Date.UTC(y, m - 1, d));
	dt.setUTCDate(dt.getUTCDate() + days);
	return dt.toISOString().slice(0, 10);
}
function daysBetween(from, to) {
	const a = Date.parse(`${from}T00:00:00Z`);
	const b = Date.parse(`${to}T00:00:00Z`);
	return Math.round((b - a) / 864e5);
}
function localToday(now = /* @__PURE__ */ new Date()) {
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
function prettyDate(iso, today) {
	if (!isIsoDate(iso)) return iso;
	const [y, m, d] = iso.split("-").map(Number);
	const label = `${MONTHS[m - 1]} ${d}`;
	if (today && today.slice(0, 4) !== iso.slice(0, 4)) return `${label}, ${y}`;
	return label;
}
function weekdayName(iso) {
	if (!isIsoDate(iso)) return "";
	const [y, m, d] = iso.split("-").map(Number);
	return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] ?? "";
}
function cronDays(cron) {
	const dow = cron.trim().split(/\s+/)[4] ?? "*";
	if (dow === "*" || dow === "?") return "all";
	const days = /* @__PURE__ */ new Set();
	for (const chunk of dow.split(",")) {
		if (!chunk) continue;
		if (chunk.includes("-")) {
			const [rawA, rawB] = chunk.split("-").map(Number);
			if (Number.isNaN(rawA) || Number.isNaN(rawB)) continue;
			const start = Math.min(rawA, rawB);
			const end = Math.max(rawA, rawB);
			for (let n = start; n <= end; n += 1) days.add((n % 7 + 7) % 7);
		} else {
			const n = Number(chunk);
			if (!Number.isNaN(n)) days.add((n % 7 + 7) % 7);
		}
	}
	return [...days].sort((a, b) => a - b);
}
function normalizeCron(input) {
	const value = typeof input === "string" ? input.trim() : "";
	if (Object.values(CRON_PRESETS).includes(value)) return value;
	const days = cronDays(value || CRON_PRESETS.daily);
	if (days === "all" || days.length === 0) return CRON_PRESETS.daily;
	return `0 8 * * ${days.join(",")}`;
}
function cronLabel(cron) {
	const days = cronDays(cron);
	if (days === "all") return "Every day";
	const names = [
		"Sun",
		"Mon",
		"Tue",
		"Wed",
		"Thu",
		"Fri",
		"Sat"
	];
	const key = days.join(",");
	if (key === "1,2,3,4,5") return "Weekdays";
	if (key === "0,6") return "Weekends";
	if (key === "1,3,5") return "Mon, Wed, Fri";
	return days.map((d) => names[d]).join(", ");
}
function isScheduled(cron, iso, pausedUntil) {
	if (pausedUntil && iso <= pausedUntil) return false;
	if (!isIsoDate(iso)) return false;
	const [y, m, d] = iso.split("-").map(Number);
	const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
	const days = cronDays(cron);
	if (days === "all") return true;
	return days.includes(dow);
}
function computeStreak(cron, pausedUntil, logged, today) {
	let streak = 0;
	for (let i = 0; i < 420; i += 1) {
		const date = addDays(today, -i);
		if (!isScheduled(cron, date, pausedUntil)) continue;
		if (logged.has(date)) streak += 1;
		else if (date === today) continue;
		else break;
	}
	return streak;
}
function consecutiveMisses(cron, pausedUntil, logged, today) {
	let missed = 0;
	for (let i = 1; i < 90; i += 1) {
		const date = addDays(today, -i);
		if (!isScheduled(cron, date, pausedUntil)) continue;
		if (logged.has(date)) break;
		missed += 1;
	}
	return missed;
}
function pastScheduled(cron, today, lookback) {
	const dates = [];
	for (let i = 1; i <= lookback; i += 1) {
		const date = addDays(today, -i);
		if (isScheduled(cron, date, null)) dates.push(date);
	}
	return dates;
}
function spreadDates(today, count, span = 14) {
	if (count <= 0) return [];
	return Array.from({ length: count }, (_, i) => addDays(today, Math.max(1, Math.round((i + 1) * span / count))));
}
function shiftDays(targetDate, today) {
	if (!targetDate || targetDate >= today) return 7;
	return Math.max(7, daysBetween(targetDate, today) + 7);
}
function asStatus(value) {
	if (value === "doing" || value === "done" || value === "todo") return value;
	return "todo";
}
//#endregion
export { weekdayName as _, computeStreak as a, daysBetween as c, localToday as d, normalizeCron as f, spreadDates as g, shiftDays as h, authMiddleware as i, isIsoDate as l, prettyDate as m, addDays as n, consecutiveMisses as o, pastScheduled as p, asStatus as r, cronLabel as s, CRON_PRESETS as t, isScheduled as u };
