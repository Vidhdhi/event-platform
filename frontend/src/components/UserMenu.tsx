"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import type { User } from "@/lib/auth";

// Avatar button with a dropdown: profile, dashboard, log out
export default function UserMenu({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const home = user.role === "vendor" ? "/vendor" : "/dashboard";

  // Close when the page holding the navbar is hidden by a navigation
  useLayoutEffect(() => () => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        className="avatar-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
        <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true" className="hidden text-[var(--muted)] sm:block">
          <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div role="menu" className="menu-panel right-0 w-64">
          <div className="border-b border-[var(--line)] px-4 py-3">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="muted truncate text-xs">{user.email}</p>
            <span className="chip chip-wedding mt-2">{user.role === "vendor" ? "Vendor" : "Planner"}</span>
          </div>
          <div className="p-1.5">
            <Link role="menuitem" href="/profile" className="menu-item" onClick={() => setOpen(false)}>
              Profile and settings
            </Link>
            <Link role="menuitem" href={home} className="menu-item" onClick={() => setOpen(false)}>
              Dashboard
            </Link>
            {user.role === "user" && (
              <Link role="menuitem" href="/events/new" className="menu-item" onClick={() => setOpen(false)}>
                New event
              </Link>
            )}
          </div>
          <div className="border-t border-[var(--line)] p-1.5">
            <button
              role="menuitem"
              type="button"
              className="menu-item w-full text-left text-red-600"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
