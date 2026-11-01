'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { animate } from 'animejs';
import { ArrowUpRight, X } from 'lucide-react';
import { gsap, useGSAP } from '@/lib/gsap';
import { emit, PREFILL_BRIEF, type BriefPrefill } from '@/lib/events';
import { briefBudgets, scopes, scopeSizes, scopeTimelines, type ScopeId } from '@/content/site';
import RollText from '@/components/ui/RollText';

type SizeId = (typeof scopeSizes)[number]['id'];
type TimelineId = (typeof scopeTimelines)[number]['id'];

const money = (value: number) => `$${(Math.round(value / 500) * 0.5).toLocaleString('en-US')}k`;

function Choice<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-3 gap-1 rounded-[14px] bg-black/5 p-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={value === option.id}
          onClick={() => onChange(option.id)}
          className={`rounded-[10px] py-2.5 text-[14px] font-medium transition-colors duration-300 touch:min-h-11 ${
            value === option.id ? 'bg-ink text-white' : 'text-black/65 hover:bg-black/5'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default function EstimateDrawer({
  open,
  onClose,
  selected,
  onToggleScope,
}: {
  open: boolean;
  onClose: () => void;
  selected: ScopeId[];
  onToggleScope: (id: ScopeId) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const lowRef = useRef<HTMLSpanElement>(null);
  const highRef = useRef<HTMLSpanElement>(null);
  const shown = useRef({ low: 0, high: 0 });

  const [size, setSize] = useState<SizeId>('standard');
  const [timeline, setTimeline] = useState<TimelineId>('standard');

  const lenis = useLenis();

  const estimate = useMemo(() => {
    const picked = scopes.filter((scope) => selected.includes(scope.id));
    const sizeFactor = scopeSizes.find((item) => item.id === size)?.multiplier ?? 1;
    const timing = scopeTimelines.find((item) => item.id === timeline) ?? scopeTimelines[1];
    const factor = sizeFactor * timing.multiplier;

    const low = picked.reduce((sum, scope) => sum + scope.low, 0) * factor;
    const high = picked.reduce((sum, scope) => sum + scope.high, 0) * factor;
    const weeks = picked.length ? Math.max(...picked.map((scope) => scope.weeks)) + (picked.length - 1) * 1.5 : 0;
    const scaledWeeks = weeks * timing.weeks * (sizeFactor > 1 ? 1.25 : sizeFactor < 1 ? 0.85 : 1);

    return {
      low,
      high,
      weeksFrom: Math.max(1, Math.round(scaledWeeks)),
      weeksTo: Math.max(2, Math.round(scaledWeeks * 1.3)),
    };
  }, [selected, size, timeline]);

  useEffect(() => {
    const target = shown.current;
    const anim = animate(target, {
      low: estimate.low,
      high: estimate.high,
      duration: 700,
      ease: 'outExpo',
      onUpdate: () => {
        if (lowRef.current) lowRef.current.textContent = money(target.low);
        if (highRef.current) highRef.current.textContent = money(target.high);
      },
    });
    return () => {
      anim.pause();
    };
  }, [estimate.low, estimate.high]);

  useEffect(() => {
    if (!open) return;

    returnFocus.current = document.activeElement as HTMLElement | null;
    lenis?.stop();
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !rootRef.current) return;

      // Keep keyboard focus inside the open dialog.
      const focusable = rootRef.current.querySelectorAll<HTMLElement>('button, a[href]');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lenis?.start();
      returnFocus.current?.focus();
    };
  }, [open, onClose, lenis]);

  useGSAP(
    () => {
      gsap.set('[data-drawer-panel]', { x: 0, xPercent: 104 });
    },
    { scope: rootRef },
  );

  useGSAP(
    () => {
      if (open) {
        gsap.to('[data-drawer-scrim]', { autoAlpha: 1, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
        gsap.set('[data-drawer-panel]', { autoAlpha: 1 });
        gsap.to('[data-drawer-panel]', { x: 0, xPercent: 0, duration: 0.9, ease: 'nexus', overwrite: 'auto' });
        gsap.fromTo(
          '[data-drawer-row]',
          { x: 44, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: 0.9, ease: 'nexus', stagger: 0.06, delay: 0.1, overwrite: 'auto' },
        );
      } else {
        gsap.to('[data-drawer-scrim]', { autoAlpha: 0, duration: 0.4, ease: 'power2.in', overwrite: 'auto' });
        gsap.to('[data-drawer-panel]', {
          x: 0,
          xPercent: 104,
          duration: 0.55,
          ease: 'nexusInOut',
          overwrite: 'auto',
          onComplete: () => void gsap.set('[data-drawer-panel]', { autoAlpha: 0 }),
        });
      }
    },
    { scope: rootRef, dependencies: [open] },
  );

  const sendToBrief = () => {
    const names = scopes.filter((scope) => selected.includes(scope.id)).map((scope) => scope.label);
    const budget = estimate.high <= 5000 ? briefBudgets[0] : estimate.high <= 15000 ? briefBudgets[1] : briefBudgets[2];

    emit<BriefPrefill>(PREFILL_BRIEF, {
      needs: names,
      budget,
      details: `Estimate from the site: ${money(estimate.low)} to ${money(estimate.high)}, ${estimate.weeksFrom}–${estimate.weeksTo} weeks. Scope: ${names.join(', ') || 'not sure yet'}. Size: ${size}. Timeline: ${timeline}.`,
    });

    onClose();
    lenis?.start();
    lenis?.scrollTo('#contact', { offset: -96, force: true, duration: 1.6 });
  };

  return (
    <div ref={rootRef} className={`fixed inset-0 z-60 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        data-drawer-scrim
        onClick={onClose}
        className="invisible absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        style={{ opacity: 0 }}
      />
      <div
        data-drawer-panel
        role="dialog"
        aria-modal="true"
        aria-labelledby="estimate-title"
        data-lenis-prevent
        className="absolute inset-y-[clamp(8px,1.1vw,16px)] right-[clamp(8px,1.1vw,16px)] flex w-[min(100%-16px,560px)] flex-col overflow-y-auto rounded-[22px] bg-white text-ink"
        style={{ visibility: 'hidden' }}
      >
        <div className="flex items-start justify-between gap-6 p-[clamp(20px,2.2vw,32px)] pb-0">
          <div>
            <p className="text-kicker text-black/50">Project estimate</p>
            <h3 id="estimate-title" className="text-display-md mt-3">
              Get a number in under a minute
            </h3>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close estimate"
            tabIndex={open ? undefined : -1}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-black/6 transition-colors duration-300 hover:bg-ink hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-6 p-[clamp(20px,2.2vw,32px)]">
          <div data-drawer-row>
            <p className="mb-2.5 text-[14px] font-medium">What are we building?</p>
            <div className="flex flex-wrap gap-2">
              {scopes.map((scope) => {
                const on = selected.includes(scope.id);
                return (
                  <button
                    key={scope.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onToggleScope(scope.id)}
                    tabIndex={open ? undefined : -1}
                    className={`rounded-full border px-4 py-2 text-[14px] font-medium transition-colors duration-300 touch:min-h-11 ${
                      on ? 'border-transparent bg-(image:--accent) text-white' : 'border-black/15 hover:border-black/40'
                    }`}
                  >
                    {scope.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div data-drawer-row>
            <p className="mb-2.5 text-[14px] font-medium">Size</p>
            <Choice label="Project size" options={scopeSizes} value={size} onChange={setSize} />
          </div>

          <div data-drawer-row>
            <p className="mb-2.5 text-[14px] font-medium">Timeline</p>
            <Choice label="Project timeline" options={scopeTimelines} value={timeline} onChange={setTimeline} />
          </div>

          <div data-drawer-row className="@container rounded-[18px] bg-ink p-6 text-white">
            <p className="text-[13px] text-white/60">Rough range</p>
            {/* The widest range, like $13.5k – $94.5k, is about 5.8em plus its two gaps. It stays on one line at any width. */}
            <p className="mt-3 flex items-baseline gap-x-3 pt-[0.16em] text-[min(clamp(3rem,5vw,4.75rem),(100cqw-24px)/5.8)]" aria-live="polite">
              <span className="poster inline-block">
                <span ref={lowRef}>{money(0)}</span>
              </span>
              <span className="poster inline-block text-white/40">–</span>
              <span className="poster inline-block">
                <span ref={highRef}>{money(0)}</span>
              </span>
            </p>
            <p className="mt-4 text-[14px] text-white/70">
              {selected.length
                ? `About ${estimate.weeksFrom}–${estimate.weeksTo} weeks. Final quote after a short scoping call.`
                : 'Pick at least one scope to see a range.'}
            </p>
          </div>
        </div>

        <div data-drawer-row className="p-[clamp(20px,2.2vw,32px)] pt-0">
          <button
            type="button"
            onClick={sendToBrief}
            tabIndex={open ? undefined : -1}
            className="roll-host flex w-full items-center justify-center gap-2 rounded-[14px] bg-ink py-4 text-[15px] font-medium text-white"
          >
            <RollText text="Send this to Ahmed" />
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
