import { AuthPanel } from "@/components/auth-panel";

export function AppSkeleton() {
  return (
    <div className="min-h-dvh bg-paper px-5 py-8 text-ink">
      <p className="font-display text-2xl">Meridian</p>
      <div className="mt-8 h-8 w-48 animate-pulse rounded-md bg-line" />
      <div className="mt-4 h-28 max-w-xl animate-pulse rounded-xl bg-line" />
    </div>
  );
}

export function Landing() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-5xl items-center gap-10 px-5 py-10 md:grid-cols-2 md:px-8">
      <div>
        <p className="font-display text-2xl text-ink">Meridian</p>
        <h1 className="mt-6 font-display text-4xl leading-tight text-ink md:text-5xl">
          Long goals and daily habits, on one desk.
        </h1>
        <p className="mt-4 max-w-prose text-base text-muted">
          Career milestones stay on a timeline. Routines stay on a streak. When a date slips,
          Meridian asks how to reshape the plan instead of painting the week red.
        </p>
        <ul className="mt-6 space-y-3 text-sm text-ink">
          <li>Write the milestones yourself, or answer five questions and let Grok draft them.</li>
          <li>Check off habits. Streaks are not project tasks.</li>
          <li>A slipped milestone opens a conversation, then the dates move.</li>
        </ul>
      </div>
      <AuthPanel />
    </main>
  );
}
