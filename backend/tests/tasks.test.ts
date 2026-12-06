import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import {
  auth,
  createEvent,
  registerPlanner,
  registerVendor,
  requestBooking,
  scenario,
  setStatus,
} from "./helpers";

async function addTask(token: string, eventId: string, body: Record<string, unknown>) {
  return request(app).post(`/events/${eventId}/tasks`).set(auth(token)).send(body);
}

describe("Event checklist", () => {
  it("adds, lists, ticks off and deletes tasks", async () => {
    const planner = await registerPlanner();
    const event = await createEvent(planner.token);

    const a = await addTask(planner.token, event.event_id, { title: "Book venue", dueDate: "2027-01-10" });
    expect(a.status).toBe(201);
    expect(a.body.due_date).toBe("2027-01-10");
    expect(a.body.done).toBe(false);
    const b = await addTask(planner.token, event.event_id, { title: "Send invitations" });
    expect(b.status).toBe(201);
    expect(b.body.due_date).toBeNull();

    const done = await request(app)
      .patch(`/events/${event.event_id}/tasks/${a.body.task_id}`)
      .set(auth(planner.token))
      .send({ done: true });
    expect(done.status).toBe(200);
    expect(done.body.done).toBe(true);
    expect(done.body.title).toBe("Book venue");

    // Open tasks come first
    const list = await request(app).get(`/events/${event.event_id}/tasks`).set(auth(planner.token));
    expect(list.status).toBe(200);
    expect(list.body.map((t: any) => t.title)).toEqual(["Send invitations", "Book venue"]);

    const del = await request(app)
      .delete(`/events/${event.event_id}/tasks/${b.body.task_id}`)
      .set(auth(planner.token));
    expect(del.status).toBe(200);
    const after = await request(app).get(`/events/${event.event_id}/tasks`).set(auth(planner.token));
    expect(after.body).toHaveLength(1);
  });

  it("renames, reschedules and clears a due date", async () => {
    const planner = await registerPlanner();
    const event = await createEvent(planner.token);
    const t = await addTask(planner.token, event.event_id, { title: "Cake", dueDate: "2027-02-01" });

    const res = await request(app)
      .patch(`/events/${event.event_id}/tasks/${t.body.task_id}`)
      .set(auth(planner.token))
      .send({ title: "Order cake", dueDate: null });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Order cake");
    expect(res.body.due_date).toBeNull();
  });

  it("validates input", async () => {
    const planner = await registerPlanner();
    const event = await createEvent(planner.token);
    expect((await addTask(planner.token, event.event_id, { title: "" })).status).toBe(400);
    expect((await addTask(planner.token, event.event_id, { title: "x", dueDate: "soon" })).status).toBe(400);
    const t = await addTask(planner.token, event.event_id, { title: "Valid" });
    const empty = await request(app)
      .patch(`/events/${event.event_id}/tasks/${t.body.task_id}`)
      .set(auth(planner.token))
      .send({});
    expect(empty.status).toBe(400);
    const badId = await request(app)
      .patch(`/events/${event.event_id}/tasks/not-a-uuid`)
      .set(auth(planner.token))
      .send({ done: true });
    expect(badId.status).toBe(400);
  });

  it("keeps other planners out", async () => {
    const owner = await registerPlanner();
    const other = await registerPlanner();
    const event = await createEvent(owner.token);
    const t = await addTask(owner.token, event.event_id, { title: "Private" });

    expect((await request(app).get(`/events/${event.event_id}/tasks`).set(auth(other.token))).status).toBe(404);
    expect((await addTask(other.token, event.event_id, { title: "Sneaky" })).status).toBe(404);
    const patch = await request(app)
      .patch(`/events/${event.event_id}/tasks/${t.body.task_id}`)
      .set(auth(other.token))
      .send({ done: true });
    expect(patch.status).toBe(404);

    // A task id from one event cannot be edited through another event
    const otherEvent = await createEvent(other.token);
    const cross = await request(app)
      .delete(`/events/${otherEvent.event_id}/tasks/${t.body.task_id}`)
      .set(auth(other.token));
    expect(cross.status).toBe(404);
  });

  it("blocks vendors", async () => {
    const vendor = await registerVendor();
    const res = await request(app).get("/events/upcoming-tasks").set(auth(vendor.token));
    expect(res.status).toBe(403);
  });

  it("lists open tasks across upcoming events, soonest first", async () => {
    const planner = await registerPlanner();
    const e1 = await createEvent(planner.token, { title: "Event One" });
    const e2 = await createEvent(planner.token, { title: "Event Two" });
    const past = await createEvent(planner.token, { title: "Past", eventDate: "2020-01-01T10:00:00Z" });
    await addTask(planner.token, e1.event_id, { title: "Later", dueDate: "2027-02-20" });
    await addTask(planner.token, e2.event_id, { title: "Sooner", dueDate: "2027-01-05" });
    await addTask(planner.token, past.event_id, { title: "Old" });
    const finished = await addTask(planner.token, e1.event_id, { title: "Finished" });
    await request(app)
      .patch(`/events/${e1.event_id}/tasks/${finished.body.task_id}`)
      .set(auth(planner.token))
      .send({ done: true });

    const res = await request(app).get("/events/upcoming-tasks").set(auth(planner.token));
    expect(res.status).toBe(200);
    expect(res.body.map((t: any) => t.title)).toEqual(["Sooner", "Later"]);
    expect(res.body[0].event_title).toBe("Event Two");
    expect(res.body[0].due_date).toBe("2027-01-05");
  });
});

describe("Event list summary", () => {
  it("includes spending, booking counts and checklist progress", async () => {
    const s = await scenario({ price: 200_000 });
    const booking = await requestBooking(s.planner.token, s.event.event_id, s.service.service_id);
    await setStatus(s.vendor.token, booking.body.booking_id, "accepted", { agreedPrice: 150_000 });
    await request(app)
      .post(`/events/${s.event.event_id}/budget-items`)
      .set(auth(s.planner.token))
      .send({ category: "Transport", amount: 25_000 });
    const t = await addTask(s.planner.token, s.event.event_id, { title: "One" });
    await addTask(s.planner.token, s.event.event_id, { title: "Two" });
    await request(app)
      .patch(`/events/${s.event.event_id}/tasks/${t.body.task_id}`)
      .set(auth(s.planner.token))
      .send({ done: true });

    const res = await request(app).get("/events").set(auth(s.planner.token));
    expect(res.status).toBe(200);
    const e = res.body[0];
    expect(e.spent).toBe(175_000);
    expect(e.confirmed_bookings).toBe(1);
    expect(e.pending_bookings).toBe(0);
    expect(e.tasks_total).toBe(2);
    expect(e.tasks_done).toBe(1);
  });
});
