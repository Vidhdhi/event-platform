"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";

// Calls to action that adapt to whether the visitor is signed in
export default function HeroActions({ variant = "hero" }: { variant?: "hero" | "cta" }) {
  const { user, loading } = useAuth();
  const home = user?.role === "vendor" ? "/vendor" : "/dashboard";
  const light = variant === "cta";

  if (!loading && user) {
    return (
      <div className={`flex flex-wrap items-center gap-3 ${light ? "justify-center" : ""}`}>
        <Link href={home} className={`btn btn-lg ${light ? "btn-white" : ""}`}>
          Go to your dashboard <span aria-hidden="true">→</span>
        </Link>
        {user.role === "user" && (
          <Link href="/events/new" className={`btn btn-lg ${light ? "btn-outline-light" : "btn-ghost"}`}>
            Plan a new event
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-3 ${light ? "justify-center" : ""}`}>
      <Link href="/register" className={`btn btn-lg ${light ? "btn-white" : ""}`}>
        Start planning free <span aria-hidden="true">→</span>
      </Link>
      <Link href="/register?role=vendor" className={`btn btn-lg ${light ? "btn-outline-light" : "btn-ghost"}`}>
        I&apos;m a vendor
      </Link>
    </div>
  );
}
