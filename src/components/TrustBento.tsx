'use client';

import { useRef } from 'react';
import { animate, stagger, svg as animeSvg, utils } from 'animejs';
import { gsap, liveWhileCentred, MOTION_OK, ScrollTrigger, TOUCH_MOTION, useGSAP } from '@/lib/gsap';
import { trustMetrics } from '@/content/site';
import RevealText from '@/components/ui/RevealText';

const { shipped, retention, stack, direct } = trustMetrics;
const GAUGE_RADIUS = 92;
const CELL = 'spot @container flex flex-col border-b border-r border-white/10 p-[clamp(20px,2.2vw,40px)] max-[359px]:p-4';
const LABEL = 'text-[clamp(15px,1.25vw,20px)] font-medium tracking-[-0.015em] text-white/85 max-md:text-[14px] max-md:leading-snug';

function CellIndex({ n }: { n: string }) {
  return <span className="text-[13px] tabular-nums text-white/40">({n})</span>;
}

function DotMatrix() {
  return (
    <div className="grid grid-cols-10 gap-[clamp(4px,0.5vw,9px)]" aria-hidden="true">
      {Array.from({ length: shipped.value }, (_, i) => (
        <span key={i} data-dot className="aspect-square rounded-[28%] bg-(image:--accent)" />
      ))}
    </div>
  );
}

function Gauge() {
  return (
    <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
      <defs>
        <linearGradient id="gaugeStroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r={GAUGE_RADIUS} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
      <circle
        data-gauge
        cx="100"
        cy="100"
        r={GAUGE_RADIUS}
        fill="none"
        stroke="url(#gaugeStroke)"
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${retention.value} 100`}
      />
    </svg>
  );
}

function DirectLine() {
  return (
    <svg viewBox="0 0 160 320" className="h-full w-full" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="directStroke" gradientUnits="userSpaceOnUse" x1="80" y1="44" x2="80" y2="276">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      <path data-direct-line d="M80 44 V276" stroke="url(#directStroke)" strokeWidth="1.5" />
      <circle cx="80" cy="44" r="28" fill="#17171b" stroke="rgba(255,255,255,0.18)" />
      <text x="80" y="49" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="500">
        You
      </text>
      <circle cx="80" cy="276" r="28" fill="url(#directStroke)" />
      <text x="80" y="281" textAnchor="middle" fill="#fff" fontSize="12.5" fontWeight="500">
        Founder
      </text>
      <circle data-direct-pulse cx="80" cy="72" r="4" fill="#fff" opacity="0" />
      <rect x="44" y="147" width="72" height="26" rx="13" fill="#0a0a0a" stroke="rgba(255,255,255,0.18)" />
      <text x="80" y="164" textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize="11">
        0 handoffs
      </text>
    </svg>
  );
}

export default function TrustBento() {
  const rootRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const grid = gridRef.current;
      if (!grid) return;

      const cells = gsap.utils.toArray<HTMLElement>('[data-cell]');
      const onPointer = (e: PointerEvent) => {
        cells.forEach((cell) => {
          const rect = cell.getBoundingClientRect();
          cell.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          cell.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
      };
      grid.addEventListener('pointermove', onPointer);

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const countShipped = grid.querySelector('[data-count="shipped"]');
        const countRetention = grid.querySelector('[data-count="retention"]');
        const dots = grid.querySelectorAll('[data-dot]');
        const words = grid.querySelectorAll('[data-big-char]');

        utils.set(dots, { opacity: 0.1, scale: 0.72 });
        utils.set(words, { translateY: '108%' });
        utils.set(cells, { opacity: 0 });

        const gauge = animeSvg.createDrawable('[data-gauge]');
        const line = animeSvg.createDrawable('[data-direct-line]');
        utils.set(gauge, { draw: '0 0' });
        utils.set(line, { draw: '0 0' });

        let pulse: ReturnType<typeof animate> | null = null;

        const run = () => {
          animate(cells, { opacity: 1, duration: 900, delay: stagger(90), ease: 'outQuad' });

          const counter = { shipped: 0, retention: 0 };
          animate(counter, {
            shipped: shipped.value,
            retention: retention.value,
            duration: 2200,
            ease: 'outExpo',
            onUpdate: () => {
              if (countShipped) countShipped.textContent = String(Math.round(counter.shipped));
              if (countRetention) countRetention.textContent = String(Math.round(counter.retention));
            },
          });

          animate(dots, { opacity: 1, scale: 1, duration: 500, delay: stagger(26, { start: 140 }), ease: 'outBack(2)' });
          animate(words, { translateY: '0%', duration: 1100, delay: stagger(36, { start: 200 }), ease: 'outExpo' });
          animate(gauge, { draw: `0 ${retention.value / 100}`, duration: 2200, ease: 'outExpo' });
          animate(line, { draw: '0 1', duration: 1400, delay: 300, ease: 'inOutCubic' });

          pulse = animate('[data-direct-pulse]', {
            cy: [72, 248],
            opacity: [0, 1, 1, 0],
            duration: 1700,
            delay: 1500,
            loop: true,
            loopDelay: 700,
            ease: 'inOutSine',
          });
        };

        const trigger = ScrollTrigger.create({ trigger: grid, start: 'top 78%', once: true, onEnter: run });

        return () => {
          trigger.kill();
          pulse?.pause();
          utils.set(dots, { opacity: 1, scale: 1 });
          utils.set(words, { translateY: '0%' });
          utils.set(cells, { opacity: 1 });
        };
      });

      // There's no cursor to carry the spotlight on a touch screen, so the scroll position walks it across each cell.
      mm.add(TOUCH_MOTION, () => {
        const live = liveWhileCentred(cells);
        const walks = cells.map((cell) =>
          ScrollTrigger.create({
            trigger: cell,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: ({ progress }) => {
              cell.style.setProperty('--mx', `${progress * 100}%`);
              cell.style.setProperty('--my', `${progress * 100}%`);
            },
          }),
        );

        return () => {
          [...live, ...walks].forEach((trigger) => trigger.kill());
        };
      });

      return () => grid.removeEventListener('pointermove', onPointer);
    },
    { scope: rootRef },
  );

  const bigWord = (word: string, className: string) => (
    <span className={`block overflow-hidden pt-[0.16em] ${className}`}>
      <span className="poster inline-block">
        {word.split('').map((char, i) => (
          <span key={i} data-big-char className="inline-block">
            {char}
          </span>
        ))}
      </span>
    </span>
  );

  return (
    <section
      ref={rootRef}
      id="trust"
      aria-labelledby="trust-heading"
      className="relative bg-ink px-(--gutter) pb-(--section-y) pt-(--section-y) text-white"
    >
      <div className="mb-[clamp(32px,4vw,72px)] flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-kicker mb-5 text-white/50">Trust metrics</p>
          <RevealText as="h2" id="trust-heading" text="Proof, in plain numbers" className="text-display-lg" />
        </div>
        <p className="max-w-90 text-[15px] leading-relaxed text-white/55">
          One senior team across design, engineering and automation, measured on what actually reaches production.
        </p>
      </div>

      {/* Phones keep the bento's shape, so the big numbers read together rather than as one long column.
          Every poster size below md is a share of its cell's width, which keeps each word on one line. */}
      <div
        ref={gridRef}
        className="spot-field grid grid-cols-2 border-l border-t border-white/10 lg:grid-cols-4"
      >
        <article data-cell className={`${CELL} col-span-2 min-h-72 justify-between overflow-hidden md:min-h-85`}>
          <div className="flex items-start justify-between gap-8">
            <CellIndex n="01" />
            <div className="w-[min(46%,300px)]">
              <DotMatrix />
            </div>
          </div>
          <div>
            <p className="overflow-hidden pt-[0.16em] text-[clamp(6rem,14vw,16rem)] max-md:text-[52cqw]">
              <span className="poster inline-block">
                <span data-count="shipped">{shipped.value}</span>
                <span className="bg-(image:--accent) bg-clip-text text-transparent">{shipped.suffix}</span>
              </span>
            </p>
            <h3 className={`${LABEL} mt-5`}>{shipped.label}</h3>
          </div>
        </article>

        <article data-cell className={`${CELL} justify-between md:min-h-85`}>
          <CellIndex n="02" />
          <div className="relative mx-auto my-6 grid aspect-square w-[min(100%,270px)] place-items-center max-md:my-4">
            <Gauge />
            <p className="overflow-hidden pt-[0.16em] text-[clamp(4rem,6.4vw,7rem)] max-md:text-[36cqw]">
              <span className="poster inline-block">
                <span data-count="retention">{retention.value}</span>
                {retention.suffix}
              </span>
            </p>
          </div>
          <h3 className={LABEL}>{retention.label}</h3>
        </article>

        <article data-cell className={`${CELL} row-span-2 md:min-h-85 lg:row-start-1 lg:col-start-4`}>
          <CellIndex n="03" />
          <div className="my-6 min-h-55 flex-1 max-md:my-4">
            <DirectLine />
          </div>
          <div>
            {bigWord(direct.word, 'text-[clamp(4rem,6.4vw,7.5rem)] max-md:text-[40cqw]')}
            <h3 className={`${LABEL} mt-5 max-md:mt-3`}>{direct.label}</h3>
          </div>
        </article>

        <article data-cell className={`${CELL} min-h-44 justify-between md:min-h-60`}>
          <CellIndex n="04" />
          <p className="max-w-65 text-[clamp(18px,1.6vw,28px)] font-medium leading-[1.2] tracking-tight max-md:mt-5 max-md:text-[15px]">
            From the first call to production, without a handoff between vendors.
          </p>
        </article>

        <article data-cell className={`${CELL} col-span-2 min-h-56 justify-between overflow-hidden md:min-h-75`}>
          <div className="flex items-start justify-between gap-4">
            <CellIndex n="05" />
            <ul className="flex flex-wrap justify-end gap-2 max-md:gap-1.5">
              {stack.layers.map((layer) => (
                <li key={layer} className="rounded-full border border-white/15 bg-white/4 px-3.5 py-1.5 text-[13px] text-white/85 max-md:whitespace-nowrap max-md:px-2.5 max-md:py-1 max-md:text-[12px]">
                  {layer}
                </li>
              ))}
            </ul>
          </div>
          <div>
            {bigWord(stack.word, 'text-[clamp(4.5rem,10vw,11rem)] max-md:text-[23.6cqw]')}
            <h3 className={`${LABEL} mt-5`}>{stack.label}</h3>
          </div>
        </article>
      </div>
    </section>
  );
}
