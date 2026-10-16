import { useState } from "react";
import { Check } from "lucide-react";
import {
  addDays,
  cronLabel,
  isScheduled,
  prettyDate,
  weekdayName,
} from "@/lib/meridian/schedule";
import type { Board, Choice, Habit, Milestone, Status, Task } from "@/lib/meridian/types";
import { cn } from "@/lib/utils";
import { Button, Card, Input, Label, Select } from "@/components/ui";
import { CRON_PRESETS } from "@/lib/meridian/schedule";

const STATUSES: { id: Status; label: string }[] = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "Doing" },
  { id: "done", label: "Done" },
];

function goalTitle(board: Board, goalId: string) {
  return board.goals.find((goal) => goal.id === goalId)?.title ?? "Goal";
}

function tasksFor(board: Board, milestoneId: string) {
  return board.tasks.filter((task) => task.milestoneId === milestoneId);
}

export function TodayPanel({
  board,
  busy,
  onToggleHabit,
  onToggleTask,
  onResolve,
  onDismiss,
  onStarter,
  onPlan,
  onHabits,
}: {
  board: Board;
  busy: boolean;
  onToggleHabit: (id: string) => void;
  onToggleTask: (id: string) => void;
  onResolve: (id: string, choice: Choice) => void;
  onDismiss: (id: string) => void;
  onStarter: () => void;
  onPlan: () => void;
  onHabits: () => void;
}) {
  const due = board.habits.filter((habit) => isScheduled(habit.frequencyCron, board.today, habit.pausedUntil));
  const resting = board.habits.filter((habit) => habit.pausedUntil && habit.pausedUntil >= board.today);
  const openTasks = board.tasks.filter((task) => !task.done && task.dueDate && task.dueDate <= board.today);
  const notes = board.interventions.filter((item) => item.status === "open");
  const applied = board.interventions.filter((item) => item.status === "applied" && item.resolution);
  const empty = board.goals.length === 0 && board.habits.length === 0;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl text-ink md:text-4xl">{weekdayName(board.today)} desk</h1>
        <p className="mt-1 text-sm text-muted">{prettyDate(board.today)}</p>
      </header>

      {notes.map((note) => (
        <Card key={note.id} className="rise bg-pine-soft">
          <p className="font-display text-xl leading-snug text-ink">{note.prompt}</p>
          <p className="mt-2 text-sm text-muted">This rewrites dates. It does not keep a transcript.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {note.kind === "milestone" ? (
              <>
                <Button disabled={busy} onClick={() => onResolve(note.id, "spread")}>
                  Spread two weeks
                </Button>
                <Button variant="secondary" disabled={busy} onClick={() => onResolve(note.id, "shift")}>
                  Move the finish line
                </Button>
              </>
            ) : (
              <>
                <Button disabled={busy} onClick={() => onResolve(note.id, "ease")}>
                  Rest for a week
                </Button>
                <Button variant="secondary" disabled={busy} onClick={() => onResolve(note.id, "restart")}>
                  Keep the rhythm
                </Button>
              </>
            )}
            <Button variant="quiet" disabled={busy} onClick={() => onDismiss(note.id)}>
              Not now
            </Button>
          </div>
        </Card>
      ))}

      {applied.map((note) => (
        <Card key={note.id}>
          <p className="text-sm text-ink">{note.resolution}</p>
          <Button variant="quiet" className="mt-2 px-0" disabled={busy} onClick={() => onDismiss(note.id)}>
            Dismiss
          </Button>
        </Card>
      ))}

      {empty ? (
        <Card>
          <h2 className="font-display text-2xl">Nothing on the desk yet</h2>
          <p className="mt-2 max-w-prose text-sm text-muted">
            Start with your own goal, or open a sample: a remote bioinformatics software role, a strength
            split, and a skincare habit that has already gone quiet — so you can see a rewrite.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button disabled={busy} onClick={onPlan}>
              Plan a goal
            </Button>
            <Button variant="secondary" disabled={busy} onClick={onStarter}>
              Open the sample desk
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-medium text-ink">Habits due</h2>
              <button type="button" className="text-sm text-muted hover:text-ink" onClick={onHabits}>
                All habits
              </button>
            </div>
            {due.length === 0 ? (
              <p className="text-sm text-muted">Nothing scheduled today.</p>
            ) : (
              due.map((habit) => (
                <HabitCheck key={habit.id} habit={habit} board={board} busy={busy} onToggle={onToggleHabit} />
              ))
            )}
            {resting.length > 0 ? (
              <p className="text-sm text-muted">
                Resting: {resting.map((habit) => habit.name).join(", ")}
                {resting[0]?.pausedUntil ? ` through ${prettyDate(resting[0].pausedUntil, board.today)}` : ""}.
              </p>
            ) : null}
          </section>
          <section className="space-y-3">
            <h2 className="text-sm font-medium text-ink">Open work</h2>
            {openTasks.length === 0 ? (
              <p className="text-sm text-muted">No milestone tasks dated for today or earlier.</p>
            ) : (
              openTasks.map((task) => <TaskRow key={task.id} board={board} task={task} busy={busy} onToggle={onToggleTask} />)
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function HabitCheck({
  habit,
  board,
  busy,
  onToggle,
}: {
  habit: Habit;
  board: Board;
  busy: boolean;
  onToggle: (id: string) => void;
}) {
  const done = board.logs.some((log) => log.habitId === habit.id && log.completedOn === board.today);
  return (
    <button
      type="button"
      disabled={busy}
      aria-pressed={done}
      onClick={() => onToggle(habit.id)}
      className="flex w-full items-center gap-3 rounded-lg border border-line bg-card p-3 text-left"
    >
      <span
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-full border",
          done ? "border-pine bg-pine text-paper" : "border-line bg-card",
        )}
      >
        {done ? <Check className="size-3.5" strokeWidth={2.5} /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-ink">{habit.name}</span>
        <span className="block text-sm text-muted">{cronLabel(habit.frequencyCron)}</span>
      </span>
      <span className="tabular-nums text-sm text-muted">{habit.streakCount} day streak</span>
    </button>
  );
}

function TaskRow({
  board,
  task,
  busy,
  onToggle,
}: {
  board: Board;
  task: Task;
  busy: boolean;
  onToggle: (id: string) => void;
}) {
  const milestone = board.milestones.find((item) => item.id === task.milestoneId);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => onToggle(task.id)}
      className="flex w-full items-start gap-3 rounded-lg border border-line bg-card p-3 text-left"
    >
      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-line">
        {task.done ? <Check className="size-3.5" /> : null}
      </span>
      <span>
        <span className="block text-sm font-medium text-ink">{task.name}</span>
        <span className="block text-sm text-muted">
          {milestone?.name ?? "Milestone"}
          {task.dueDate
            ? ` · ${task.dueDate < board.today ? "Was due" : "Due"} ${prettyDate(task.dueDate, board.today)}`
            : ""}
        </span>
      </span>
    </button>
  );
}

export function RoadmapPanel({
  board,
  busy,
  onStatus,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onDeleteMilestone,
  onDeleteGoal,
  onPlan,
}: {
  board: Board;
  busy: boolean;
  onStatus: (id: string, status: Status) => void;
  onToggleTask: (id: string) => void;
  onAddTask: (milestoneId: string, name: string) => void;
  onDeleteTask: (id: string) => void;
  onDeleteMilestone: (id: string) => void;
  onDeleteGoal: (id: string) => void;
  onPlan: () => void;
}) {
  const [mode, setMode] = useState<"board" | "timeline">("board");
  const [goalId, setGoalId] = useState<string>("all");
  const milestones = board.milestones.filter((milestone) => goalId === "all" || milestone.goalId === goalId);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl md:text-4xl">Roadmap</h1>
          <p className="mt-1 text-sm text-muted">Linear milestones. Habits live on their own desk.</p>
        </div>
        <Button variant="secondary" onClick={onPlan}>
          New plan
        </Button>
      </header>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={mode === "board" ? "primary" : "secondary"} onClick={() => setMode("board")}>
          Board
        </Button>
        <Button
          size="sm"
          variant={mode === "timeline" ? "primary" : "secondary"}
          onClick={() => setMode("timeline")}
        >
          Timeline
        </Button>
      </div>
      {board.goals.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={goalId === "all" ? "primary" : "ghost"} onClick={() => setGoalId("all")}>
            All goals
          </Button>
          {board.goals.map((goal) => (
            <Button
              key={goal.id}
              size="sm"
              variant={goalId === goal.id ? "primary" : "ghost"}
              onClick={() => setGoalId(goal.id)}
            >
              {goal.title}
            </Button>
          ))}
        </div>
      ) : null}
      {board.goals.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">No milestones yet.</p>
          <Button className="mt-3" onClick={onPlan}>
            Plan a goal
          </Button>
        </Card>
      ) : mode === "board" ? (
        <div className="grid gap-4 md:grid-cols-3">
          {STATUSES.map((column) => (
            <div key={column.id} className="space-y-3">
              <h2 className="text-sm font-medium text-muted">{column.label}</h2>
              {milestones
                .filter((milestone) => milestone.status === column.id)
                .map((milestone) => (
                  <MilestoneCard
                    key={milestone.id}
                    board={board}
                    milestone={milestone}
                    busy={busy}
                    onStatus={onStatus}
                    onToggleTask={onToggleTask}
                    onAddTask={onAddTask}
                    onDeleteTask={onDeleteTask}
                    onDeleteMilestone={onDeleteMilestone}
                    onDeleteGoal={onDeleteGoal}
                  />
                ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-0">
          {[...milestones]
            .sort((a, b) => (a.targetDate ?? "9999").localeCompare(b.targetDate ?? "9999"))
            .map((milestone) => (
              <div key={milestone.id} className="grid grid-cols-[1rem_1fr] gap-x-4">
                <div className="flex flex-col items-center">
                  <span className="mt-3 size-2.5 rounded-full bg-pine" />
                  <span className="w-px flex-1 bg-line" />
                </div>
                <div className="pb-4">
                  <MilestoneCard
                    board={board}
                    milestone={milestone}
                    busy={busy}
                    onStatus={onStatus}
                    onToggleTask={onToggleTask}
                    onAddTask={onAddTask}
                    onDeleteTask={onDeleteTask}
                    onDeleteMilestone={onDeleteMilestone}
                    onDeleteGoal={onDeleteGoal}
                  />
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function MilestoneCard({
  board,
  milestone,
  busy,
  onStatus,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onDeleteMilestone,
  onDeleteGoal,
}: {
  board: Board;
  milestone: Milestone;
  busy: boolean;
  onStatus: (id: string, status: Status) => void;
  onToggleTask: (id: string) => void;
  onAddTask: (milestoneId: string, name: string) => void;
  onDeleteTask: (id: string) => void;
  onDeleteMilestone: (id: string) => void;
  onDeleteGoal: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [taskName, setTaskName] = useState("");
  const [armed, setArmed] = useState<"milestone" | "goal" | null>(null);
  const tasks = tasksFor(board, milestone.id);
  const done = tasks.filter((task) => task.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <Card>
      <p className="text-xs text-muted">{goalTitle(board, milestone.goalId)}</p>
      <h3 className="mt-1 text-base font-medium text-ink">{milestone.name}</h3>
      {milestone.detail ? <p className="mt-1 text-sm text-muted">{milestone.detail}</p> : null}
      <p className="mt-2 text-sm tabular-nums text-muted">
        {milestone.targetDate ? prettyDate(milestone.targetDate, board.today) : "No date"}
        {tasks.length ? ` · ${done}/${tasks.length}` : ""}
      </p>
      {tasks.length > 0 ? (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
          <div className="h-full bg-pine" style={{ width: `${pct}%` }} />
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-1">
        {STATUSES.map((status) => (
          <Button
            key={status.id}
            size="sm"
            variant={milestone.status === status.id ? "primary" : "ghost"}
            disabled={busy}
            onClick={() => onStatus(milestone.id, status.id)}
          >
            {status.label}
          </Button>
        ))}
      </div>
      <button type="button" className="mt-3 text-sm text-muted hover:text-ink" onClick={() => setOpen((v) => !v)}>
        {open ? "Hide tasks" : "Tasks"}
      </button>
      {open ? (
        <div className="mt-3 space-y-2">
          {tasks.map((task) => (
            <div key={task.id} className="flex items-start gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => onToggleTask(task.id)}
                className="flex min-w-0 flex-1 items-start gap-2 text-left text-sm"
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border",
                    task.done ? "border-pine bg-pine text-paper" : "border-line",
                  )}
                >
                  {task.done ? <Check className="size-3" /> : null}
                </span>
                <span className={cn(task.done && "text-muted")}>
                  {task.name}
                  {task.dueDate ? (
                    <span className="block text-xs text-faint">{prettyDate(task.dueDate, board.today)}</span>
                  ) : null}
                </span>
              </button>
              <Button size="sm" variant="quiet" disabled={busy} onClick={() => onDeleteTask(task.id)}>
                Remove
              </Button>
            </div>
          ))}
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!taskName.trim()) return;
              onAddTask(milestone.id, taskName.trim());
              setTaskName("");
            }}
          >
            <Input
              value={taskName}
              onChange={(event) => setTaskName(event.target.value)}
              placeholder="Add a task"
              aria-label="New task"
            />
            <Button type="submit" variant="secondary" disabled={busy}>
              Add
            </Button>
          </form>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              size="sm"
              variant="quiet"
              disabled={busy}
              onClick={() => {
                if (armed === "milestone") onDeleteMilestone(milestone.id);
                else setArmed("milestone");
              }}
            >
              {armed === "milestone" ? "Confirm remove milestone" : "Remove milestone"}
            </Button>
            <Button
              size="sm"
              variant="quiet"
              disabled={busy}
              onClick={() => {
                if (armed === "goal") onDeleteGoal(milestone.goalId);
                else setArmed("goal");
              }}
            >
              {armed === "goal" ? "Confirm remove goal" : "Remove whole goal"}
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}

export function HabitsPanel({
  board,
  busy,
  onToggleHabit,
  onCreate,
  onDelete,
}: {
  board: Board;
  busy: boolean;
  onToggleHabit: (id: string) => void;
  onCreate: (input: { name: string; note: string; frequencyCron: string }) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [frequencyCron, setFrequencyCron] = useState<string>(CRON_PRESETS.daily);
  const [armed, setArmed] = useState<string | null>(null);
  const days = Array.from({ length: 14 }, (_, index) => addDays(board.today, index - 13));

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-3xl md:text-4xl">Habits</h1>
        <p className="mt-1 max-w-prose text-sm text-muted">
          Recurring routines. They never sit on the milestone board, and a missed day does not turn the
          roadmap red.
        </p>
      </header>
      <Card>
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) return;
            onCreate({ name: name.trim(), note: note.trim(), frequencyCron });
            setName("");
            setNote("");
          }}
        >
          <div>
            <Label htmlFor="habit-name">New habit</Label>
            <Input id="habit-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Evening stretch" />
          </div>
          <div>
            <Label htmlFor="habit-note">Note</Label>
            <Input id="habit-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional" />
          </div>
          <div>
            <Label htmlFor="habit-cadence">Cadence</Label>
            <Select id="habit-cadence" value={frequencyCron} onChange={(event) => setFrequencyCron(event.target.value)}>
              <option value={CRON_PRESETS.daily}>Every day</option>
              <option value={CRON_PRESETS.weekdays}>Weekdays</option>
              <option value={CRON_PRESETS.mwf}>Mon, Wed, Fri</option>
              <option value={CRON_PRESETS.weekends}>Weekends</option>
            </Select>
          </div>
          <Button type="submit" disabled={busy || !name.trim()} className="w-full sm:w-auto">
            Add habit
          </Button>
        </form>
      </Card>
      {board.habits.length === 0 ? <p className="text-sm text-muted">No habits yet.</p> : null}
      <ul className="space-y-3">
        {board.habits.map((habit) => {
          const doneToday = board.logs.some(
            (log) => log.habitId === habit.id && log.completedOn === board.today,
          );
          const due = isScheduled(habit.frequencyCron, board.today, habit.pausedUntil);
          return (
            <li key={habit.id}>
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-medium">{habit.name}</h2>
                    <p className="text-sm text-muted">
                      {cronLabel(habit.frequencyCron)}
                      {habit.pausedUntil && habit.pausedUntil >= board.today
                        ? ` · resting through ${prettyDate(habit.pausedUntil, board.today)}`
                        : ""}
                    </p>
                    {habit.note ? <p className="mt-1 text-sm text-muted">{habit.note}</p> : null}
                  </div>
                  <p className="tabular-nums text-sm text-muted">{habit.streakCount} day streak</p>
                </div>
                <div className="mt-3 flex gap-1" aria-hidden="true">
                  {days.map((day) => {
                    const scheduled = isScheduled(habit.frequencyCron, day, habit.pausedUntil);
                    const logged = board.logs.some((log) => log.habitId === habit.id && log.completedOn === day);
                    return (
                      <span
                        key={day}
                        title={prettyDate(day, board.today)}
                        className={cn(
                          "size-2.5 rounded-sm",
                          !scheduled && "bg-line/70",
                          scheduled && logged && "bg-pine",
                          scheduled && !logged && day === board.today && "border-2 border-pine",
                          scheduled && !logged && day < board.today && "border border-line",
                          scheduled && !logged && day > board.today && "bg-line",
                        )}
                      />
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={doneToday ? "primary" : "secondary"}
                    disabled={busy || !due}
                    onClick={() => onToggleHabit(habit.id)}
                  >
                    {doneToday ? "Checked today" : due ? "Check today" : "Not scheduled today"}
                  </Button>
                  <Button
                    size="sm"
                    variant="quiet"
                    disabled={busy}
                    onClick={() => {
                      if (armed === habit.id) onDelete(habit.id);
                      else setArmed(habit.id);
                    }}
                  >
                    {armed === habit.id ? "Confirm remove" : "Remove"}
                  </Button>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
