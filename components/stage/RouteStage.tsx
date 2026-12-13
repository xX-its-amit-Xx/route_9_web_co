"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { PRICING, FOUNDING_OFFER, PROCESS, FAQ, SITE } from "@/lib/content";
import { BOOKING_URL, HAS_REAL_BOOKING_LINK } from "@/lib/agent";

const FloatingScene = dynamic(() => import("./FloatingScene").then((m) => m.FloatingScene), { ssr: false });

const EXITS = [
  { id: "exit-1", n: 1, label: "Home" },
  { id: "exit-2", n: 2, label: "Prices" },
  { id: "exit-3", n: 3, label: "Shop" },
  { id: "exit-4", n: 4, label: "Assistants" },
  { id: "exit-5", n: 5, label: "How it works" },
  { id: "exit-6", n: 6, label: "Book" },
] as const;

const btn =
  "inline-flex min-h-14 items-center justify-center rounded-full px-7 text-lg font-bold transition active:scale-95 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white";
const primary = `${btn} bg-[#D4682A] text-[#1C1209] hover:bg-[#E07838]`;
const ghost = `${btn} border-2 border-white/70 text-white hover:bg-white/10`;

export function RouteStage() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const go = useCallback(
    (i: number) => {
      const k = Math.max(0, Math.min(EXITS.length - 1, i));
      document.getElementById(EXITS[k].id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    },
    [reduced],
  );

  // Which panel is crossing the middle of the viewport; keep URL hash in sync (deep links).
  useEffect(() => {
    const r = root.current;
    if (!r) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            const i = EXITS.findIndex((x) => x.id === e.target.id);
            if (i >= 0) { setActive(i); history.replaceState(null, "", `#${EXITS[i].id}`); }
          }
      },
      { root: r, rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    EXITS.forEach((x) => { const el = document.getElementById(x.id); if (el) io.observe(el); });
    const h = location.hash.slice(1);
    if (h) document.getElementById(h)?.scrollIntoView({ block: "start" });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); go(active + 1); }
      if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); go(active - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, go]);

  const last = active === EXITS.length - 1;

  return (
    <div className="fixed inset-0 bg-[#0B3F27] text-white" style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}>
      {/* CSS backdrop: always present, so no-WebGL / reduced-data users still see the brand */}
      <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(120% 80% at 70% 20%, #14744a 0%, #0B3F27 55%, #06261a 100%)" }} />
      <FloatingScene active={active} reduced={reduced} />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-3 sm:px-8">
        <a href="#exit-1" onClick={(e) => { e.preventDefault(); go(0); }} className="pointer-events-auto flex items-center gap-3 rounded focus-visible:outline focus-visible:outline-4 focus-visible:outline-white" aria-label="Route 9 Web, back to top">
          <span className="grid h-11 w-11 place-items-center rounded-lg border-[3px] border-white bg-[#0f5c37] text-xl font-extrabold">9</span>
          <span className="text-lg font-bold tracking-tight">Route 9 Web</span>
        </a>
        <a href={BOOKING_URL} className="pointer-events-auto hidden min-h-11 items-center rounded-full bg-[#D4682A] px-5 font-bold text-[#1C1209] sm:inline-flex">Book a free chat</a>
      </header>

      {/* Exit rail: one tap to any section */}
      <nav aria-label="Exits" className="absolute right-1 top-1/2 z-30 flex -translate-y-1/2 flex-col gap-1 sm:right-4">
        {EXITS.map((x, i) => (
          <button key={x.id} onClick={() => go(i)} aria-label={`Exit ${x.n}: ${x.label}`} aria-current={active === i ? "step" : undefined}
            className={`group relative grid h-12 w-12 place-items-center rounded-full text-sm font-extrabold transition focus-visible:outline focus-visible:outline-4 focus-visible:outline-white ${active === i ? "bg-white text-[#0B3F27]" : "bg-black/30 text-white hover:bg-white/20"}`}>
            {x.n}
            <span className="pointer-events-none absolute right-14 hidden whitespace-nowrap rounded bg-black/70 px-2 py-1 text-xs font-semibold opacity-0 group-hover:opacity-100 sm:block">{x.label}</span>
          </button>
        ))}
      </nav>

      <div ref={root} data-lenis-prevent className="absolute inset-0 z-10 overflow-y-auto overscroll-contain" style={{ scrollSnapType: "y proximity", scrollBehavior: reduced ? "auto" : "smooth" }}>
        <main>
          <Panel id="exit-1" tag="Exit 1 · Shrewsbury, MA">
            <h1 className="text-5xl leading-[1.02] sm:text-7xl" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>
              Small shops.<br /><span className="text-[#F29A57] italic">Big presence.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/90 sm:text-xl">
              Websites for the barbers, bakers and family restaurants along Route 9, built so customers <em>and their AI assistants</em> can find your hours, your prices and a way to book.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => go(1)} className={primary}>See prices</button>
              <a href={BOOKING_URL} className={ghost}>Book a free 20-min chat</a>
            </div>
          </Panel>

          <Panel id="exit-2" tag="Exit 2 · Prices">
            <h2 className="text-4xl sm:text-6xl" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>Clear prices. No contract.</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-3">
              {PRICING.map((p) => (
                <li key={p.name} className={`rounded-2xl border-2 p-5 ${p.highlighted ? "border-[#F29A57] bg-white/15" : "border-white/30 bg-white/10"}`}>
                  <p className="text-sm font-bold uppercase tracking-widest text-[#F8B27F]">{p.name}{p.highlighted ? " · most popular" : ""}</p>
                  <p className="mt-1 text-4xl font-extrabold">{p.setup}</p>
                  <p className="text-white/85">{p.monthly ? `then ${p.monthly}` : "tell me what you need"}</p>
                  <p className="mt-3 text-sm text-white/85">{p.description}</p>
                  <ul className="mt-3 space-y-1 text-sm text-white/80">
                    {p.features.slice(0, 4).map((f) => <li key={f}>+ {f}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-2xl rounded-xl bg-[#D4682A] px-4 py-3 font-semibold text-[#1C1209]">{FOUNDING_OFFER.headline}: {FOUNDING_OFFER.body}</p>
          </Panel>

          <Panel id="exit-3" tag="Exit 3 · Who it is for">
            <h2 className="text-4xl sm:text-6xl" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>Independent shops. Not chains.</h2>
            <p className="mt-4 max-w-xl text-lg text-white/90">The owner is behind the counter, not answering a support ticket. So I answer the same day, I can meet you at the shop, and I know what people on this stretch of Route 9 search for.</p>
            <p className="mt-4 text-white/80">Barbershops, salons, bakeries, restaurants, boutiques, auto repair, florists. Shrewsbury, Westborough, Northborough, Worcester, Framingham.</p>
          </Panel>

          <Panel id="exit-4" tag="Exit 4 · Found by assistants">
            <h2 className="text-4xl sm:text-6xl" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>Can an AI assistant book you?</h2>
            <p className="mt-4 max-w-xl text-lg text-white/90">More customers now ask a phone assistant: &ldquo;find me a haircut tonight.&rdquo; It can only recommend shops whose hours, prices and booking link it can read. Every Route 9 site ships with that data built in, and this site is built the same way.</p>
            <ul className="mt-5 grid max-w-xl gap-2 text-white/90">
              <li>&#10003; Hours, services and prices in machine-readable form</li>
              <li>&#10003; A real booking link, not a &ldquo;call us&rdquo; dead end</li>
              <li>&#10003; Google Business Profile kept in step with the site</li>
            </ul>
          </Panel>

          <Panel id="exit-5" tag="Exit 5 · How it works">
            <h2 className="text-4xl sm:text-6xl" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>Four steps, one day to launch.</h2>
            <ol className="mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
              {PROCESS.map((s) => (
                <li key={s.step} className="rounded-2xl border border-white/25 bg-white/10 p-4">
                  <p className="text-sm font-bold text-[#F8B27F]">Step {s.step}</p>
                  <p className="text-lg font-bold">{s.heading}</p>
                  <p className="mt-1 text-sm text-white/85">{s.body}</p>
                </li>
              ))}
            </ol>
            <details className="mt-4 max-w-3xl rounded-xl border border-white/25 bg-white/5 p-4">
              <summary className="cursor-pointer text-lg font-bold">Common questions</summary>
              <dl className="mt-3 space-y-3 text-sm text-white/85">
                {FAQ.map((f) => (<div key={f.q}><dt className="font-bold text-white">{f.q}</dt><dd>{f.a}</dd></div>))}
              </dl>
            </details>
          </Panel>

          <Panel id="exit-6" tag="Exit 6 · Book">
            <h2 className="text-4xl sm:text-6xl" style={{ fontFamily: "var(--font-display), Georgia, serif" }}>Take the next exit.</h2>
            <p className="mt-4 max-w-xl text-lg text-white/90">A free 20-minute chat, at your shop or by phone. You see a working preview before you pay anything.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={BOOKING_URL} className={primary}>{HAS_REAL_BOOKING_LINK ? "Pick a time" : "Book by email"}</a>
              <a href={`tel:${SITE.phone.replace(/\D/g, "")}`} className={ghost}>Call or text {SITE.phone}</a>
              <a href={`mailto:${SITE.email}`} className={ghost}>{SITE.email}</a>
            </div>
            <p className="mt-10 text-sm text-white/60">&copy; {new Date().getFullYear()} {SITE.name} · {SITE.location} · <a className="inline-block min-h-11 py-3 underline" href="/llms.txt">llms.txt</a> · <a className="inline-block min-h-11 py-3 underline" href="/classic">classic site</a></p>
          </Panel>
        </main>
      </div>

      {/* One-gesture navigation: always-reachable thumb button */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center pb-4 pr-14 sm:pr-0">
        <button onClick={() => go(last ? 0 : active + 1)} className={`${primary} pointer-events-auto min-w-56 shadow-xl shadow-black/40`}>
          {last ? "Back to start" : `Next exit: ${EXITS[active + 1].label}`} <span aria-hidden className="ml-2">{last ? "\u2191" : "\u2193"}</span>
        </button>
      </div>
    </div>
  );
}

function Panel({ id, tag, children }: { id: string; tag: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-label={tag} className="relative flex min-h-dvh flex-col justify-center px-5 pb-28 pt-24 pr-16 sm:px-12 sm:pr-24 lg:px-20" style={{ scrollSnapAlign: "start" }}>
      <div className="max-w-3xl lg:max-w-2xl">
        <p className="mb-4 inline-block rounded border-2 border-white px-3 py-1 text-xs font-extrabold uppercase tracking-widest">{tag}</p>
        {children}
      </div>
    </section>
  );
}
