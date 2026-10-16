export type Status = "todo" | "doing" | "done";
export type Choice = "spread" | "shift" | "ease" | "restart";
export type GoalKind = "career" | "study" | "life";

export type Goal = {
  id: string;
  title: string;
  intent: string;
  kind: GoalKind;
  createdAt: string;
};

export type Milestone = {
  id: string;
  goalId: string;
  name: string;
  detail: string;
  status: Status;
  targetDate: string | null;
  sortOrder: number;
};

export type Task = {
  id: string;
  milestoneId: string;
  name: string;
  done: boolean;
  dueDate: string | null;
  sortOrder: number;
};

export type Habit = {
  id: string;
  name: string;
  note: string;
  frequencyCron: string;
  streakCount: number;
  lastCompleted: string | null;
  pausedUntil: string | null;
};

export type HabitLog = {
  habitId: string;
  completedOn: string;
};

export type Intervention = {
  id: string;
  kind: "milestone" | "habit";
  subjectId: string;
  prompt: string;
  status: "open" | "applied" | "dismissed";
  resolution: string;
};

export type Board = {
  goals: Goal[];
  milestones: Milestone[];
  tasks: Task[];
  habits: Habit[];
  logs: HabitLog[];
  interventions: Intervention[];
  today: string;
};

export type DraftTask = { name: string; dueDate: string };
export type DraftMilestone = {
  name: string;
  detail: string;
  targetDate: string;
  tasks: DraftTask[];
};

export type Proposal = {
  summary: string;
  milestones: DraftMilestone[];
  habits: { name: string; note: string; frequencyCron: string }[];
};

export type Intake = {
  title: string;
  intent: string;
  kind: GoalKind;
  level: string;
  hoursPerWeek: number;
  months: number;
  constraints: string;
  doneLooksLike: string;
};
