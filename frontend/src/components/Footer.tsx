import Link from "next/link";
import { Logo } from "./Navbar";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#how", label: "How it works" },
      { href: "/#categories", label: "Vendor categories" },
    ],
  },
  {
    title: "Get started",
    links: [
      { href: "/register", label: "Plan an event" },
      { href: "/register?role=vendor", label: "List your business" },
      { href: "/login", label: "Log in" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="muted mt-4 text-sm">
            AI-powered event planning and vendor recommendations for
            weddings, birthdays and corporate events across Sri Lanka.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold">{col.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="muted hover:text-[var(--violet-d)]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--line)]">
        <div className="muted mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-5 py-5 text-xs">
          <p>© EventPlanner. All rights reserved.</p>
          <p>Event photography from Unsplash</p>
        </div>
      </div>
    </footer>
  );
}
