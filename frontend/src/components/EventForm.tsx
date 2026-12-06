"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { CITIES } from "@/lib/constants";
import { eventImage } from "@/lib/images";
import { formatDateTime, moneyShort } from "@/lib/format";
import type { EventSummary, EventType } from "@/lib/types";

export interface EventPayload {
  title: string;
  eventType: EventType;
  eventDate: string;
  city: string;
  guestCount: number;
  totalBudget: number;
}

export interface EventDraft {
  title: string;
  eventType: EventType;
  eventDate: string; // datetime-local value
  city: string;
  guestCount: string;
  totalBudget: string;
}

const TYPES: { value: EventType; label: string }[] = [
  { value: "wedding", label: "Wedding" },
  { value: "birthday", label: "Birthday" },
  { value: "corporate", label: "Corporate" },
  { value: "other", label: "Other" },
];

const BUDGET_PRESETS = [250_000, 500_000, 1_000_000, 2_500_000];

// ISO timestamp -> value for <input type="datetime-local"> in local time
function toLocalInput(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function draftFrom(event?: EventSummary): EventDraft {
  return {
    title: event?.title ?? "",
    eventType: (event?.event_type as EventType) ?? "wedding",
    eventDate: event ? toLocalInput(event.event_date) : "",
    city: event?.city ?? "",
    guestCount: event ? String(event.guest_count) : "",
    totalBudget: event ? String(Number(event.total_budget)) : "",
  };
}

// Live card that mirrors the form as it is filled in
export function EventPreview({ draft }: { draft: EventDraft }) {
  return (
    <div className="card overflow-hidden p-0!">
      <div className="relative h-48">
        <Image src={eventImage(draft.eventType)} alt="" fill sizes="400px" placeholder="blur" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0b1f]/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <span className="chip bg-white/90 text-[var(--ink)] capitalize">{draft.eventType}</span>
          <p className="mt-2 truncate font-display text-2xl font-extrabold">{draft.title || "Your event"}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-4 p-5 text-sm">
        <div className="col-span-2">
          <dt className="muted text-xs">When</dt>
          <dd className="font-semibold">{draft.eventDate ? formatDateTime(draft.eventDate) : "Pick a date"}</dd>
        </div>
        <div>
          <dt className="muted text-xs">Where</dt>
          <dd className="font-semibold">{draft.city || "Choose a city"}</dd>
        </div>
        <div>
          <dt className="muted text-xs">Guests</dt>
          <dd className="font-semibold">{draft.guestCount || "0"}</dd>
        </div>
        <div className="col-span-2">
          <dt className="muted text-xs">Budget</dt>
          <dd className="font-display text-xl font-extrabold">
            {draft.totalBudget ? moneyShort(draft.totalBudget) : "Set a budget"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default function EventForm({
  draft,
  setDraft,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  draft: EventDraft;
  setDraft: (d: EventDraft) => void;
  submitLabel: string;
  onSubmit: (payload: EventPayload) => Promise<void>;
  onCancel: () => void;
}) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const set = <K extends keyof EventDraft>(key: K, value: EventDraft[K]) => setDraft({ ...draft, [key]: value });

  async function handle(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        title: draft.title.trim(),
        eventType: draft.eventType,
        eventDate: new Date(draft.eventDate).toISOString(),
        city: draft.city,
        guestCount: Number(draft.guestCount || 0),
        totalBudget: Number(draft.totalBudget),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the event");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handle} className="space-y-6">
      <fieldset>
        <legend className="label">What are you planning?</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TYPES.map((t) => (
            <label key={t.value} className="type-option">
              <input
                type="radio"
                name="eventType"
                value={t.value}
                checked={draft.eventType === t.value}
                onChange={() => set("eventType", t.value)}
                className="sr-only"
              />
              <Image src={eventImage(t.value)} alt="" fill sizes="160px" placeholder="blur" className="object-cover" />
              <span className="type-option-label">{t.label}</span>
              <span className="type-option-check" aria-hidden="true">✓</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="label" htmlFor="ev-title">Event name</label>
        <input
          id="ev-title"
          required
          minLength={2}
          maxLength={255}
          className="input"
          value={draft.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="e.g. Anjali & Ravi's wedding"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="ev-date">Date and time</label>
          <input
            id="ev-date"
            type="datetime-local"
            required
            className="input"
            value={draft.eventDate}
            onChange={(e) => set("eventDate", e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="ev-city">City</label>
          <select id="ev-city" required className="input" value={draft.city} onChange={(e) => set("city", e.target.value)}>
            <option value="" disabled>Choose a city</option>
            {!CITIES.includes(draft.city) && draft.city && <option value={draft.city}>{draft.city}</option>}
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-[1fr_2fr]">
        <div>
          <label className="label" htmlFor="ev-guests">Guests</label>
          <input
            id="ev-guests"
            type="number"
            min={0}
            step={1}
            className="input"
            value={draft.guestCount}
            onChange={(e) => set("guestCount", e.target.value)}
            placeholder="150"
          />
        </div>
        <div>
          <label className="label" htmlFor="ev-budget">Total budget (LKR)</label>
          <input
            id="ev-budget"
            type="number"
            min={0}
            required
            className="input"
            value={draft.totalBudget}
            onChange={(e) => set("totalBudget", e.target.value)}
            placeholder="1500000"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {BUDGET_PRESETS.map((b) => (
              <button
                key={b}
                type="button"
                className={`pill ${Number(draft.totalBudget) === b ? "pill-active" : ""}`}
                onClick={() => set("totalBudget", String(b))}
              >
                {moneyShort(b)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="flex flex-wrap gap-3 pt-1">
        <button type="submit" disabled={submitting} className="btn btn-lg">
          {submitting && <span className="spinner" />}
          {submitting ? "Saving..." : submitLabel}
        </button>
        <button type="button" className="btn btn-ghost btn-lg" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
