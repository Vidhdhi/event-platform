import { ReactNode } from "react";
import Image from "next/image";
import { IMAGES } from "@/lib/images";

// Two-column layout shared by the login and register pages
export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto grid min-h-[calc(100vh-64px)] max-w-7xl items-stretch gap-10 px-5 py-10 lg:grid-cols-2">
      <section className="hidden lg:block">
        <div className="auth-visual">
          <Image
            src={IMAGES.weddingChairs}
            alt="Two decorated chairs set up for an outdoor wedding"
            fill
            priority
            sizes="50vw"
            placeholder="blur"
            className="object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 z-10 p-10 text-white">
            <h2 className="max-w-md text-4xl font-extrabold leading-[1.05]">
              Plan the whole event in one place.
            </h2>
            <p className="mt-3 max-w-md text-white/80">
              Track your budget, compare vendors, and let the match score
              build your shortlist.
            </p>
          </div>

          <div className="hero-chip float right-8! top-8 left-auto! z-10 w-72">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold">Colombo Wedding Studio</p>
                <p className="muted text-sm">Photography, Colombo</p>
              </div>
              <div className="rounded-xl bg-teal-500 px-2.5 py-1.5 text-center text-white">
                <p className="text-lg font-bold leading-none">94%</p>
                <p className="text-[10px]">match</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
              <span className="chip chip-corporate">Within budget</span>
              <span className="chip chip-wedding">Same city</span>
            </div>
            <p className="muted mt-2 text-[11px]">Example recommendation</p>
          </div>
        </div>
      </section>

      <section className="rise flex items-center">
        <div className="card mx-auto w-full max-w-md p-8!">
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="muted mb-7 mt-1.5">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
