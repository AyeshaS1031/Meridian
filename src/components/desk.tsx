import { useEffect, useState } from "react";
import { Plus, Repeat, Route, Sun } from "lucide-react";
import { UserButton } from "@/lib/auth/gates";
import {
  addHabit,
  addMilestoneTask,
  dismissNote,
  loadSampleDesk,
  openDesk,
  removeGoal,
  removeHabit,
  removeMilestone,
  removeTask,
  resolveNote,
  setMilestoneStatus,
  toggleHabitDay,
  toggleTaskDone,
} from "@/lib/meridian/api";
import { localToday } from "@/lib/meridian/schedule";
import type { Board, Choice, Status } from "@/lib/meridian/types";
import { cn, errorText } from "@/lib/utils";
import { Button, Notice } from "@/components/ui";
import { HabitsPanel, RoadmapPanel, TodayPanel } from "@/components/panels";
import { PlanPanel } from "@/components/plan-panel";

type View = "today" | "roadmap" | "habits" | "plan";

const NAV: { id: View; label: string; icon: typeof Sun }[] = [
  { id: "today", label: "Today", icon: Sun },
  { id: "roadmap", label: "Roadmap", icon: Route },
  { id: "habits", label: "Habits", icon: Repeat },
  { id: "plan", label: "New plan", icon: Plus },
];

export function Desk() {
  const [view, setView] = useState<View>("today");
  const [board, setBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    openDesk({ data: { today: localToday() } })
      .then((next) => {
        if (!cancel) setBoard(next);
      })
      .catch((caught) => {
        if (!cancel) setError(errorText(caught));
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, []);

  async function commit(run: () => Promise<Board>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      setBoard(await run());
    } catch (caught) {
      setError(errorText(caught));
      try {
        setBoard(await openDesk({ data: { today: localToday() } }));
      } catch {
        /* keep the message */
      }
    } finally {
      setBusy(false);
    }
  }

  const today = () => localToday();

  return (
    <div className="min-h-dvh bg-paper text-ink md:flex">
      <aside className="hidden w-56 shrink-0 flex-col justify-between border-r border-line md:flex">
        <div>
          <div className="px-4 py-6">
            <p className="font-display text-2xl">Meridian</p>
            <p className="text-sm text-muted">Goals and habits</p>
          </div>
          <nav className="flex flex-col gap-1 px-3" aria-label="Desk">
            {NAV.map((item) => (
              <NavButton key={item.id} item={item} active={view === item.id} onSelect={setView} />
            ))}
          </nav>
        </div>
        <div className="p-4">
          <UserButton />
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-line px-4 py-3 md:hidden">
          <p className="font-display text-xl">Meridian</p>
          <UserButton />
        </header>
        <main className="safe-bottom mx-auto w-full max-w-5xl px-4 py-6 md:px-8 md:py-8">
          {error ? (
            <div className="mb-4">
              <Notice>{error}</Notice>
            </div>
          ) : null}
          {loading || !board ? (
            <div>
              <div className="h-8 w-40 animate-pulse rounded-md bg-line" />
              <div className="mt-4 h-32 animate-pulse rounded-xl bg-line" />
            </div>
          ) : view === "today" ? (
            <TodayPanel
              board={board}
              busy={busy}
              onToggleHabit={(habitId) => commit(() => toggleHabitDay({ data: { today: today(), habitId } }))}
              onToggleTask={(taskId) => commit(() => toggleTaskDone({ data: { today: today(), taskId } }))}
              onResolve={(interventionId, choice) =>
                commit(() => resolveNote({ data: { today: today(), interventionId, choice } }))
              }
              onDismiss={(interventionId) =>
                commit(() => dismissNote({ data: { today: today(), interventionId } }))
              }
              onStarter={() => commit(() => loadSampleDesk({ data: { today: today() } }))}
              onPlan={() => setView("plan")}
              onHabits={() => setView("habits")}
            />
          ) : view === "roadmap" ? (
            <RoadmapPanel
              board={board}
              busy={busy}
              onStatus={(milestoneId, status) =>
                commit(() => setMilestoneStatus({ data: { today: today(), milestoneId, status } }))
              }
              onToggleTask={(taskId) => commit(() => toggleTaskDone({ data: { today: today(), taskId } }))}
              onAddTask={(milestoneId, name) =>
                commit(() => addMilestoneTask({ data: { today: today(), milestoneId, name } }))
              }
              onDeleteTask={(taskId) => commit(() => removeTask({ data: { today: today(), taskId } }))}
              onDeleteMilestone={(milestoneId) =>
                commit(() => removeMilestone({ data: { today: today(), milestoneId } }))
              }
              onDeleteGoal={(goalId) => commit(() => removeGoal({ data: { today: today(), goalId } }))}
              onPlan={() => setView("plan")}
            />
          ) : view === "habits" ? (
            <HabitsPanel
              board={board}
              busy={busy}
              onToggleHabit={(habitId) => commit(() => toggleHabitDay({ data: { today: today(), habitId } }))}
              onCreate={(input) => commit(() => addHabit({ data: { today: today(), ...input } }))}
              onDelete={(habitId) => commit(() => removeHabit({ data: { today: today(), habitId } }))}
            />
          ) : (
            <PlanPanel
              onCancel={() => setView("today")}
              onBoard={(next) => {
                setBoard(next);
                setView("roadmap");
              }}
            />
          )}
        </main>
      </div>
      <nav className="dock fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper md:hidden" aria-label="Desk">
        <div className="grid grid-cols-4">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={view === item.id ? "page" : undefined}
              onClick={() => setView(item.id)}
              className={cn(
                "flex h-14 flex-col items-center justify-center gap-1 text-xs",
                view === item.id ? "text-pine" : "text-muted",
              )}
            >
              <item.icon className="size-5" strokeWidth={1.75} />
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function NavButton({
  item,
  active,
  onSelect,
}: {
  item: (typeof NAV)[number];
  active: boolean;
  onSelect: (view: View) => void;
}) {
  const Icon = item.icon;
  return (
    <Button
      variant="ghost"
      className={cn("w-full justify-start", active && "bg-pine-soft")}
      aria-current={active ? "page" : undefined}
      onClick={() => onSelect(item.id)}
    >
      <Icon className="size-4" strokeWidth={1.75} />
      {item.label}
    </Button>
  );
}

export type { Choice, Status };
