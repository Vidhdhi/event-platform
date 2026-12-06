import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { auth, registerPlanner, registerVendor } from "./helpers";

describe("Profile", () => {
  it("returns phone and vendor details on /auth/me", async () => {
    const vendor = await registerVendor("Lens Co", "Kandy");
    const res = await request(app).get("/auth/me").set(auth(vendor.token));
    expect(res.status).toBe(200);
    expect(res.body.business_name).toBe("Lens Co Business");
    expect(res.body.city).toBe("Kandy");
    expect(res.body).toHaveProperty("phone", null);
    expect(res.body).not.toHaveProperty("password_hash");
  });

  it("lets a planner update name, email and phone", async () => {
    const planner = await registerPlanner();
    const email = `renamed.${Date.now()}@test.com`;
    const res = await request(app)
      .patch("/auth/me")
      .set(auth(planner.token))
      .send({ name: "New Name", email: email.toUpperCase(), phone: "+94 77 123 4567" });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("New Name");
    expect(res.body.email).toBe(email);
    expect(res.body.phone).toBe("+94 77 123 4567");

    // The new email works for login
    const login = await request(app).post("/auth/login").send({ email, password: "Password123" });
    expect(login.status).toBe(200);
  });

  it("clears the phone with an empty string and leaves other fields alone", async () => {
    const planner = await registerPlanner("Keep Me");
    await request(app).patch("/auth/me").set(auth(planner.token)).send({ phone: "0771234567" });
    const res = await request(app).patch("/auth/me").set(auth(planner.token)).send({ phone: "" });
    expect(res.status).toBe(200);
    expect(res.body.phone).toBeNull();
    expect(res.body.name).toBe("Keep Me");
  });

  it("lets a vendor update business details", async () => {
    const vendor = await registerVendor();
    const res = await request(app)
      .patch("/auth/me")
      .set(auth(vendor.token))
      .send({ businessName: "Bright Lights", city: "Galle", description: "Stage lighting" });
    expect(res.status).toBe(200);
    expect(res.body.business_name).toBe("Bright Lights");
    expect(res.body.city).toBe("Galle");
    expect(res.body.description).toBe("Stage lighting");
  });

  it("refuses business details for planners", async () => {
    const planner = await registerPlanner();
    const res = await request(app)
      .patch("/auth/me")
      .set(auth(planner.token))
      .send({ businessName: "Nope Ltd" });
    expect(res.status).toBe(400);
  });

  it("rejects an email that belongs to someone else", async () => {
    const a = await registerPlanner();
    const b = await registerPlanner();
    const res = await request(app).patch("/auth/me").set(auth(a.token)).send({ email: b.email });
    expect(res.status).toBe(409);
  });

  it("rejects invalid values and unknown fields", async () => {
    const planner = await registerPlanner();
    const bad = [{ name: "x" }, { email: "not-an-email" }, { phone: "abc" }, { role: "admin" }];
    for (const body of bad) {
      const res = await request(app).patch("/auth/me").set(auth(planner.token)).send(body);
      expect(res.status, JSON.stringify(body)).toBe(400);
    }
  });

  it("requires login", async () => {
    const res = await request(app).patch("/auth/me").send({ name: "Someone" });
    expect(res.status).toBe(401);
  });
});

describe("Change password", () => {
  it("changes the password when the current one is right", async () => {
    const planner = await registerPlanner();
    const res = await request(app)
      .post("/auth/change-password")
      .set(auth(planner.token))
      .send({ currentPassword: "Password123", newPassword: "NewPassword456" });
    expect(res.status).toBe(200);

    const oldLogin = await request(app)
      .post("/auth/login")
      .send({ email: planner.email, password: "Password123" });
    expect(oldLogin.status).toBe(401);
    const newLogin = await request(app)
      .post("/auth/login")
      .send({ email: planner.email, password: "NewPassword456" });
    expect(newLogin.status).toBe(200);
  });

  it("rejects a wrong current password", async () => {
    const planner = await registerPlanner();
    const res = await request(app)
      .post("/auth/change-password")
      .set(auth(planner.token))
      .send({ currentPassword: "WrongPassword", newPassword: "NewPassword456" });
    expect(res.status).toBe(400);
  });

  it("rejects a short or unchanged new password", async () => {
    const planner = await registerPlanner();
    const short = await request(app)
      .post("/auth/change-password")
      .set(auth(planner.token))
      .send({ currentPassword: "Password123", newPassword: "short" });
    expect(short.status).toBe(400);
    const same = await request(app)
      .post("/auth/change-password")
      .set(auth(planner.token))
      .send({ currentPassword: "Password123", newPassword: "Password123" });
    expect(same.status).toBe(400);
  });
});
