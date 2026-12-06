"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Protected from "@/components/Protected";
import Modal from "@/components/Modal";
import EventForm, { draftFrom, type EventPayload } from "@/components/EventForm";
import EventChecklist from "@/components/EventChecklist";
import RecommendationsPanel from "@/components/RecommendationsPanel";
import EventBookings from "@/components/EventBookings";
import { api } from "@/lib/api";
import { daysUntil, formatDateTime, money, moneyShort } from "@/lib/format";
import { typeChip } from "@/lib/ui";
import { eventImage } from "@/lib/images";
import type { Budget, EventSummary, Task } from "@/lib/types";

type Tab = "overview" | "checklist" | "vendors" | "bookings" | "budget";

const EXPENSE_CATEGORIES = ["Transport", "Attire", "Printing", "Gifts", "Accommodation", "Permits", "Other"];

function Countdown({ date }: { date: string }) {
  const days = daysUntil(date);
  if (days < 0) {
    return (
      <div className="countdown">
        <span className="countdown-num">Done</span>
        <span className="countdown-label">This event has passed</span>
      </div>
    );
  }
  return (
    <div className="countdown">
      <span className="countdown-num">{days === 0 ? "Today" : days}</span>
      <span className="countdown-label">{days === 0 ? "It's the big day" : days === 1 ? "day to go" : "days to go"}</span>
    </div>
  );
}

// Ring chart of where the budget has gone
function BudgetRing({ budget }: { budget: Budget }) {
  const total = Math.max(budget.totalBudget, 1);
  const vendors = budget.confirmedBookings.reduce((s, b) => s + Number(b.amount), 0);
  const other = budget.manualItems.reduce((s, i) => s + Number(i.amount), 0);
  const vPct = Math.min(100, (vendors / total) * 100);
  const oPct = Math.min(100 - vPct, (other / total) * 100);
  const used = Math.round((budget.allocated / total) * 100);
  const bg = budget.overBudget
    ? "conic-gradient(var(--bad) 0 100%)"
    : `conic-gradient(var(--violet) 0 ${vPct}%, var(--teal) ${vPct}% ${vPct + oPct}%, rgba(18,16,31,0.08) ${vPct + oPct}% 100%)`;

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="ring" style={{ background: bg }} role="img" aria-label={`${used}% of the budget is used`}>
        <div className="ring-hole">
          <span className="font-display text-2xl font-extrabold">{used}%</span>
          <span className="muted text-xs">used</span>
        </div>
      </div>
      <ul className="min-w-44 flex-1 space-y-2.5 text-sm">
        <li className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2"><span className="legend bg-[var(--violet)]" />Vendors</span>
          <span className="font-semibold">{money(vendors)}</span>
        </li>
        <li className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2"><span className="legend bg-[var(--teal)]" />Other expenses</span>
          <span className="font-semibold">{money(other)}</span>
        </li>
        <li className="flex items-center justify-between gap-3 border-t border-[var(--line)] pt-2.5">
          <span className="muted">{budget.overBudget ? "Over budget by" : "Remaining"}</span>
          <span className={`font-bold ${budget.overBudget ? "text-[var(--bad)]" : "text-[var(--good)]"}`}>
            {money(Math.abs(budget.remainingBalance))}
          </span>
        </li>
      </ul>
    </div>
  );
}

function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [event, setEvent] = useState<EventSummary | null>(null);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [visited, setVisited] = useState<Set<Tab>>(new Set(["overview"]));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(draftFrom());
  const [bookingsKey, setBookingsKey] = useState(0);

  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);
  const [budgetError, setBudgetError] = useState("");

  const loadBudget = useCallback(async () => {
    setBudget(await api<Budget>(`/events/${id}/budget`));
  }, [id]);

  const load = useCallback(async () => {
    try {
      const [e, b, t] = await Promise.all([
        api<EventSummary>(`/events/${id}`),
        api<Budget>(`/events/${id}/budget`),
        api<Task[]>(`/events/${id}/tasks`),
      ]);
      setEvent(e);
      setBudget(b);
      setTasks(t);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load event");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  function go(t: Tab) {
    setTab(t);
    setVisited((v) => new Set(v).add(t));
  }

  const updateTasks = useCallback((update: (prev: Task[]) => Task[]) => {
    setTasks((prev) => update(prev ?? []));
  }, []);

  async function save(payload: EventPayload) {
    const updated = await api<EventSummary>(`/events/${id}`, { method: "PUT", json: payload });
    setEvent(updated);
    setEditing(false);
    await loadBudget();
  }

  async function addItem(e: FormEvent) {
    e.preventDefault();
    setAdding(true);
    setBudgetError("");
    try {
      await api(`/events/${id}/budget-items`, {
        method: "POST",
        json: { category, amount: Number(amount), note: note || undefined },
      });
      setCategory("");
      setAmount("");
      setNote("");
      await loadBudget();
    } catch (err) {
      setBudgetError(err instanceof Error ? err.message : "Failed to add expense");
    } finally {
      setAdding(false);
    }
  }

  async function removeItem(itemId: string) {
    try {
      await api(`/events/${id}/budget-items/${itemId}`, { method: "DELETE" });
      await loadBudget();
    } catch (err) {
      setBudgetError(err instanceof Error ? err.message : "Failed to delete expense");
    }
  }

  async function deleteEvent() {
    if (!confirm("Delete this event, its checklist and all its bookings? This cannot be undone.")) return;
    try {
      await api(`/events/${id}`, { method: "DELETE" });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  }

  if (error && !event) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-10">
        <div className="empty-state">
          <h1 className="text-xl font-bold">We could not open this event</h1>
          <p className="muted mt-1">{error}</p>
          <Link href="/dashboard" className="btn mt-5">Back to dashboard</Link>
        </div>
      </main>
    );
  }
  if (!event || !budget || !tasks) {
    return (
      <main className="mx-auto max-w-6xl space-y-6 px-5 py-10">
        <div className="skeleton h-72" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24" />)}
        </div>
        <div className="skeleton h-64" />
      </main>
    );
  }

  const usedPct = budget.totalBudget > 0 ? Math.round((budget.allocated / budget.totalBudget) * 100) : 0;
  const tasksDone = tasks.filter((t) => t.done).length;
  const openTasks = tasks.length - tasksDone;
  const confirmed = budget.confirmedBookings.length;
  const pending = budget.pendingBookings.length;

  const TABS: { value: Tab; label: string; count?: number }[] = [
    { value: "overview", label: "Overview" },
    { value: "checklist", label: "Checklist", count: openTasks || undefined },
    { value: "vendors", label: "Find vendors" },
    { value: "bookings", label: "Bookings", count: pending || undefined },
    { value: "budget", label: "Budget" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <Link href="/dashboard" className="back-link">
        <span aria-hidden="true">←</span> All events
      </Link>

      {/* ---------- Header ---------- */}
      <header className="event-hero mt-4">
        <Image
          src={eventImage(event.event_type)}
          alt=""
          fill
          priority
          sizes="(min-width: 1152px) 1152px, 100vw"
          placeholder="blur"
          className="object-cover"
        />
        <div className="event-hero-shade" />
        <div className="relative flex min-h-72 flex-col justify-end gap-6 p-6 text-white sm:p-9 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <span className={`${typeChip(event.event_type)} bg-white/90!`}>{event.event_type}</span>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-5xl">{event.title}</h1>
            <ul className="mt-4 flex flex-wrap gap-2 text-sm">
              {[formatDateTime(event.event_date), event.city, `${event.guest_count} guests`, `${moneyShort(event.total_budget)} budget`].map((t) => (
                <li key={t} className="glass-pill">{t}</li>
              ))}
            </ul>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
            <Countdown date={event.event_date} />
            <div className="flex gap-2">
              <button
                className="btn btn-sm btn-white"
                onClick={() => {
                  setDraft(draftFrom(event));
                  setEditing(true);
                }}
              >
                Edit event
              </button>
              <button className="btn btn-sm btn-outline-light hover:bg-red-500/80!" onClick={deleteEvent}>
                Delete
              </button>
            </div>
          </div>
        </div>
      </header>

      {error && <p className="error mt-4" role="alert">{error}</p>}

      {/* ---------- Key numbers ---------- */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button className="kpi text-left" onClick={() => go("budget")}>
          <span className="kpi-label">Budget used</span>
          <span className={`kpi-value ${budget.overBudget ? "text-[var(--bad)]" : ""}`}>{usedPct}%</span>
          <span className="kpi-sub">{moneyShort(budget.allocated)} of {moneyShort(budget.totalBudget)}</span>
        </button>
        <button className="kpi text-left" onClick={() => go("budget")}>
          <span className="kpi-label">{budget.overBudget ? "Over budget" : "Remaining"}</span>
          <span className={`kpi-value ${budget.overBudget ? "text-[var(--bad)]" : "text-[var(--good)]"}`}>
            {moneyShort(Math.abs(budget.remainingBalance))}
          </span>
          <span className="kpi-sub">
            {budget.pendingTotal > 0 ? `${moneyShort(budget.pendingTotal)} pending` : "Nothing pending"}
          </span>
        </button>
        <button className="kpi text-left" onClick={() => go("bookings")}>
          <span className="kpi-label">Vendors booked</span>
          <span className="kpi-value">{confirmed}</span>
          <span className="kpi-sub">{pending ? `${pending} awaiting reply` : "No open requests"}</span>
        </button>
        <button className="kpi text-left" onClick={() => go("checklist")}>
          <span className="kpi-label">Checklist</span>
          <span className="kpi-value">{tasks.length ? `${tasksDone}/${tasks.length}` : "None"}</span>
          <span className="kpi-sub">{tasks.length ? `${openTasks} still to do` : "Add a starter list"}</span>
        </button>
      </div>

      {/* ---------- Tabs ---------- */}
      <nav className="tabs mt-8" aria-label="Event sections">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            className="tab"
            aria-current={tab === t.value ? "page" : undefined}
            onClick={() => go(t.value)}
          >
            {t.label}
            {t.count !== undefined && <span className="tab-count">{t.count}</span>}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {/* Overview */}
        {tab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <section className="card p-6!">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">Next up</h2>
                <button className="link text-sm" onClick={() => go("checklist")}>Full checklist</button>
              </div>
              <EventChecklist
                eventId={event.event_id}
                eventType={event.event_type}
                eventDate={event.event_date}
                tasks={tasks}
                setTasks={updateTasks}
                compact
              />
            </section>
            <div className="space-y-6">
              <section className="card p-6!">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold">Budget</h2>
                  <button className="link text-sm" onClick={() => go("budget")}>Details</button>
                </div>
                <BudgetRing budget={budget} />
              </section>
              <section className="card p-6!">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-bold">Booked vendors</h2>
                  <button className="link text-sm" onClick={() => go("vendors")}>Find more</button>
                </div>
                {confirmed === 0 ? (
                  <p className="muted text-sm">
                    No vendors confirmed yet.{" "}
                    <button className="link" onClick={() => go("vendors")}>See recommendations</button>
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--line)] text-sm">
                    {budget.confirmedBookings.map((b) => (
                      <li key={b.booking_id} className="flex justify-between gap-3 py-2.5">
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{b.title}</span>
                          <span className="muted text-xs">{b.category}</span>
                        </span>
                        <span className="font-semibold">{money(b.amount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}

        {/* Checklist */}
        {tab === "checklist" && (
          <section className="card p-6! sm:p-8!">
            <h2 className="mb-5 text-xl font-bold">Planning checklist</h2>
            <EventChecklist
              eventId={event.event_id}
              eventType={event.event_type}
              eventDate={event.event_date}
              tasks={tasks}
              setTasks={updateTasks}
            />
          </section>
        )}

        {/* Vendors: kept mounted after the first visit so results are not fetched again */}
        {visited.has("vendors") && (
          <div hidden={tab !== "vendors"}>
            <RecommendationsPanel
              eventId={event.event_id}
              onBooked={() => {
                loadBudget();
                setBookingsKey((k) => k + 1);
              }}
            />
          </div>
        )}

        {visited.has("bookings") && (
          <div hidden={tab !== "bookings"}>
            <EventBookings eventId={event.event_id} refreshKey={bookingsKey} onChanged={loadBudget} />
          </div>
        )}

        {/* Budget */}
        {tab === "budget" && (
          <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
            <section className="card p-6!">
              <h2 className="mb-5 text-lg font-bold">Where the money goes</h2>
              <BudgetRing budget={budget} />
              {budget.overBudget && (
                <p className="error mt-5" role="alert">
                  You are over budget by {money(Math.abs(budget.remainingBalance))}. Consider
                  raising the budget or removing an expense.
                </p>
              )}
              {budget.pendingTotal > 0 && (
                <p className="note mt-5">
                  {pending} pending {pending === 1 ? "request" : "requests"} worth {money(budget.pendingTotal)}{" "}
                  {pending === 1 ? "is" : "are"} not counted yet.
                  {budget.remainingBalance - budget.pendingTotal < 0 && " Accepting all of them would put you over budget."}
                </p>
              )}
            </section>

            <div className="space-y-6">
              <section className="card p-6!">
                <h2 className="mb-3 text-lg font-bold">Confirmed vendors</h2>
                {confirmed === 0 ? (
                  <p className="muted text-sm">No confirmed bookings yet.</p>
                ) : (
                  <ul className="divide-y divide-[var(--line)] text-sm">
                    {budget.confirmedBookings.map((b) => (
                      <li key={b.booking_id} className="flex justify-between gap-3 py-2.5">
                        <span>
                          {b.title} <span className="muted">· {b.category}</span>
                        </span>
                        <span className="font-semibold">{money(b.amount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="card p-6!">
                <h2 className="mb-3 text-lg font-bold">Other expenses</h2>
                {budget.manualItems.length === 0 ? (
                  <p className="muted mb-4 text-sm">Track costs that are not vendor bookings, like transport or attire.</p>
                ) : (
                  <ul className="mb-4 divide-y divide-[var(--line)] text-sm">
                    {budget.manualItems.map((i) => (
                      <li key={i.item_id} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="min-w-0">
                          {i.category}
                          {i.note && <span className="muted"> · {i.note}</span>}
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="font-semibold">{money(i.amount)}</span>
                          <button
                            onClick={() => removeItem(i.item_id)}
                            className="task-delete static!"
                            aria-label={`Remove ${i.category} expense`}
                          >
                            ×
                          </button>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <form onSubmit={addItem} className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="x-cat">Category</label>
                    <input
                      id="x-cat"
                      list="expense-categories"
                      required
                      minLength={2}
                      className="input"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Transport"
                    />
                    <datalist id="expense-categories">
                      {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c} />)}
                    </datalist>
                  </div>
                  <div>
                    <label className="label" htmlFor="x-amt">Amount (LKR)</label>
                    <input id="x-amt" type="number" min={0} required className="input" value={amount} onChange={(e) => setAmount(e.target.value)} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="x-note">Note <span className="muted font-normal">(optional)</span></label>
                    <input id="x-note" className="input" value={note} onChange={(e) => setNote(e.target.value)} />
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" disabled={adding} className="btn">
                      {adding ? "Adding..." : "Add expense"}
                    </button>
                  </div>
                </form>
                {budgetError && <p className="error mt-3" role="alert">{budgetError}</p>}
              </section>
            </div>
          </div>
        )}
      </div>

      {editing && (
        <Modal titleId="edit-event-title" onClose={() => setEditing(false)} className="max-w-2xl">
          <h2 id="edit-event-title" className="mb-6 text-2xl font-extrabold">Edit event</h2>
          <EventForm
            draft={draft}
            setDraft={setDraft}
            submitLabel="Save changes"
            onSubmit={save}
            onCancel={() => setEditing(false)}
          />
        </Modal>
      )}
    </main>
  );
}

export default function EventDetailPage() {
  return (
    <Protected role="user">
      <EventDetail />
    </Protected>
  );
}
