import { addDays, CRON_PRESETS, pastScheduled } from "./schedule";

export function buildStarter(today: string) {
  return {
    goal: {
      title: "Land a remote bioinformatics software engineering role",
      intent:
        "Turn domain knowledge into software a hiring manager can clone and run.",
      kind: "career" as const,
    },
    milestones: [
      {
        name: "Refresh the math you will actually use",
        detail: "Linear algebra and probability, only the parts that show up in sequence work.",
        status: "done" as const,
        targetDate: addDays(today, -18),
        tasks: [
          {
            name: "Matrix multiplication, ten problems by hand",
            done: true,
            dueDate: addDays(today, -24),
          },
          {
            name: "One-page note on what a PCA plot is hiding",
            done: true,
            dueDate: addDays(today, -18),
          },
        ],
      },
      {
        name: "Finish the Python foundation",
        detail: "A CS50P-style pass: functions, files, tests, and a tiny HTTP client.",
        status: "doing" as const,
        targetDate: addDays(today, -1),
        tasks: [
          {
            name: "Functions, files, and dictionaries",
            done: true,
            dueDate: addDays(today, -10),
          },
          {
            name: "Tests and a small API client",
            done: false,
            dueDate: addDays(today, -1),
          },
        ],
      },
      {
        name: "Ship a gene-expression chart",
        detail: "A public dataset, one interactive view, and a README someone else can follow.",
        status: "todo" as const,
        targetDate: addDays(today, 21),
        tasks: [
          { name: "Choose a public expression dataset", done: false, dueDate: addDays(today, 7) },
          {
            name: "Interactive chart with a clear default view",
            done: false,
            dueDate: addDays(today, 16),
          },
          {
            name: "README with the question the chart answers",
            done: false,
            dueDate: addDays(today, 21),
          },
        ],
      },
      {
        name: "Portfolio and a first application wave",
        detail: "Two small tools, a tight resume, and a short list of remote teams.",
        status: "todo" as const,
        targetDate: addDays(today, 70),
        tasks: [
          { name: "Second tool: a file-format converter", done: false, dueDate: addDays(today, 42) },
          {
            name: "Resume aimed at remote bioinformatics software roles",
            done: false,
            dueDate: addDays(today, 56),
          },
          { name: "Eight tailored applications", done: false, dueDate: addDays(today, 70) },
        ],
      },
    ],
    habits: [
      {
        name: "Tretinoin and vitamin C, in order",
        note: "Vitamin C in the morning. Tretinoin at night. Skip a night if skin is angry.",
        frequencyCron: CRON_PRESETS.daily,
        logDates: pastScheduled(CRON_PRESETS.daily, today, 14).slice(3),
      },
      {
        name: "Upper and lower strength",
        note: "Alternate upper and lower. Stop two reps before form breaks.",
        frequencyCron: CRON_PRESETS.mwf,
        logDates: pastScheduled(CRON_PRESETS.mwf, today, 28),
      },
      {
        name: "Ninety-minute deep work",
        note: "One block. Phone in another room. One milestone task only.",
        frequencyCron: CRON_PRESETS.weekdays,
        logDates: pastScheduled(CRON_PRESETS.weekdays, today, 16),
      },
    ],
  };
}
