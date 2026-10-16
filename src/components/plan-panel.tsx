import { useState } from "react";
import { draftPlan, saveManualPlan, saveProposedPlan } from "@/lib/meridian/api";
import { CRON_PRESETS, cronLabel, localToday } from "@/lib/meridian/schedule";
import type { Board, DraftMilestone, GoalKind, Intake, Proposal } from "@/lib/meridian/types";
import { errorText } from "@/lib/utils";
import { Button, Card, Input, Label, Notice, TextArea } from "@/components/ui";

const KINDS: { id: GoalKind; label: string }[] = [
  { id: "career", label: "Career" },
  { id: "study", label: "Study" },
  { id: "life", label: "Life" },
];

const LEVELS = [
  { id: "new", label: "New to this" },
  { id: "some", label: "Some exposure" },
  { id: "practicing", label: "Practicing regularly" },
  { id: "working", label: "Already doing it at work" },
];

const HOURS = [4, 8, 12, 20];
const MONTHS = [3, 6, 12];

function blankMilestone(): DraftMilestone {
  return { name: "", detail: "", targetDate: "", tasks: [{ name: "", dueDate: "" }] };
}

export function PlanPanel({ onBoard, onCancel }: { onBoard: (board: Board) => void; onCancel: () => void }) {
  const [step, setStep] = useState<"title" | "path" | "manual" | "ask" | "review">("title");
  const [title, setTitle] = useState("");
  const [intent, setIntent] = useState("");
  const [kind, setKind] = useState<GoalKind>("career");
  const [milestones, setMilestones] = useState<DraftMilestone[]>([blankMilestone()]);
  const [q, setQ] = useState(0);
  const [level, setLevel] = useState("some");
  const [hours, setHours] = useState(8);
  const [months, setMonths] = useState(6);
  const [constraints, setConstraints] = useState("");
  const [doneLooksLike, setDoneLooksLike] = useState("");
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function draft() {
    setPending(true);
    setError(null);
    const intake: Intake = {
      title: title.trim(),
      intent: intent.trim(),
      kind,
      level,
      hoursPerWeek: hours,
      months,
      constraints: constraints.trim(),
      doneLooksLike: doneLooksLike.trim(),
    };
    try {
      const result = await draftPlan({ data: { ...intake, today: localToday() } });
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
      const board = await saveManualPlan({
        data: { today: localToday(), title, intent, kind, milestones },
      });
      onBoard(board);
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
      const board = await saveProposedPlan({
        data: { today: localToday(), title, intent, kind, proposal },
      });
      onBoard(board);
    } catch (caught) {
      setError(errorText(caught));
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl md:text-4xl">New plan</h1>
          <p className="mt-1 text-sm text-muted">A goal is a line of milestones. Habits are added only if you want a rhythm.</p>
        </div>
        <Button variant="quiet" onClick={onCancel}>
          Close
        </Button>
      </header>
      {error ? <Notice>{error}</Notice> : null}

      {step === "title" ? (
        <Card className="space-y-3">
          <div>
            <Label htmlFor="goal-title">Goal</Label>
            <Input
              id="goal-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Land a remote bioinformatics software role"
            />
          </div>
          <div>
            <Label htmlFor="goal-intent">What done looks like, in one or two lines</Label>
            <TextArea id="goal-intent" value={intent} onChange={(event) => setIntent(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            {KINDS.map((item) => (
              <Button key={item.id} size="sm" variant={kind === item.id ? "primary" : "secondary"} onClick={() => setKind(item.id)}>
                {item.label}
              </Button>
            ))}
          </div>
          <Button disabled={title.trim().length < 3} onClick={() => setStep("path")}>
            Continue
          </Button>
        </Card>
      ) : null}

      {step === "path" ? (
        <div className="grid gap-3">
          <button
            type="button"
            className="rounded-xl border border-line bg-card p-4 text-left hover:bg-paper"
            onClick={() => setStep("manual")}
          >
            <span className="block font-medium">I already have a plan</span>
            <span className="mt-1 block text-sm text-muted">Lay in milestones, tasks, and dates yourself.</span>
          </button>
          <button
            type="button"
            className="rounded-xl border border-line bg-card p-4 text-left hover:bg-paper"
            onClick={() => {
              setQ(0);
              setStep("ask");
            }}
          >
            <span className="block font-medium">Build the plan with me</span>
            <span className="mt-1 block text-sm text-muted">Five questions, then Grok drafts a roadmap you can edit.</span>
          </button>
          <Button variant="quiet" className="justify-start px-0" onClick={() => setStep("title")}>
            Back
          </Button>
        </div>
      ) : null}

      {step === "manual" ? (
        <div className="space-y-3">
          {milestones.map((milestone, index) => (
            <Card key={index} className="space-y-3">
              <div>
                <Label htmlFor={`m-${index}`}>Milestone {index + 1}</Label>
                <Input
                  id={`m-${index}`}
                  value={milestone.name}
                  onChange={(event) => updateMilestone(index, { name: event.target.value })}
                />
              </div>
              <div>
                <Label htmlFor={`d-${index}`}>Detail</Label>
                <Input
                  id={`d-${index}`}
                  value={milestone.detail}
                  onChange={(event) => updateMilestone(index, { detail: event.target.value })}
                />
              </div>
              <div>
                <Label htmlFor={`date-${index}`}>Target date</Label>
                <Input
                  id={`date-${index}`}
                  type="date"
                  value={milestone.targetDate}
                  onChange={(event) => updateMilestone(index, { targetDate: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Tasks</p>
                {milestone.tasks.map((task, taskIndex) => (
                  <div key={taskIndex} className="grid gap-2 sm:grid-cols-2">
                    <Input
                      aria-label={`Task ${taskIndex + 1}`}
                      value={task.name}
                      onChange={(event) => updateTask(index, taskIndex, { name: event.target.value })}
                      placeholder="Task"
                    />
                    <Input
                      aria-label={`Due date ${taskIndex + 1}`}
                      type="date"
                      value={task.dueDate}
                      onChange={(event) => updateTask(index, taskIndex, { dueDate: event.target.value })}
                    />
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    updateMilestone(index, { tasks: [...milestone.tasks, { name: "", dueDate: "" }] })
                  }
                >
                  Add task
                </Button>
              </div>
            </Card>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setMilestones((list) => [...list, blankMilestone()])}>
              Add milestone
            </Button>
            <Button disabled={pending} onClick={() => void saveManual()}>
              {pending ? "Saving…" : "Save plan"}
            </Button>
            <Button variant="quiet" onClick={() => setStep("path")}>
              Back
            </Button>
          </div>
        </div>
      ) : null}

      {step === "ask" ? (
        <Card className="space-y-4">
          <p className="text-sm tabular-nums text-muted">{q + 1} / 5</p>
          {q === 0 ? (
            <ChoiceList
              legend="Where are you starting?"
              value={level}
              options={LEVELS}
              onChange={setLevel}
            />
          ) : null}
          {q === 1 ? (
            <ChoiceList
              legend="Hours you can give this each week"
              value={String(hours)}
              options={HOURS.map((value) => ({ id: String(value), label: `${value} hours` }))}
              onChange={(value) => setHours(Number(value))}
            />
          ) : null}
          {q === 2 ? (
            <ChoiceList
              legend="How long should the roadmap run?"
              value={String(months)}
              options={MONTHS.map((value) => ({ id: String(value), label: `${value} months` }))}
              onChange={(value) => setMonths(Number(value))}
            />
          ) : null}
          {q === 3 ? (
            <div>
              <Label htmlFor="constraints">Constraints</Label>
              <TextArea
                id="constraints"
                value={constraints}
                onChange={(event) => setConstraints(event.target.value)}
                placeholder="A job, caregiving, travel — or leave this blank."
              />
            </div>
          ) : null}
          {q === 4 ? (
            <div>
              <Label htmlFor="done">What should exist when this is done?</Label>
              <TextArea
                id="done"
                value={doneLooksLike}
                onChange={(event) => setDoneLooksLike(event.target.value)}
                placeholder="A portfolio repo, a certificate, eight applications…"
              />
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                if (q === 0) setStep("path");
                else setQ((value) => value - 1);
              }}
            >
              Back
            </Button>
            {q < 4 ? (
              <Button onClick={() => setQ((value) => value + 1)}>Next</Button>
            ) : (
              <Button disabled={pending} onClick={() => void draft()}>
                {pending ? "Drafting the roadmap…" : "Draft the roadmap"}
              </Button>
            )}
          </div>
        </Card>
      ) : null}

      {step === "review" && proposal ? (
        <div className="space-y-3">
          <p className="text-sm text-muted">Drafted by Grok. Edit anything, then save.</p>
          {proposal.summary ? <p className="text-sm text-ink">{proposal.summary}</p> : null}
          {proposal.milestones.map((milestone, index) => (
            <Card key={index} className="space-y-2">
              <Input
                aria-label={`Milestone ${index + 1}`}
                value={milestone.name}
                onChange={(event) => patchMilestone(index, { name: event.target.value })}
              />
              <Input
                aria-label="Detail"
                value={milestone.detail}
                onChange={(event) => patchMilestone(index, { detail: event.target.value })}
              />
              <Input
                aria-label="Target date"
                type="date"
                value={milestone.targetDate}
                onChange={(event) => patchMilestone(index, { targetDate: event.target.value })}
              />
              <ul className="space-y-1 text-sm text-muted">
                {milestone.tasks.map((task) => (
                  <li key={task.name}>
                    {task.name}
                    {task.dueDate ? ` · ${task.dueDate}` : ""}
                  </li>
                ))}
              </ul>
              <Button
                size="sm"
                variant="quiet"
                onClick={() =>
                  setProposal({
                    ...proposal,
                    milestones: proposal.milestones.filter((_, item) => item !== index),
                  })
                }
              >
                Remove milestone
              </Button>
            </Card>
          ))}
          {proposal.habits.length > 0 ? (
            <Card>
              <h2 className="text-sm font-medium">Suggested habits</h2>
              <ul className="mt-2 space-y-2 text-sm">
                {proposal.habits.map((habit) => (
                  <li key={habit.name}>
                    <span className="font-medium">{habit.name}</span>
                    <span className="text-muted"> · {cronLabel(habit.frequencyCron || CRON_PRESETS.daily)}</span>
                    {habit.note ? <span className="block text-muted">{habit.note}</span> : null}
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button disabled={pending || proposal.milestones.length === 0} onClick={() => void saveProposal()}>
              {pending ? "Saving…" : "Save roadmap"}
            </Button>
            <Button variant="secondary" onClick={() => setStep("ask")}>
              Back to questions
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );

  function updateMilestone(index: number, patch: Partial<DraftMilestone>) {
    setMilestones((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function updateTask(milestoneIndex: number, taskIndex: number, patch: Partial<DraftMilestone["tasks"][number]>) {
    setMilestones((list) =>
      list.map((item, i) =>
        i === milestoneIndex
          ? {
              ...item,
              tasks: item.tasks.map((task, j) => (j === taskIndex ? { ...task, ...patch } : task)),
            }
          : item,
      ),
    );
  }

  function patchMilestone(index: number, patch: Partial<DraftMilestone>) {
    setProposal((current) =>
      current
        ? {
            ...current,
            milestones: current.milestones.map((item, i) => (i === index ? { ...item, ...patch } : item)),
          }
        : current,
    );
  }
}

function ChoiceList({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (id: string) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-base font-medium text-ink">{legend}</legend>
      {options.map((option) => (
        <Button
          key={option.id}
          variant={value === option.id ? "primary" : "secondary"}
          className="w-full justify-start"
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </Button>
      ))}
    </fieldset>
  );
}
