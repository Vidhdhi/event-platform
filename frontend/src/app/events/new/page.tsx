"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Protected from "@/components/Protected";
import EventForm, { draftFrom, EventPreview, type EventPayload } from "@/components/EventForm";
import { api } from "@/lib/api";

function NewEventForm() {
  const router = useRouter();
  const [draft, setDraft] = useState(draftFrom());

  async function create(payload: EventPayload) {
    const created = await api<{ event_id: string }>("/events", { method: "POST", json: payload });
    router.push(`/events/${created.event_id}`);
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/dashboard" className="back-link">
        <span aria-hidden="true">←</span> Back to dashboard
      </Link>

      <div className="mt-5 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="card p-7! sm:p-9!">
          <p className="section-kicker">Plan something new</p>
          <h1 className="page-title mt-2">Create an event</h1>
          <p className="muted mt-2">
            These details power your budget tracker and vendor recommendations.
            You can change them later.
          </p>
          <div className="mt-8">
            <EventForm
              draft={draft}
              setDraft={setDraft}
              submitLabel="Create event"
              onSubmit={create}
              onCancel={() => router.push("/dashboard")}
            />
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <p className="muted text-xs font-semibold uppercase tracking-wider">Preview</p>
          <EventPreview draft={draft} />
          <div className="card text-sm">
            <p className="font-semibold">What happens next</p>
            <ol className="muted mt-2 list-decimal space-y-1 pl-5">
              <li>Add a starter checklist for your event type</li>
              <li>See vendors ranked for your budget and city</li>
              <li>Send booking requests and track spending</li>
            </ol>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function NewEventPage() {
  return (
    <Protected role="user">
      <NewEventForm />
    </Protected>
  );
}
