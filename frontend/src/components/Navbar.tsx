"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import NotificationBell from "./NotificationBell";
import UserMenu from "./UserMenu";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="EventPlanner home">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
          <path d="M5 4h14v4H9v2.5h8v3.5H9V16h10v4H5z" fill="currentColor" />
        </svg>
      </span>
      <span className="font-display text-lg font-bold tracking-tight">EventPlanner</span>
    </Link>
  );
}

// Static placeholder shown while the navbar's route data loads
export function NavbarShell() {
  return (
    <header className="navbar">
      <nav className="mx-auto flex h-16 max-w-7xl items-center px-5" aria-label="Main">
        <Logo />
      </nav>
    </header>
  );
}

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const home = user?.role === "vendor" ? "/vendor" : "/dashboard";
  const links = user
    ? [
        ...(user.role === "user" ? [{ href: "/browse", label: "Find vendors" }] : []),
        { href: home, label: "Dashboard" },
        ...(user.role === "user" ? [{ href: "/events/new", label: "New event" }] : []),
      ]
    : [
        { href: "/#features", label: "Features" },
        { href: "/#how", label: "How it works" },
        { href: "/#categories", label: "Vendors" },
      ];

  const isActive = (href: string) => {
    if (href.includes("#")) return false;
    // An event's own page belongs to the planner's dashboard
    if (href === "/dashboard" && pathname.startsWith("/events/") && pathname !== "/events/new") return true;
    return pathname === href || pathname.startsWith(href + "/");
  };

  function onLogout() {
    logout();
    setOpen(false);
    router.push("/login");
  }

  return (
    <header className={`navbar ${scrolled || open ? "navbar-scrolled" : ""}`}>
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5" aria-label="Main">
        <Logo />

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="nav-link"
              aria-current={isActive(l.href) ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 text-sm">
          {loading ? (
            <span className="skeleton h-9 w-28 rounded-xl!" />
          ) : user ? (
            <>
              <NotificationBell />
              <UserMenu user={user} onLogout={onLogout} />
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link hidden sm:inline-flex">
                Log in
              </Link>
              <Link href="/register" className="btn btn-sm">
                Get started
              </Link>
            </>
          )}
          <button
            type="button"
            className="menu-btn md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className={`burger ${open ? "is-open" : ""}`} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="mobile-menu md:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="mobile-link"
              aria-current={isActive(l.href) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          {user ? (
            <>
            <Link href="/profile" className="mobile-link" onClick={() => setOpen(false)}>
              Profile
            </Link>
            <button onClick={onLogout} className="mobile-link text-left text-red-600">
              Log out
            </button>
            </>
          ) : (
            <Link href="/login" className="mobile-link" onClick={() => setOpen(false)}>
              Log in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
