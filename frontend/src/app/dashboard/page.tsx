"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Protected from "@/components/Protected";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { daysUntil, dueLabel, formatDate, greeting, moneyShort, taskDueLabel } from "@/lib/format";
import { typeChip } from "@/lib/ui";
import { eventImage } from "@/lib/images";
import type { EventListItem, UpcomingTask } from "@/lib/types";

type View = "upcoming" | "past" | "all";

function EventCard({ e }: { e: EventListItem }) {
  const days = daysUntil(e.event_date);
  const budget = Number(e.total_budget);
  const pct = budget > 0 ? Math.min(100, Math.round((e.spent / budget) * 100)) : 0;
  const over = e.spent > budget;
  const taskPct = e.tasks_total ? Math.round((e.tasks_done / e.tasks_total) * 100) : 0;

  return (
    <Link href={`/events/${e.event_id}`} className="card card-link event-card overflow-hidden">
      <div className="cover h-44!">
        <Image
          src={eventImage(e.event_type)}
          alt=""
          fill
          sizes="(min-width: 1280px) 30vw, (min-width: 640px) 50vw, 100vw"
          placeholder="blur"
          className="object-cover"
        />
        <span className={`${typeChip(e.event_type)} cover-badge`}>{e.event_type}</span>
        <span className={`days-badge ${days < 0 ? "is-past" : days <= 14 ? "is-soon" : ""}`}>
          {dueLabel(days)}
        </span>
      </div>

      <h3 className="truncate text-lg font-bold">{e.title}</h3>
      <p className="muted mt-0.5 text-sm">
        {formatDate(e.event_date)} · {e.city} · {e.guest_count} guests
      </p>

      <div className="mt-4">
        <div className="flex justify-between text-xs">
          <span className="muted">Budget</span>
          <span className={`font-semibold ${over ? "text-[var(--bad)]" : ""}`}>
            {moneyShort(e.spent)} / {moneyShort(budget)}
          </span>
        </div>
        <div className="progress mt-1.5" style={{ height: 6 }}>
          <div className={`progress-bar ${over ? "progress-bad" : ""}`} style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-3 text-xs">
        <span className="meta-pill">
          <span aria-hidden="true">✓</span>
          {e.tasks_total ? `${e.tasks_done}/${e.tasks_total} tasks · ${taskPct}%` : "No checklist yet"}
        </span>
        <span className="meta-pill">
          {e.confirmed_bookings} {e.confirmed_bookings === 1 ? "vendor" : "vendors"} booked
        </span>
        {e.pending_bookings > 0 && (
          <span className="meta-pill meta-pill-warn">{e.pending_bookings} awaiting reply</span>
        )}
      </div>
    </Link>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventListItem[] | null>(null);
  const [tasks, setTasks] = useState<UpcomingTask[] | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<View>("upcoming");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let live = true;
    Promise.all([api<EventListItem[]>("/events"), api<UpcomingTask[]>("/events/upcoming-tasks")])
      .then(([e, t]) => {
        if (!live) return;
        setEvents(e);
        setTasks(t);
      })
      .catch((err) => live && setError(err instanceof Error ? err.message : "Failed to load your events"));
    return () => {
      live = false;
    };
  }, []);

  const upcoming = useMemo(() => (events ?? []).filter((e) => daysUntil(e.event_date) >= 0), [events]);
  const next = upcoming[0];

  const stats = useMemo(() => {
    const budget = upcoming.reduce((s, e) => s + Number(e.total_budget), 0);
    const spent = upcoming.reduce((s, e) => s + e.spent, 0);
    return {
      budget,
      spent,
      pending: (events ?? []).reduce((s, e) => s + e.pending_bookings, 0),
      openTasks: upcoming.reduce((s, e) => s + (e.tasks_total - e.tasks_done), 0),
    };
  }, [events, upcoming]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (events ?? [])
      .filter((e) => {
        const d = daysUntil(e.event_date);
        return view === "all" || (view === "upcoming" ? d >= 0 : d < 0);
      })
      .filter((e) => !q || `${e.title} ${e.city} ${e.event_type}`.toLowerCase().includes(q))
      // Past events: most recent first
      .sort((a, b) =>
        view === "past" ? b.event_date.localeCompare(a.event_date) : a.event_date.localeCompare(b.event_date)
      );
  }, [events, view, query]);

  async function completeTask(t: UpcomingTask) {
    setTasks((prev) => prev?.filter((x) => x.task_id !== t.task_id) ?? null);
    setEvents((prev) =>
      prev?.map((e) => (e.event_id === t.event_id ? { ...e, tasks_done: e.tasks_done + 1 } : e)) ?? null
    );
    try {
      await api(`/events/${t.event_id}/tasks/${t.task_id}`, { method: "PATCH", json: { done: true } });
    } catch {
      setTasks((prev) => (prev ? [t, ...prev] : prev));
      setEvents((prev) =>
        prev?.map((e) => (e.event_id === t.event_id ? { ...e, tasks_done: e.tasks_done - 1 } : e)) ?? null
      );
    }
  }

  const firstName = user?.name.split(" ")[0];
  const nextDays = next ? daysUntil(next.event_date) : 0;

  return (
    <main className="mx-auto max-w-7xl px-5 py-8">
      {/* ---------- Welcome ---------- */}
      <section className="welcome">
        <div aria-hidden="true" className="welcome-orb welcome-orb-a" />
        <div aria-hidden="true" className="welcome-orb welcome-orb-b" />
        <div className="relative grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="section-kicker text-teal-300!">Dashboard</p>
            <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-5xl">
              {greeting()}, {firstName}
            </h1>
            <p className="mt-3 max-w-lg text-white/75">
              {!events
                ? "Loading your events..."
                : upcoming.length === 0
                  ? "No upcoming events. Start planning something new."
                  : `You have ${upcoming.length} upcoming ${upcoming.length === 1 ? "event" : "events"}${
                      stats.openTasks ? ` and ${stats.openTasks} open ${stats.openTasks === 1 ? "task" : "tasks"}` : ""
                    }.`}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/events/new" className="btn btn-white">
                <span aria-hidden="true">+</span> New event
              </Link>
              <Link href="/browse" className="btn btn-outline-light">Browse vendors</Link>
            </div>
          </div>

          {next && (
            <Link href={`/events/${next.event_id}`} className="spotlight">
              <Image src={eventImage(next.event_type)} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" placeholder="blur" className="object-cover" />
              <div className="spotlight-shade" />
              <div className="relative flex h-full flex-col justify-between p-5 text-white">
                <span className="glass-pill self-start text-xs font-semibold">Next up</span>
                <div className="flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate font-display text-2xl font-extrabold">{next.title}</p>
                    <p className="text-sm text-white/80">{formatDate(next.event_date)} · {next.city}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-4xl font-extrabold leading-none">{nextDays === 0 ? "Today" : nextDays}</p>
                    {nextDays > 0 && <p className="text-xs text-white/80">{nextDays === 1 ? "day to go" : "days to go"}</p>}
                  </div>
                </div>
              </div>
            </Link>
          )}
        </div>
      </section>

      {error && <p className="error mt-6" role="alert">{error}</p>}

      {/* ---------- Key numbers ---------- */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {events ? (
          <>
            <div className="kpi">
              <span className="kpi-icon bg-violet-100 text-violet-700" aria-hidden="true">◷</span>
              <span className="kpi-label">Upcoming events</span>
              <span className="kpi-value">{upcoming.length}</span>
            </div>
            <div className="kpi">
              <span className="kpi-icon bg-teal-100 text-teal-700" aria-hidden="true">◎</span>
              <span className="kpi-label">Total budget</span>
              <span className="kpi-value">{moneyShort(stats.budget)}</span>
            </div>
            <div className="kpi">
              <span className="kpi-icon bg-amber-100 text-amber-700" aria-hidden="true">◔</span>
              <span className="kpi-label">Committed so far</span>
              <span className="kpi-value">{moneyShort(stats.spent)}</span>
              <span className="kpi-sub">
                {stats.budget ? `${Math.round((stats.spent / stats.budget) * 100)}% of budget` : "No budget yet"}
              </span>
            </div>
            <div className="kpi">
              <span className="kpi-icon bg-pink-100 text-pink-700" aria-hidden="true">✉</span>
              <span className="kpi-label">Awaiting vendors</span>
              <span className="kpi-value">{stats.pending}</span>
            </div>
            <div className="kpi col-span-2 lg:col-span-1">
              <span className="kpi-icon bg-emerald-100 text-emerald-700" aria-hidden="true">✓</span>
              <span className="kpi-label">Open tasks</span>
              <span className="kpi-value">{stats.openTasks}</span>
            </div>
          </>
        ) : (
          [0, 1, 2, 3, 4].map((i) => <div key={i} className={`skeleton h-28 ${i === 4 ? "col-span-2 lg:col-span-1" : ""}`} />)
        )}
      </div>

      {/* ---------- Events + sidebar ---------- */}
      <div className="mt-10 grid gap-8 xl:grid-cols-[1fr_340px]">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-extrabold">Your events</h2>
            <div className="flex flex-wrap items-center gap-3">
              <div className="search">
                <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                  <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" fill="none" />
                  <path d="M14 14l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search events"
                  aria-label="Search events"
                />
              </div>
              <div className="seg grid-cols-3!" role="group" aria-label="Which events">
                {(["upcoming", "past", "all"] as View[]).map((v) => (
                  <button key={v} type="button" className="seg-btn px-4! capitalize" aria-pressed={view === v} onClick={() => setView(v)}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {!events && !error && [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-80" />)}
            {shown.map((e) => <EventCard key={e.event_id} e={e} />)}
          </div>

          {events && shown.length === 0 && (
            <div className="empty-state mt-2">
              <div className="empty-icon" aria-hidden="true">✦</div>
              <h3 className="text-lg font-bold">
                {events.length === 0
                  ? "Start with your first event"
                  : query
                    ? "No events match your search"
                    : view === "past"
                      ? "No past events yet"
                      : "No upcoming events"}
              </h3>
              <p className="muted mx-auto mt-1 max-w-sm text-sm">
                {events.length === 0
                  ? "Add the date, city and budget, and we will recommend vendors that fit."
                  : "Try another filter, or plan something new."}
              </p>
              <Link href="/events/new" className="btn mt-5">Create an event</Link>
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section className="card p-6!">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Upcoming tasks</h2>
              {tasks && tasks.length > 0 && <span className="chip chip-wedding">{tasks.length}</span>}
            </div>
            {!tasks && !error && <div className="skeleton mt-4 h-40" />}
            {tasks && tasks.length === 0 && (
              <p className="muted mt-3 text-sm">
                {upcoming.length
                  ? "You are all caught up. Open an event to add more tasks."
                  : "Tasks from your event checklists will appear here."}
              </p>
            )}
            <ul className="mt-3 space-y-1">
              {tasks?.map((t) => {
                const info = t.due_date ? taskDueLabel(t.due_date) : null;
                return (
                  <li key={t.task_id} className="side-task">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={false}
                      aria-label={`Mark "${t.title}" as done`}
                      className="task-check"
                      onClick={() => completeTask(t)}
                    >
                      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                        <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <Link href={`/events/${t.event_id}`} className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{t.title}</span>
                      <span className="muted block truncate text-xs">
                        {t.event_title}
                        {info && <span className={`due-text due-${info.tone}`}> · {info.text}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card p-6!">
            <h2 className="text-lg font-bold">Quick actions</h2>
            <div className="mt-3 grid gap-2">
              <Link href="/events/new" className="quick-link">
                <span className="quick-icon bg-violet-100 text-violet-700" aria-hidden="true">+</span>
                <span><span className="block font-semibold">Plan a new event</span><span className="muted text-xs">Wedding, birthday, corporate</span></span>
              </Link>
              <Link href="/browse" className="quick-link">
                <span className="quick-icon bg-teal-100 text-teal-700" aria-hidden="true">⌕</span>
                <span><span className="block font-semibold">Browse vendors</span><span className="muted text-xs">Search by city, price, rating</span></span>
              </Link>
              <Link href="/profile" className="quick-link">
                <span className="quick-icon bg-amber-100 text-amber-700" aria-hidden="true">☺</span>
                <span><span className="block font-semibold">Edit your profile</span><span className="muted text-xs">Name, contact, password</span></span>
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Protected role="user">
      <DashboardContent />
    </Protected>
  );
}
