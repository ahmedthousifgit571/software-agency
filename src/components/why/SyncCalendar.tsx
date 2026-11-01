'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FINE_POINTER, gsap, MOTION_OK, useGSAP } from '@/lib/gsap';
import { whyUs } from '@/content/site';
import dunes from '@/components/why/dunes.webp';
import Persona from '@/components/why/Persona';
import Spider from '@/components/why/Spider';

const { title, body, label, month, calls } = whyUs.sync;
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const ADVANCE_MS = 4800;

function CallPanel({ call, first, shown }: { call: (typeof calls)[number]; first: boolean; shown: boolean }) {
  return (
    <div
      data-call-panel
      aria-hidden={!shown}
      style={first ? undefined : { visibility: 'hidden' }}
      className="absolute inset-0 flex flex-col justify-center gap-[clamp(12px,2.2cqw,20px)] px-[clamp(18px,5.6cqw,52px)]"
    >
      {call.slots.map((slot) => (
        <div key={slot.time}>
          <p className="text-[clamp(12px,1.6cqw,14px)] font-medium text-white">{slot.time}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[clamp(13px,2cqw,18px)] tracking-[-0.015em] text-white/70">
            {slot.title}
            {'withPerson' in slot ? (
              <>
                <Persona look={call.person.look} className="h-[clamp(20px,3.6cqw,32px)] w-[clamp(20px,3.6cqw,32px)] rounded-full" />
                <span>@{call.person.name}</span>
              </>
            ) : null}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function SyncCalendar({ className = '' }: { className?: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const shownRef = useRef(0);
  const [active, setActive] = useState(0);

  const step = (by: number) => setActive((current) => (current + by + calls.length) % calls.length);

  // Walks through the calls on its own while the card is on screen and nobody is using it.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.matchMedia(MOTION_OK).matches) return;

    let inView = false;
    let held = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.35 },
    );
    observer.observe(root);

    const timer = window.setInterval(() => {
      if (inView && !held) setActive((current) => (current + 1) % calls.length);
    }, ADVANCE_MS);

    const hold = () => {
      held = true;
    };
    const release = () => {
      held = false;
    };
    root.addEventListener('pointerenter', hold);
    root.addEventListener('pointerleave', release);
    root.addEventListener('focusin', hold);
    root.addEventListener('focusout', release);

    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      root.removeEventListener('pointerenter', hold);
      root.removeEventListener('pointerleave', release);
      root.removeEventListener('focusin', hold);
      root.removeEventListener('focusout', release);
    };
  }, []);

  // Slides the old call out and the new one in, in whichever direction it sits on the loop.
  useGSAP(
    () => {
      const panels = gsap.utils.toArray<HTMLElement>('[data-call-panel]');
      const from = shownRef.current;
      if (from === active || !panels.length) return;
      shownRef.current = active;

      const direction = (active - from + calls.length) % calls.length === 1 ? 1 : -1;
      const duration = window.matchMedia(MOTION_OK).matches ? 0.9 : 0;

      gsap.to(panels[from], { xPercent: -100 * direction, x: 0, autoAlpha: 0, duration, ease: 'nexusInOut', overwrite: true });
      gsap.fromTo(
        panels[active],
        { xPercent: 100 * direction, x: 0, autoAlpha: 0 },
        { xPercent: 0, autoAlpha: 1, duration, ease: 'nexusInOut', overwrite: true },
      );
    },
    { scope: rootRef, dependencies: [active] },
  );

  // The dunes drift against the pointer behind the glass.
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add(`${FINE_POINTER} and ${MOTION_OK}`, () => {
        const backdrop = root.querySelector('[data-sync-backdrop]');
        const moveX = gsap.quickTo(backdrop, 'x', { duration: 1.1, ease: 'power3' });
        const moveY = gsap.quickTo(backdrop, 'y', { duration: 1.1, ease: 'power3' });

        const onMove = (e: PointerEvent) => {
          const rect = root.getBoundingClientRect();
          moveX(((e.clientX - rect.left) / rect.width - 0.5) * -28);
          moveY(((e.clientY - rect.top) / rect.height - 0.5) * -20);
        };
        const onLeave = () => {
          moveX(0);
          moveY(0);
        };
        root.addEventListener('pointermove', onMove);
        root.addEventListener('pointerleave', onLeave);

        return () => {
          root.removeEventListener('pointermove', onMove);
          root.removeEventListener('pointerleave', onLeave);
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <article
      ref={rootRef}
      data-why-card
      className={`@container relative isolate flex flex-col justify-between gap-[clamp(28px,6cqw,56px)] overflow-hidden rounded-[18px] bg-graphite pb-[clamp(24px,6.4cqw,56px)] pt-[clamp(52px,9.8cqw,92px)] ${className}`}
    >
      <div data-sync-backdrop className="absolute -inset-6 -z-20">
        <Image
          src={dunes}
          alt=""
          placeholder="blur"
          fill
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-cover object-top"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[72%] bg-[linear-gradient(to_bottom,transparent,#131316)]" />

      <Spider className="left-[clamp(14px,6.4cqw,60px)]" />

      <div className="mx-auto w-[min(88cqw,100%-32px)] overflow-hidden rounded-[14px] bg-black/60 backdrop-blur-[16px] lg:w-[70cqw]">
        <header className="flex items-center justify-between border-b border-white/18 py-[clamp(14px,3cqw,26px)] pl-[clamp(18px,5.6cqw,52px)] pr-[clamp(10px,3.4cqw,32px)]">
          <p className="font-mono text-[clamp(13px,2.5cqw,22px)] uppercase tracking-[0.02em] text-white/55">{label}</p>
          <div className="flex items-center">
            <button type="button" aria-label="Previous call" onClick={() => step(-1)} className="grid h-11 w-11 place-items-center rounded-full text-white transition-colors hover:bg-white/10">
              <ChevronLeft size={19} />
            </button>
            <button type="button" aria-label="Next call" onClick={() => step(1)} className="-ml-2 grid h-11 w-11 place-items-center rounded-full text-white transition-colors hover:bg-white/10">
              <ChevronRight size={19} />
            </button>
          </div>
        </header>

        <div role="group" aria-label={label} className="border-b border-white/18 px-[clamp(8px,3.4cqw,32px)] py-[clamp(14px,2.8cqw,26px)]">
          <div aria-hidden="true" className="grid grid-cols-7 pb-[clamp(6px,1.4cqw,14px)] text-center text-[clamp(14px,2.5cqw,22px)] tracking-[-0.01em] text-white">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 place-items-center font-mono text-[clamp(13px,2.4cqw,21px)] text-white/45">
            {Array.from({ length: month.blanks }, (_, i) => (
              <span key={`blank-${i}`} aria-hidden="true" />
            ))}
            {Array.from({ length: month.days }, (_, i) => {
              const day = i + 1;
              const callIndex = calls.findIndex((call) => call.day === day);
              const call = calls[callIndex];

              return (
                <span key={day} className="grid h-[clamp(38px,6.4cqw,60px)] w-full place-items-center">
                  {call ? (
                    <button
                      type="button"
                      aria-label={`${call.slots[0].title} ${call.person.name}, day ${day}`}
                      aria-pressed={active === callIndex}
                      onClick={() => setActive(callIndex)}
                      className="group relative grid h-[clamp(32px,5.8cqw,54px)] w-[clamp(32px,5.8cqw,54px)] place-items-center after:absolute after:-inset-1.5 after:content-['']"
                    >
                      {active === callIndex ? <span className="call-touch" /> : null}
                      <Persona
                        look={call.person.look}
                        className={`relative h-full w-full rounded-[28%] transition-transform duration-500 ease-expo group-hover:scale-110 ${active === callIndex ? 'scale-105' : ''}`}
                      />
                    </button>
                  ) : day === month.today ? (
                    <span aria-current="date" className="grid h-[clamp(28px,4.8cqw,44px)] w-[clamp(28px,4.8cqw,44px)] place-items-center rounded-[8px] bg-white font-medium text-ink">
                      {day}
                    </span>
                  ) : (
                    <span aria-hidden="true">{day}</span>
                  )}
                </span>
              );
            })}
          </div>
        </div>

        <div className="relative h-[clamp(128px,24cqw,216px)] overflow-hidden">
          {calls.map((call, i) => (
            <CallPanel key={call.day} call={call} first={i === 0} shown={i === active} />
          ))}
        </div>
      </div>

      <div className="mx-auto w-[min(88cqw,100%-32px)] lg:w-[70cqw]">
        <h3 className="text-[clamp(20px,2.9cqw,28px)] font-medium tracking-[-0.03em] text-white">{title}</h3>
        <p className="mt-2 max-w-[44ch] text-[clamp(14px,1.9cqw,17px)] leading-snug tracking-[-0.012em] text-white/65">{body}</p>
      </div>
    </article>
  );
}
