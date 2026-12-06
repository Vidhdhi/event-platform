import Image from "next/image";
import Link from "next/link";
import HeroScene3D from "@/components/landing/HeroScene3D";
import HeroActions from "@/components/landing/HeroActions";
import Reveal from "@/components/landing/Reveal";
import TiltCard from "@/components/landing/TiltCard";
import Carousel3D from "@/components/landing/Carousel3D";
import { CATEGORIES, CITIES } from "@/lib/constants";
import { IMAGES, categoryImage } from "@/lib/images";

const STATS = [
  { value: String(CITIES.length), label: "Cities covered across Sri Lanka" },
  { value: String(CATEGORIES.length), label: "Vendor categories in one place" },
  { value: "4", label: "Signals behind every match score" },
  { value: "< 1 min", label: "To create your account" },
];

const STEPS = [
  {
    title: "Describe your event",
    body: "Add the date, city, guest count and total budget. That is all the matcher needs.",
  },
  {
    title: "Get a ranked shortlist",
    body: "Vendors are scored on budget fit, distance, ratings and how well they match your brief.",
  },
  {
    title: "Book and track",
    body: "Send booking requests, get notified when vendors reply, and watch your budget update.",
  },
];

const FACTORS = [
  { label: "Budget fit", value: 92 },
  { label: "Location", value: 100 },
  { label: "Ratings", value: 88 },
  { label: "Description match", value: 76 },
];

const SLIDES = [
  { src: IMAGES.weddingCouple, label: "Weddings" },
  { src: IMAGES.balloons, label: "Birthdays" },
  { src: IMAGES.conference, label: "Conferences" },
  { src: IMAGES.dinner, label: "Dinners" },
  { src: IMAGES.concertLights, label: "Concerts" },
  { src: IMAGES.tableDecor, label: "Receptions" },
  { src: IMAGES.confetti, label: "Parties" },
  { src: IMAGES.rings, label: "Engagements" },
];

export default function Home() {
  return (
    <main className="overflow-x-clip">
      {/* ---------- Hero ---------- */}
      <section className="relative">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 pb-16 pt-10 lg:min-h-[min(calc(100svh-64px),860px)] lg:grid-cols-[1.05fr_1fr] lg:pb-24">
          <div className="rise relative z-10">
            <p className="eyebrow">
              <span className="pulse-dot" aria-hidden="true" />
              AI-matched vendors across Sri Lanka
            </p>
            <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.04] sm:text-6xl xl:text-7xl">
              Plan unforgettable events,{" "}
              <span className="text-gradient">without the chaos.</span>
            </h1>
            <p className="muted mt-6 max-w-xl text-lg sm:text-xl">
              EventPlanner brings your budget, vendor search and bookings into
              one workspace, and ranks every vendor by how well they fit your
              event.
            </p>
            <div className="mt-8">
              <HeroActions />
            </div>
            <ul className="muted mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {["Free for planners", "Live budget tracking", "Instant booking updates"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="check" aria-hidden="true">✓</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="hero-visual relative h-[420px] sm:h-[520px] lg:h-[620px]">
            <div aria-hidden="true" className="hero-glow" />
            <HeroScene3D />

            {/* Floating product previews */}
            <div className="hero-chip hero-chip-a float">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-500 text-sm font-bold text-white">
                  94%
                </span>
                <div>
                  <p className="text-sm font-semibold">Studio Lumière</p>
                  <p className="muted text-xs">Photography · Colombo</p>
                </div>
              </div>
            </div>
            <div className="hero-chip hero-chip-b float" style={{ animationDelay: "-2.5s" }}>
              <p className="muted text-xs">Budget used</p>
              <p className="text-lg font-bold">LKR 1.2M <span className="muted text-xs font-medium">of 2M</span></p>
              <div className="progress mt-2" style={{ height: 6 }}>
                <div className="progress-bar" style={{ width: "60%" }} />
              </div>
            </div>
            <div className="hero-chip hero-chip-c float" style={{ animationDelay: "-1.2s" }}>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                Booking accepted
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="mx-auto max-w-7xl px-5">
        <Reveal>
          <div className="stats-band">
            {STATS.map((s) => (
              <div key={s.label} className="px-6 py-6 text-center">
                <p className="font-display text-3xl font-extrabold sm:text-4xl">{s.value}</p>
                <p className="muted mt-1 text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ---------- Features ---------- */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:py-32">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="section-kicker">Features</p>
          <h2 className="section-title">Everything an event needs, in one calm workspace</h2>
          <p className="muted mt-4 text-lg">
            Stop juggling spreadsheets, group chats and vendor phone numbers.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 lg:grid-cols-3 lg:grid-rows-2">
          <Reveal className="lg:col-span-2 lg:row-span-2">
            <TiltCard className="feature-card h-full min-h-[420px] overflow-hidden p-0!">
              <div className="relative h-56 sm:h-72 lg:h-[58%]">
                <Image
                  src={IMAGES.tableDecor}
                  alt="A decorated reception table with flowers and glassware"
                  fill
                  sizes="(min-width: 1024px) 66vw, 100vw"
                  placeholder="blur"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/10 to-transparent" />
                <div className="match-pill absolute bottom-5 left-5">
                  <span className="text-2xl font-extrabold">94%</span>
                  <span className="text-xs leading-tight">match<br />score</span>
                </div>
              </div>
              <div className="p-7">
                <span className="feature-icon bg-violet-100 text-violet-700">✦</span>
                <h3 className="mt-4 text-2xl font-bold">Smart vendor matching</h3>
                <p className="muted mt-2 max-w-lg">
                  Our recommender weighs price against your budget, travel
                  distance between cities, review scores and how closely each
                  service description fits your event, then explains every
                  ranking.
                </p>
              </div>
            </TiltCard>
          </Reveal>

          <Reveal delay={100}>
            <TiltCard className="feature-card h-full">
              <span className="feature-icon bg-teal-100 text-teal-700">◔</span>
              <h3 className="mt-4 text-xl font-bold">A budget that tracks itself</h3>
              <p className="muted mt-2 text-sm">
                Accepted bookings and your own expenses roll into one live
                total, with a warning before you overspend.
              </p>
              <div className="mt-5 space-y-2">
                <div className="flex justify-between text-xs"><span className="muted">Allocated</span><span className="font-semibold">68%</span></div>
                <div className="progress" style={{ height: 8 }}><div className="progress-bar" style={{ width: "68%" }} /></div>
              </div>
            </TiltCard>
          </Reveal>

          <Reveal delay={200}>
            <TiltCard className="feature-card h-full">
              <span className="feature-icon bg-amber-100 text-amber-700">✉</span>
              <h3 className="mt-4 text-xl font-bold">Requests and replies, tracked</h3>
              <p className="muted mt-2 text-sm">
                Send booking requests, agree on prices, and get notified the
                moment a vendor accepts.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="chip chip-birthday">Pending</span>
                <span className="chip chip-corporate">Accepted</span>
                <span className="chip chip-wedding">Completed</span>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </section>

      {/* ---------- 3D carousel ---------- */}
      <section className="dark-section relative py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <p className="section-kicker text-teal-300!">For every occasion</p>
            <h2 className="section-title text-white!">From intimate dinners to thousand-seat conferences</h2>
            <p className="mt-4 text-lg text-white/70">
              Weddings, birthdays and corporate events each get their own
              planning view, and vendors that specialise in exactly that.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Wedding", "Birthday", "Corporate", "Other"].map((t) => (
                <span key={t} className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm font-medium text-white/85">
                  {t}
                </span>
              ))}
            </div>
          </Reveal>
          <Carousel3D slides={SLIDES} />
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:py-32">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="section-kicker">How it works</p>
          <h2 className="section-title">From idea to booked in three steps</h2>
        </Reveal>
        <ol className="steps mt-16 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 120}>
              <li className="card step h-full">
                <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
                <p className="muted mt-2">{s.body}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ---------- Match score explained ---------- */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:pb-32">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="photo-stack">
              <div className="photo-stack-back">
                <Image src={IMAGES.weddingChairs} alt="" fill sizes="(min-width: 1024px) 40vw, 90vw" placeholder="blur" className="object-cover" />
              </div>
              <div className="photo-stack-front">
                <Image
                  src={IMAGES.catering}
                  alt="A catering buffet with silver serving dishes"
                  fill
                  sizes="(min-width: 1024px) 40vw, 90vw"
                  placeholder="blur"
                  className="object-cover"
                />
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="section-kicker">Transparent AI</p>
            <h2 className="section-title">Know exactly why a vendor is recommended</h2>
            <p className="muted mt-4 text-lg">
              Every recommendation comes with a breakdown, so you can trust the
              ranking or override it with your own judgement.
            </p>
            <div className="card mt-8 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Golden Spoon Catering</p>
                  <p className="muted text-sm">Catering · Negombo · 18 km away</p>
                </div>
                <span className="rounded-xl bg-teal-500 px-3 py-1.5 text-lg font-bold text-white">89%</span>
              </div>
              {FACTORS.map((f) => (
                <div key={f.label}>
                  <div className="flex justify-between text-sm">
                    <span className="muted">{f.label}</span>
                    <span className="font-semibold">{f.value}%</span>
                  </div>
                  <div className="progress mt-1" style={{ height: 7 }}>
                    <div className="progress-bar" style={{ width: `${f.value}%` }} />
                  </div>
                </div>
              ))}
              <p className="muted text-xs">Illustrative example</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      <section id="categories" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-24 sm:pb-32">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="section-kicker">Vendor categories</p>
            <h2 className="section-title">The right people for every part of the day</h2>
          </div>
          <Link href="/register" className="btn btn-ghost">
            Browse vendors <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c} delay={i * 60} className={i === 0 ? "col-span-2 row-span-2" : i >= 5 ? "col-span-2" : ""}>
              <div className={`category-tile ${i === 0 ? "h-full min-h-[260px]" : "h-40 sm:h-48"}`}>
                <Image src={categoryImage(c)} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" placeholder="blur" className="object-cover" />
                <span className="category-label">{c}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- For vendors ---------- */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:pb-32">
        <Reveal>
          <div className="vendor-band">
            <div className="p-8 sm:p-12">
              <p className="section-kicker">For vendors</p>
              <h2 className="section-title">Get found by planners who are ready to book</h2>
              <ul className="mt-6 space-y-3">
                {[
                  "List your services with prices and photos",
                  "Accept, decline or complete requests in one dashboard",
                  "Build your reputation with verified reviews",
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="check" aria-hidden="true">✓</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              <Link href="/register?role=vendor" className="btn btn-lg mt-8">
                List your business
              </Link>
            </div>
            <div className="relative min-h-[280px]">
              <Image
                src={IMAGES.dinner}
                alt="Guests at a dinner table with plated food and wine"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                placeholder="blur"
                className="object-cover"
              />
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto max-w-7xl px-5 pb-24">
        <Reveal>
          <div className="cta-band">
            <Image src={IMAGES.confetti} alt="" fill sizes="100vw" placeholder="blur" className="object-cover" />
            <div className="cta-overlay" />
            <div className="relative z-10 mx-auto max-w-2xl px-6 py-20 text-center sm:py-24">
              <h2 className="text-4xl font-extrabold text-white sm:text-5xl">
                Your next event starts here.
              </h2>
              <p className="mt-4 text-lg text-white/80">
                Create a free account and get your first vendor shortlist in
                minutes.
              </p>
              <div className="mt-8 flex justify-center">
                <HeroActions variant="cta" />
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
