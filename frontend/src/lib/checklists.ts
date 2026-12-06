import type { EventType } from "./types";

// Starter checklists: each task is due this many days before the event
type Template = { title: string; daysBefore: number }[];

const COMMON: Template = [
  { title: "Confirm the final guest list", daysBefore: 14 },
  { title: "Pay remaining vendor balances", daysBefore: 3 },
  { title: "Share the day's schedule with vendors", daysBefore: 2 },
];

export const CHECKLISTS: Record<EventType, Template> = {
  wedding: [
    { title: "Book the venue", daysBefore: 180 },
    { title: "Book a photographer", daysBefore: 150 },
    { title: "Choose a caterer and menu", daysBefore: 120 },
    { title: "Send save-the-dates", daysBefore: 120 },
    { title: "Book decoration and flowers", daysBefore: 90 },
    { title: "Book makeup and hair trial", daysBefore: 60 },
    { title: "Send invitations", daysBefore: 45 },
    ...COMMON,
  ],
  birthday: [
    { title: "Pick a venue or set up at home", daysBefore: 30 },
    { title: "Send invitations", daysBefore: 21 },
    { title: "Order the cake", daysBefore: 10 },
    { title: "Arrange decorations and balloons", daysBefore: 7 },
    { title: "Book music or entertainment", daysBefore: 14 },
    ...COMMON,
  ],
  corporate: [
    { title: "Agree on goals and budget with stakeholders", daysBefore: 90 },
    { title: "Book the venue", daysBefore: 75 },
    { title: "Confirm speakers and agenda", daysBefore: 45 },
    { title: "Arrange catering", daysBefore: 30 },
    { title: "Book AV, sound and stage setup", daysBefore: 30 },
    { title: "Send invitations and open registration", daysBefore: 28 },
    { title: "Print badges and signage", daysBefore: 7 },
    ...COMMON,
  ],
  other: [
    { title: "Book the venue", daysBefore: 45 },
    { title: "Send invitations", daysBefore: 21 },
    { title: "Arrange food and drinks", daysBefore: 14 },
    ...COMMON,
  ],
};

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Due dates counted back from the event; anything already past is due today
export function starterTasks(eventType: string, eventDate: string) {
  const template = CHECKLISTS[eventType as EventType] ?? CHECKLISTS.other;
  const event = new Date(eventDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return template
    .map(({ title, daysBefore }) => {
      const due = new Date(event.getFullYear(), event.getMonth(), event.getDate() - daysBefore);
      return { title, dueDate: ymd(due < today ? today : due) };
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}
