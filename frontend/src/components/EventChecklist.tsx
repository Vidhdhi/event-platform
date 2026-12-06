"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { starterTasks } from "@/lib/checklists";
import { taskDueLabel } from "@/lib/format";
import type { Task } from "@/lib/types";

type Filter = "open" | "done" | "all";

export default function EventChecklist({
  eventId,
  eventType,
  eventDate,
  tasks,
  setTasks,
  compact = false,
}: {
  eventId: string;
  eventType: string;
  eventDate: string;
  tasks: Task[];
  setTasks: (update: (prev: Task[]) => Task[]) => void;
  compact?: boolean; // overview: only the next few open tasks, no add form
}) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [adding, setAdding] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [filter, setFilter] = useState<Filter>("open");
  const [error, setError] = useState("");

  const base = `/events/${eventId}/tasks`;
  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setAdding(true);
    setError("");
    try {
      const task = await api<Task>(base, { method: "POST", json: { title, dueDate: due || null } });
      setTasks((prev) => [...prev, task]);
      setTitle("");
      setDue("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add the task");
    } finally {
      setAdding(false);
    }
  }

  async function seed() {
    setSeeding(true);
    setError("");
    try {
      const created: Task[] = [];
      // One by one, so the list keeps the template's order
      for (const t of starterTasks(eventType, eventDate)) {
        created.push(await api<Task>(base, { method: "POST", json: t }));
      }
      setTasks((prev) => [...prev, ...created]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add the starter checklist");
    } finally {
      setSeeding(false);
    }
  }

  async function toggle(task: Task) {
    setTasks((prev) => prev.map((t) => (t.task_id === task.task_id ? { ...t, done: !t.done } : t)));
    try {
      await api(`${base}/${task.task_id}`, { method: "PATCH", json: { done: !task.done } });
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.task_id === task.task_id ? task : t)));
      setError(err instanceof Error ? err.message : "Could not update the task");
    }
  }

  async function remove(task: Task) {
    setTasks((prev) => prev.filter((t) => t.task_id !== task.task_id));
    try {
      await api(`${base}/${task.task_id}`, { method: "DELETE" });
    } catch (err) {
      setTasks((prev) => [...prev, task]);
      setError(err instanceof Error ? err.message : "Could not delete the task");
    }
  }

  const sorted = [...tasks].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") ||
      a.created_at.localeCompare(b.created_at)
  );
  const visible = compact
    ? sorted.filter((t) => !t.done).slice(0, 4)
    : sorted.filter((t) => filter === "all" || (filter === "done" ? t.done : !t.done));

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">✓</div>
        <h3 className="text-lg font-bold">Start your planning checklist</h3>
        <p className="muted mx-auto mt-1 max-w-sm text-sm">
          Add a starter list for a {eventType === "other" ? "typical event" : eventType}, with due
          dates counted back from your event day. You can edit or remove any of them.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button className="btn" onClick={seed} disabled={seeding}>
            {seeding && <span className="spinner" />}
            {seeding ? "Adding..." : "Add starter checklist"}
          </button>
        </div>
        {!compact && (
          <form onSubmit={add} className="mx-auto mt-6 flex max-w-md gap-2">
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Or add your own first task"
              aria-label="Task"
              maxLength={200}
            />
            <button className="btn btn-ghost" disabled={adding || !title.trim()}>Add</button>
          </form>
        )}
        {error && <p className="error mt-4" role="alert">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-48 flex-1">
          <div className="flex justify-between text-sm">
            <span className="font-semibold">{done} of {tasks.length} done</span>
            <span className="muted">{pct}%</span>
          </div>
          <div className="progress mt-1.5" style={{ height: 8 }}>
            <div className="progress-bar" style={{ width: `${pct}%` }} />
          </div>
        </div>
        {!compact && (
          <div className="seg grid-cols-3! w-full sm:w-64" role="group" aria-label="Show tasks">
            {(["open", "done", "all"] as Filter[]).map((f) => (
              <button key={f} type="button" className="seg-btn capitalize" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <p className="error mt-4" role="alert">{error}</p>}

      <ul className="mt-4 space-y-2">
        {visible.map((t) => {
          const dueInfo = t.due_date ? taskDueLabel(t.due_date) : null;
          return (
            <li key={t.task_id} className={`task-row ${t.done ? "is-done" : ""}`}>
              <button
                type="button"
                className="task-check"
                role="checkbox"
                aria-checked={t.done}
                aria-label={`Mark "${t.title}" as ${t.done ? "not done" : "done"}`}
                onClick={() => toggle(t)}
              >
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                  <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span className="task-title">{t.title}</span>
              {dueInfo && !t.done && <span className={`due due-${dueInfo.tone}`}>{dueInfo.text}</span>}
              {!compact && (
                <button
                  type="button"
                  className="task-delete"
                  aria-label={`Delete "${t.title}"`}
                  onClick={() => remove(t)}
                >
                  ×
                </button>
              )}
            </li>
          );
        })}
        {visible.length === 0 && (
          <li className="muted py-6 text-center text-sm">
            {compact || filter === "open" ? "Everything is done. Nice work!" : "Nothing here yet."}
          </li>
        )}
      </ul>

      {!compact && (
        <form onSubmit={add} className="mt-5 grid gap-2 sm:grid-cols-[1fr_170px_auto]">
          <input
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a task, e.g. Book a DJ"
            aria-label="New task"
            maxLength={200}
          />
          <input type="date" className="input" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date (optional)" />
          <button className="btn" disabled={adding || !title.trim()}>
            {adding ? "Adding..." : "Add task"}
          </button>
        </form>
      )}
    </div>
  );
}
