"use client";

import { FormEvent, useEffect, useState } from "react";
import Protected from "@/components/Protected";
import PasswordField from "@/components/PasswordField";
import { useAuth, type User } from "@/lib/auth";
import { api } from "@/lib/api";
import { CITIES } from "@/lib/constants";
import { formatDate } from "@/lib/format";

type Notice = { kind: "ok" | "error"; text: string } | null;

function NoticeLine({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return notice.kind === "ok" ? (
    <p className="success" role="status">{notice.text}</p>
  ) : (
    <p className="error" role="alert">{notice.text}</p>
  );
}

function DetailsForm({ profile, onSaved }: { profile: User; onSaved: (u: User) => void }) {
  const isVendor = profile.role === "vendor";
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [businessName, setBusinessName] = useState(profile.business_name ?? "");
  const [city, setCity] = useState(profile.city ?? "");
  const [description, setDescription] = useState(profile.description ?? "");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const dirty =
    name !== profile.name ||
    email !== profile.email ||
    phone !== (profile.phone ?? "") ||
    (isVendor &&
      (businessName !== (profile.business_name ?? "") ||
        city !== (profile.city ?? "") ||
        description !== (profile.description ?? "")));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const updated = await api<User>("/auth/me", {
        method: "PATCH",
        json: {
          name,
          email,
          phone,
          ...(isVendor ? { businessName, city, description } : {}),
        },
      });
      onSaved(updated);
      setNotice({ kind: "ok", text: "Your profile has been saved." });
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof Error ? err.message : "Could not save your profile" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <section className="card p-7!">
        <h2 className="text-xl font-bold">Personal details</h2>
        <p className="muted mt-1 text-sm">How you appear to {isVendor ? "planners" : "vendors"} on the platform.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="p-name">Full name</label>
            <input id="p-name" className="input" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="p-email">Email</label>
            <input id="p-email" type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="p-phone">
              Phone <span className="muted font-normal">(optional)</span>
            </label>
            <input id="p-phone" type="tel" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+94 77 123 4567" autoComplete="tel" />
          </div>
        </div>
      </section>

      {isVendor && (
        <section className="card p-7!">
          <h2 className="text-xl font-bold">Business details</h2>
          <p className="muted mt-1 text-sm">Shown on every service you list.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-biz">Business name</label>
              <input id="p-biz" className="input" required minLength={2} value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="p-city">City</label>
              <select id="p-city" className="input" required value={city} onChange={(e) => setCity(e.target.value)}>
                {!CITIES.includes(city) && <option value={city}>{city || "Choose a city"}</option>}
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="p-desc">About your business</label>
              <textarea
                id="p-desc"
                className="input min-h-28"
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What you do, your style, and what makes you different."
              />
              <p className="muted mt-1 text-right text-xs">{description.length}/2000</p>
            </div>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn" disabled={saving || !dirty}>
          {saving && <span className="spinner" />}
          {saving ? "Saving..." : "Save changes"}
        </button>
        <NoticeLine notice={notice} />
      </div>
    </form>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (next !== confirm) {
      setNotice({ kind: "error", text: "The new passwords do not match." });
      return;
    }
    setSaving(true);
    try {
      await api("/auth/change-password", {
        method: "POST",
        json: { currentPassword: current, newPassword: next },
      });
      setCurrent("");
      setNext("");
      setConfirm("");
      setNotice({ kind: "ok", text: "Password updated." });
    } catch (err) {
      setNotice({ kind: "error", text: err instanceof Error ? err.message : "Could not change your password" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-7!">
      <h2 className="text-xl font-bold">Password</h2>
      <p className="muted mt-1 text-sm">Use at least 8 characters.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <PasswordField label="Current password" value={current} onChange={setCurrent} autoComplete="current-password" />
        <PasswordField label="New password" value={next} onChange={setNext} minLength={8} autoComplete="new-password" />
        <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} minLength={8} autoComplete="new-password" />
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-ghost" disabled={saving || !current || !next}>
          {saving && <span className="spinner" />}
          {saving ? "Updating..." : "Update password"}
        </button>
        <NoticeLine notice={notice} />
      </div>
    </form>
  );
}

function ProfileContent() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    api<User>("/auth/me")
      .then((p) => live && setProfile(p))
      .catch((err) => live && setError(err instanceof Error ? err.message : "Could not load your profile"));
    return () => {
      live = false;
    };
  }, []);

  function onSaved(u: User) {
    setProfile(u);
    updateUser(u);
  }

  const shown = profile ?? user!;
  const isVendor = shown.role === "vendor";

  return (
    <main className="mx-auto max-w-4xl px-5 py-10">
      <header className="profile-hero">
        <div className="profile-avatar" aria-hidden="true">{shown.name.charAt(0).toUpperCase()}</div>
        <div className="min-w-0">
          <p className="section-kicker text-teal-300!">Account</p>
          <h1 className="mt-1 truncate text-3xl font-extrabold text-white sm:text-4xl">{shown.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-white/75">
            <span className="rounded-full bg-white/15 px-3 py-1 font-semibold text-white">
              {isVendor ? "Vendor" : "Event planner"}
            </span>
            {isVendor && shown.business_name && <span>{shown.business_name}</span>}
            {shown.created_at && <span>Member since {formatDate(shown.created_at)}</span>}
          </div>
        </div>
      </header>

      <div className="mt-8 space-y-8">
        {error && <p className="error" role="alert">{error}</p>}
        {!profile && !error && (
          <>
            <div className="skeleton h-64" />
            <div className="skeleton h-48" />
          </>
        )}
        {profile && <DetailsForm key={profile.user_id} profile={profile} onSaved={onSaved} />}
        {profile && <PasswordForm />}
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Protected>
      <ProfileContent />
    </Protected>
  );
}
