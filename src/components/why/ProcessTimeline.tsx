'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, Code, PenTool, Workflow } from 'lucide-react';
import { FINE_POINTER, gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { whyUs } from '@/content/site';

const { title, team, weeks, phases } = whyUs.timeline;
const DISCIPLINES = [PenTool, Code, Workflow];
const SWEEP_SECONDS = 3;
const TOUR_MS = 2600;
const TOUR_PAUSE_STEPS = 3; // How many turns a tap on a phase holds the tour for.

export default function ProcessTimeline({ className = '' }: { className?: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const tourPause = useRef(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [touring, setTouring] = useState(false);
  const phase = hovered === null ? null : phases[hovered];

  // The phase notes open on hover, and a touch screen has none. So once the chart has unrolled it walks
  // through them by itself while it's on screen, until someone taps a phase.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia(FINE_POINTER).matches || !window.matchMedia(MOTION_OK).matches) return;

    let inView = false;
    let seen = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !seen) seen = Date.now();
      },
      { threshold: 0.5 },
    );
    observer.observe(root);

    const timer = window.setInterval(() => {
      if (!inView || Date.now() - seen < SWEEP_SECONDS * 1000) return;
      if (tourPause.current > 0) {
        tourPause.current -= 1;
        return;
      }
      setTouring(true);
      setHovered((current) => (current === null ? 0 : (current + 1) % phases.length));
    }, TOUR_MS);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const pick = (index: number) => {
    tourPause.current = TOUR_PAUSE_STEPS;
    setTouring(false);
    setHovered(index);
  };

  // A playhead sweeps across the weeks when the chart scrolls in, unrolling each phase as it reaches it.
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const bars = gsap.utils.toArray<HTMLElement>('[data-phase-bar]');
        const playhead = root.querySelector('[data-playhead]');
        const hidden = 'inset(-2px 100% -2px -2px round 10px)';

        gsap.set(bars, { clipPath: hidden });

        const sweep = gsap.timeline({
          paused: true,
          onComplete: () => {
            gsap.set(bars, { clearProps: 'clipPath' });
          },
        });
        sweep
          .set(playhead, { autoAlpha: 1 })
          .fromTo(playhead, { xPercent: 0, x: 0 }, { xPercent: 100, duration: SWEEP_SECONDS, ease: 'none' }, 0)
          .to(playhead, { autoAlpha: 0, duration: 0.4 }, SWEEP_SECONDS - 0.2);

        phases.forEach(({ from, to }, i) => {
          sweep.to(
            bars[i],
            { clipPath: 'inset(-2px -2px -2px -2px round 10px)', duration: ((to - from + 1) / weeks) * SWEEP_SECONDS, ease: 'none' },
            ((from - 1) / weeks) * SWEEP_SECONDS,
          );
        });

        const trigger = ScrollTrigger.create({
          trigger: root,
          start: 'top 78%',
          once: true,
          onEnter: () => {
            sweep.play();
          },
        });

        return () => {
          trigger.kill();
          sweep.kill();
          gsap.set(bars, { clearProps: 'clipPath' });
          gsap.set(playhead, { clearProps: 'all' });
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <article ref={rootRef} data-why-card className={`overflow-hidden rounded-[18px] bg-carbon text-white ${className}`}>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 bg-iron px-[clamp(14px,1.2vw,22px)] pb-3 pt-[clamp(20px,3vw,52px)]">
        <h3 className="self-center text-[clamp(17px,1.25vw,22px)] font-medium tracking-[-0.01em]">{title}</h3>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 max-sm:w-full">
          <div className="flex items-center gap-2.5">
            <span className="text-[14px] font-medium tracking-[-0.01em] text-white/90">{team}</span>
            <ul className="flex">
              {DISCIPLINES.map((Icon, i) => (
                <li key={i} className="-ml-2.5 grid h-9 w-9 place-items-center rounded-[28%] border-2 border-iron bg-(image:--accent) first:ml-0">
                  <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                </li>
              ))}
            </ul>
          </div>

          {/* Tall enough on a phone for its longest note, so the page doesn't jump as the notes change. */}
          <p aria-live={touring ? 'off' : 'polite'} className="flex min-w-0 items-center rounded-lg bg-white/8 text-[13px] text-white/75 max-sm:min-h-14 max-sm:w-full">
            <span className="grid h-10 w-11 shrink-0 place-items-center border-r border-white/10">
              <CalendarDays size={17} aria-hidden="true" />
            </span>
            <span className="px-3.5 py-2">{phase ? `Weeks ${phase.from}–${phase.to}: ${phase.note}` : `Project time: ${weeks} weeks`}</span>
          </p>
        </div>
      </header>

      <div className="relative px-[clamp(14px,1.2vw,22px)] pb-[clamp(16px,1.7vw,30px)] pt-[clamp(16px,1.2vw,22px)]">
        <div className="relative">
          <div aria-hidden="true" className="grid pb-2 text-[11px] tabular-nums text-white/40" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
            {Array.from({ length: weeks }, (_, i) => (
              <span key={i} className="pl-1.5">
                <span className="max-sm:hidden">Week </span>
                <span className="sm:hidden">W</span>
                {i + 1}
              </span>
            ))}
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 rounded-md bg-[linear-gradient(to_bottom,rgba(99,102,241,0.2),rgba(168,85,247,0.07))] transition-all duration-500 ease-expo ${phase ? 'opacity-100' : 'opacity-0'}`}
              style={phase ? { left: `${((phase.from - 1) / weeks) * 100}%`, width: `${((phase.to - phase.from + 1) / weeks) * 100}%` } : undefined}
            />

            {Array.from({ length: weeks + 1 }, (_, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-0 border-l border-dashed border-white/12"
                style={{ left: `${(i / weeks) * 100}%` }}
              />
            ))}

            <ol className="relative grid gap-y-[clamp(8px,0.8vw,14px)]">
              {phases.map(({ name, from, to, note }, i) => (
                <li key={name} className="grid" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
                  <button
                    type="button"
                    data-phase-bar
                    aria-label={`${name}, weeks ${from} to ${to}. ${note}.`}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') setHovered(i);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === 'mouse') setHovered(null);
                    }}
                    onFocus={() => pick(i)}
                    onBlur={() => setHovered(null)}
                    onClick={() => pick(i)}
                    style={{ gridColumn: `${from} / ${to + 1}` }}
                    className={`group relative flex h-[clamp(44px,3vw,56px)] min-w-0 items-center justify-center gap-1.5 overflow-hidden rounded-lg border bg-carbon px-1 text-[clamp(12px,0.95vw,16px)] font-medium tracking-[-0.015em] transition-colors duration-300 max-[359px]:px-0 max-[359px]:text-[11px] ${
                      hovered === i ? 'border-electric text-white' : 'border-white/20 text-white/95'
                    }`}
                  >
                    <span className="truncate">{name}</span>
                    <ArrowRight size={14} aria-hidden="true" className="hidden shrink-0 transition-transform duration-500 ease-expo group-hover:translate-x-1 sm:block" />
                    <span aria-hidden="true" className="absolute right-2 top-1 hidden text-[11px] tabular-nums text-white/50 sm:block">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <div data-playhead aria-hidden="true" className="pointer-events-none invisible absolute inset-y-0 left-0 w-full">
              <span className="absolute inset-y-0 left-0 w-px bg-[linear-gradient(to_bottom,#a855f7,#6366f1)] shadow-[0_0_14px_2px_rgba(168,85,247,0.6)]" />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
