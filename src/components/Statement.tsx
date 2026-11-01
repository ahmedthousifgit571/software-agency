'use client';

import { useRef } from 'react';
import { animate, stagger, utils } from 'animejs';
import { PenTool, Sparkles } from 'lucide-react';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { statement, studio, type CapabilityMark } from '@/content/site';
import { TECH_LOGOS } from '@/content/tech-logos';
import { Glyph } from '@/components/ui/BlockWordmark';
import RevealText from '@/components/ui/RevealText';

const GENERIC_MARKS = { spark: Sparkles, pen: PenTool };

function MarkTile({ mark, className }: { mark: CapabilityMark; className: string }) {
  const Generic = 'generic' in mark ? GENERIC_MARKS[mark.generic] : null;
  const dark = mark.dark ?? false;

  return (
    <span
      className={`grid aspect-square w-[42%] place-items-center rounded-[24%] shadow-[0_18px_30px_-16px_rgba(0,0,0,0.4)] ring-4 ring-white transition-transform duration-700 ease-expo ${
        dark ? 'bg-[#141417] text-white' : 'bg-[#f1f1f4] text-ink'
      } ${className}`}
    >
      {Generic ? (
        <Generic className="h-[52%] w-[52%]" strokeWidth={1.6} />
      ) : 'logo' in mark ? (
        <svg viewBox="0 0 24 24" className="h-[56%] w-[56%]" fill={TECH_LOGOS[mark.logo].color}>
          <path d={TECH_LOGOS[mark.logo].path} />
        </svg>
      ) : null}
    </span>
  );
}

function CapabilityCard({
  index,
  name,
  desc,
  marks,
  duplicate,
}: {
  index: number;
  name: string;
  desc: string;
  marks: [CapabilityMark, CapabilityMark];
  duplicate: boolean;
}) {
  return (
    <li className="group w-[clamp(220px,22vw,340px)] shrink-0 px-[clamp(6px,0.6vw,10px)]" aria-hidden={duplicate || undefined}>
      <div className="relative flex aspect-square items-center justify-center rounded-[18px] bg-white" aria-hidden="true">
        <span className="absolute left-1/2 top-[8%] -translate-x-1/2 text-[12px] font-semibold tabular-nums text-black/45">
          ({String(index + 1).padStart(2, '0')})
        </span>
        <MarkTile mark={marks[0]} className="z-10 -rotate-6 group-hover:translate-x-[-6%] group-hover:rotate-0 group-active:translate-x-[-6%] group-active:rotate-0" />
        <MarkTile mark={marks[1]} className="ml-[-6%] translate-y-[8%] rotate-6 group-hover:translate-x-[6%] group-hover:translate-y-0 group-hover:rotate-0 group-active:translate-x-[6%] group-active:translate-y-0 group-active:rotate-0" />
      </div>
      <p className="mt-4 text-center text-[clamp(15px,1.25vw,20px)] font-medium tracking-[-0.015em]">{name}</p>
      <p className="mt-1 text-center text-[14px] text-black/50">{desc}</p>
    </li>
  );
}

export default function Statement() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const paragraphs = rootRef.current?.querySelectorAll('[data-fade]');
        const bars = rootRef.current?.querySelectorAll('[data-stack-bar]');
        if (!paragraphs || !bars) return;

        utils.set(paragraphs, { opacity: 0, translateY: 26 });
        utils.set(bars, { scaleX: 0 });

        const trigger = ScrollTrigger.create({
          trigger: rootRef.current?.querySelector('[data-statement-body]'),
          start: 'top 86%',
          once: true,
          onEnter: () => {
            animate(paragraphs, { opacity: 1, translateY: 0, duration: 1100, delay: stagger(110), ease: 'outExpo' });
            animate(bars, { scaleX: 1, duration: 1300, delay: stagger(120, { start: 200 }), ease: 'inOutExpo' });
          },
        });

        return () => {
          trigger.kill();
          utils.set(paragraphs, { opacity: 1, translateY: 0 });
          utils.set(bars, { scaleX: 1 });
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} id="about" className="relative overflow-clip bg-paper pb-(--section-y) pt-(--section-y) text-ink">
      <div className="grid gap-x-[6vw] gap-y-10 px-[clamp(16px,2.8vw,48px)] lg:grid-cols-[minmax(0,1fr)_minmax(300px,26vw)]">
        <div>
          <p className="text-kicker mb-5 text-black/55">{statement.kicker}</p>
          <RevealText as="h2" text={statement.heading} className="text-display-xl max-w-[16ch] lg:max-w-none" />
          <div data-statement-body className="mt-[clamp(28px,3.4vw,56px)] max-w-210 space-y-5 text-[clamp(16px,1.25vw,20px)] font-medium leading-[1.42] tracking-[-0.012em] text-black/60">
            {statement.body.map((paragraph) => (
              <p key={paragraph.slice(0, 16)} data-fade>
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <aside data-fade className="self-start rounded-[18px] border border-black/10 bg-white p-6 lg:mt-9">
          <div className="flex items-center gap-3 border-b border-black/10 pb-5">
            <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-ink text-white">
              <Glyph char="N" className="h-5 w-2.25" />
            </span>
            <div>
              <p className="text-[clamp(17px,1.35vw,22px)] font-medium tracking-[-0.02em]">How we build</p>
              <p className="text-[13px] text-black/50">{studio.name} stack</p>
            </div>
          </div>
          <ul className="mt-5 space-y-5">
            {statement.stack.map((row) => (
              <li key={row.label}>
                <p className="flex items-baseline justify-between gap-4 text-[14px]">
                  <span className="text-black/55">{row.label}</span>
                  <span className="text-right font-medium">{row.value}</span>
                </p>
                <span data-stack-bar className="mt-2.5 grid origin-left grid-cols-5 gap-1">
                  {[0, 1, 2, 3, 4].map((seg) => (
                    <i key={seg} className="block h-0.75 rounded-full bg-(image:--accent)" />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="marquee-field fade-edges mt-[clamp(48px,6vw,96px)] overflow-hidden">
        <ul className="marquee-track">
          {[...statement.capabilities, ...statement.capabilities, ...statement.capabilities, ...statement.capabilities].map((item, i) => (
            <CapabilityCard
              key={`${item.name}-${i}`}
              index={i % statement.capabilities.length}
              name={item.name}
              desc={item.desc}
              marks={item.marks}
              duplicate={i >= statement.capabilities.length}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
