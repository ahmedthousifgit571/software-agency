'use client';

import { useRef } from 'react';
import { animate, stagger, utils } from 'animejs';
import { Eye, Gauge, GitBranch, Rocket, Users, Workflow } from 'lucide-react';
import { gsap, liveWhileCentred, MOTION_OK, ScrollTrigger, TOUCH_MOTION, useGSAP } from '@/lib/gsap';
import { principles } from '@/content/site';
import RevealText from '@/components/ui/RevealText';

const ICONS = [Workflow, Users, Gauge, GitBranch, Rocket, Eye];

function rightLineVisibility(i: number) {
  const sm = i % 2 === 0 ? 'sm:block' : 'sm:hidden';
  const lg = i % 3 === 2 ? 'lg:hidden' : 'lg:block';
  return `hidden ${sm} ${lg}`;
}

export default function PrinciplesGrid() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const grid = rootRef.current?.querySelector('[data-grid]');
        if (!grid) return;

        const across = grid.querySelectorAll('[data-line="x"]');
        const down = grid.querySelectorAll('[data-line="y"]');
        const content = grid.querySelectorAll('[data-cell-content]');

        utils.set(across, { scaleX: 0 });
        utils.set(down, { scaleY: 0 });
        utils.set(content, { opacity: 0, translateY: 28 });

        const trigger = ScrollTrigger.create({
          trigger: grid,
          start: 'top 74%',
          once: true,
          onEnter: () => {
            animate(across, { scaleX: 1, duration: 1500, delay: stagger(90), ease: 'inOutExpo' });
            animate(down, { scaleY: 1, duration: 1500, delay: stagger(120, { start: 260 }), ease: 'inOutExpo' });
            animate(content, { opacity: 1, translateY: 0, duration: 1100, delay: stagger(90, { start: 520 }), ease: 'outExpo' });
          },
        });

        return () => {
          trigger.kill();
          utils.set(across, { scaleX: 1 });
          utils.set(down, { scaleY: 1 });
          utils.set(content, { opacity: 1, translateY: 0 });
        };
      });

      mm.add(TOUCH_MOTION, () => {
        const live = liveWhileCentred(gsap.utils.toArray<HTMLElement>('[data-principle]'));
        return () => live.forEach((trigger) => trigger.kill());
      });
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} id="process" aria-labelledby="process-heading" className="relative bg-ink py-(--section-y) text-white">
      <div className="px-(--gutter)">
        <div className="mb-[clamp(36px,4.6vw,80px)] grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="text-kicker mb-5 text-white/50">Process</p>
            <RevealText as="h2" id="process-heading" text="These rules guide every project" className="text-display-xl max-w-[14ch]" />
          </div>
          <p className="max-w-85 text-[15px] leading-relaxed text-white/55">
            Six working agreements that stay the same whether we are shipping a landing page or an agent platform.
          </p>
        </div>

        <div data-grid className="relative grid sm:grid-cols-2 lg:grid-cols-3">
          {principles.map((principle, i) => {
            const Icon = ICONS[i];
            return (
              <article key={principle.title} data-principle className="group relative flex flex-col justify-between p-[clamp(20px,2.4vw,44px)] sm:min-h-[clamp(260px,23vw,400px)]">
                <span data-line="x" className="absolute inset-x-0 top-0 h-px origin-left bg-white/20" />
                <span data-line="y" className={`absolute inset-y-0 right-0 w-px origin-top bg-white/20 ${rightLineVisibility(i)}`} />
                <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_20%_0%,rgba(99,102,241,0.18),transparent_70%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-[.is-live]:opacity-100" />

                <div data-cell-content className="relative flex h-full flex-col justify-between gap-10 max-sm:gap-5">
                  <div className="flex items-start justify-between">
                    <span className="text-[clamp(14px,1.05vw,17px)] tabular-nums text-white/45">{String(i + 1).padStart(2, '0')}</span>
                    <span className="grid h-12 w-12 place-items-center rounded-full border border-white/15 transition-all duration-500 group-hover:rotate-[8deg] group-hover:border-transparent group-hover:bg-(image:--accent) group-[.is-live]:rotate-[8deg] group-[.is-live]:border-transparent group-[.is-live]:bg-(image:--accent)">
                      <Icon size={20} strokeWidth={1.6} />
                    </span>
                  </div>
                  <div>
                    <h3 className="text-display-md">{principle.title}</h3>
                    <p className="mt-3 max-w-[38ch] text-[clamp(14px,1.1vw,17px)] leading-normal text-white/60">{principle.body}</p>
                  </div>
                </div>
              </article>
            );
          })}
          <span data-line="x" className="absolute inset-x-0 bottom-0 h-px origin-left bg-white/20" />
        </div>
      </div>
    </section>
  );
}
