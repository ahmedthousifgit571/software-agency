'use client';

import { useRef } from 'react';
import { gsap, MOTION_OK, STACKED, TOUCH_MOTION, useGSAP } from '@/lib/gsap';
import { pillars } from '@/content/site';
import { BotGlyph, CoreGlyph } from '@/components/InteractiveGlyph';
import Showreel from '@/components/Showreel';
import { Glyph, GLYPHS, type GlyphChar } from '@/components/ui/BlockWordmark';

type Slot = { char: GlyphChar } | { mascot: 'core' | 'bot' };

const MASCOT_WIDTH = { core: 124, bot: 116 };
const LETTER_GAP = 22;

const WORDS: Slot[][] = [
  [{ char: 'N' }, { char: 'E' }, { char: 'X' }, { mascot: 'core' }, { char: 'S' }],
  [{ char: 'S' }, { char: 'T' }, { char: 'U' }, { char: 'D' }, { char: 'I' }, { mascot: 'bot' }],
];

const slotWidth = (slot: Slot) => ('char' in slot ? GLYPHS[slot.char].w : MASCOT_WIDTH[slot.mascot]);
const wordWidth = (word: Slot[]) => word.reduce((sum, slot) => sum + slotWidth(slot), 0) + LETTER_GAP * (word.length - 1);

// Each letter leaves on its own schedule during the scroll, like the skyline breaking apart.
const SCATTER = [0.2, 0.74, 0.1, 0.84, 0.46, 0.9, 0.3, 0.36, 0.7, 1, 0.94, 0.54];

const scrambleTo = (el: Element, text: string) =>
  gsap.to(el, {
    duration: 0.75,
    scrambleText: { text, chars: 'upperAndLowerCase', speed: 0.7, revealDelay: 0.12 },
    ease: 'none',
    overwrite: true,
  });

function HeroSlot({ slot }: { slot: Slot }) {
  return (
    <div data-hero-slot className={`relative h-full min-w-0 ${'mascot' in slot ? 'z-10' : ''}`} style={{ flex: `${slotWidth(slot)} 1 0` }}>
      <div data-hero-clip className="h-full" style={{ clipPath: 'inset(-45% -45% -2% -45%)' }}>
        <div data-hero-char className="hero-char relative h-full">
          {'char' in slot ? (
            <Glyph char={slot.char} className="block h-full w-full text-[#f5f5f5]" />
          ) : slot.mascot === 'core' ? (
            <CoreGlyph />
          ) : (
            <BotGlyph />
          )}
        </div>
      </div>
    </div>
  );
}

function Pillar({ label }: { label: string }) {
  const textRef = useRef<HTMLSpanElement>(null);

  const scramble = () => {
    if (!textRef.current || !window.matchMedia(MOTION_OK).matches) return;
    scrambleTo(textRef.current, label);
  };

  return (
    <div
      data-pillar
      data-label={label}
      onPointerEnter={scramble}
      className="group relative py-[clamp(10px,1.45vw,26px)] text-center text-[clamp(12px,1.12vw,20px)] font-semibold tracking-[-0.02em] text-white/90 max-[359px]:text-[11px]"
    >
      <span
        ref={textRef}
        data-pillar-text
        className="inline-block whitespace-nowrap transition-[text-shadow,color] duration-500 group-hover:text-white group-hover:[text-shadow:0_0_22px_rgba(168,85,247,0.95),0_0_6px_rgba(255,255,255,0.5)] group-[.is-live]:text-white group-[.is-live]:[text-shadow:0_0_22px_rgba(168,85,247,0.95),0_0_6px_rgba(255,255,255,0.5)]"
      >
        {label}
      </span>
      <span className="absolute inset-x-0 bottom-0 h-px bg-white/10" />
      <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-(image:--accent) transition-transform duration-700 ease-expo group-hover:scale-x-100 group-[.is-live]:scale-x-100" />
    </div>
  );
}

export default function Hero() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const chars = gsap.utils.toArray<HTMLElement>('[data-hero-char]');
        const clips = gsap.utils.toArray<HTMLElement>('[data-hero-clip]');
        const titles = gsap.utils.toArray<HTMLElement>('[data-reel-title]');
        const slots = gsap.utils.toArray<HTMLElement>('[data-hero-slot]');
        const reel = wrapRef.current?.querySelector<HTMLElement>('[data-reel]');
        const pillarRow = wrapRef.current?.querySelector<HTMLElement>('[data-pillars]');
        if (!reel || !pillarRow) return;

        gsap.set('[data-ground-glow]', { opacity: 0 });

        gsap
          .timeline({ delay: 0.1 })
          .fromTo(chars, { y: 0, yPercent: 120 }, { y: 0, yPercent: 0, duration: 1.4, ease: 'nexus', stagger: 0.058 }, 0)
          .fromTo('[data-pillar]', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'nexus', stagger: 0.06 }, 0.7)
          .from(reel, { yPercent: 12, duration: 1.5, ease: 'nexus' }, 0.45)
          .set(clips, { clipPath: 'none' }, 1.8)
          .to('[data-ground-glow]', { opacity: 1, duration: 0.8, ease: 'power2.out' }, 1.2);

        // Scroll: letters peel away, the pillars ride up with the reel, and the reel fills the screen.
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        slots.forEach((slot, i) => {
          const seed = SCATTER[i % SCATTER.length];
          timeline.to(
            slot,
            {
              y: () => -(slot.offsetTop + slot.offsetHeight + 60),
              duration: 0.54 - seed * 0.14,
            },
            seed * 0.07,
          );
        });

        timeline
          .to([pillarRow, reel], { y: () => -reel.offsetTop, duration: 0.82, ease: 'sine.inOut' }, 0)
          .fromTo(
            reel,
            { clipPath: 'inset(0px var(--gutter) 0px var(--gutter) round 32px 32px 0px 0px)' },
            { clipPath: 'inset(0px 0vw 0px 0vw round 0px 0px 0px 0px)', duration: 0.82, ease: 'sine.inOut' },
            0,
          )
          .fromTo(
            titles,
            { y: 0 },
            {
              // At full screen the title ends just above the middle, clear of the nav and the mockups.
              y: (_index: number, title: HTMLElement) => {
                const nav = document.querySelector<HTMLElement>('nav');
                const navBottom = nav ? nav.offsetTop + nav.offsetHeight + 12 : 0;
                const top = Math.max(navBottom, window.innerHeight * 0.46 - title.offsetHeight);
                return Math.max(0, top - title.offsetTop);
              },
              duration: 0.82,
              ease: 'sine.inOut',
            },
            0,
          )
          .to({}, { duration: 0.18 });
      });

      // No hover on a touch screen, so the pillars take turns: each one scrambles in and lights its rule.
      mm.add(TOUCH_MOTION, () => {
        const items = gsap.utils.toArray<HTMLElement>('[data-pillar]');
        let current = -1;
        let turn: gsap.core.Tween;

        const next = () => {
          items[current]?.classList.remove('is-live');
          current = (current + 1) % items.length;
          const item = items[current];
          const text = item.querySelector('[data-pillar-text]');
          item.classList.add('is-live');
          if (text) scrambleTo(text, item.dataset.label ?? '');
          turn = gsap.delayedCall(2.2, next);
        };
        turn = gsap.delayedCall(2.6, next);

        return () => {
          turn.kill();
          items.forEach((item) => item.classList.remove('is-live'));
        };
      });

      // On an upright phone the reel's readouts wait for the title to move down out of their way.
      mm.add(`${STACKED} and ${MOTION_OK}`, () => {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: wrapRef.current, start: 'top top', end: 'bottom bottom', scrub: true },
          })
          .fromTo('[data-reel-hud]', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.58)
          .to({}, { duration: 0.22 });
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('[data-hero-clip]', { clipPath: 'none' });
        gsap.set('[data-hero-char]', { yPercent: 0, y: 0 });
      });
    },
    { scope: wrapRef },
  );

  return (
    <div ref={wrapRef} id="top" data-hero-wrap className="relative bg-ink motion-safe:h-[calc(100svh+120vh)]">
      <header className="flex flex-col overflow-clip bg-ink text-white motion-safe:sticky motion-safe:top-0 motion-safe:h-svh">
        <div className="shrink-0 px-(--gutter) pt-[calc(var(--nav-h)+var(--nav-gap)*2+1.9vw)]">
          <h1 className="sr-only">Nexus Studio</h1>

          <div
            aria-hidden="true"
            className="flex flex-col gap-y-[3vw] [--glyph-h:40vw] not-stacked:flex-row not-stacked:gap-x-[3.6vw] not-stacked:[--glyph-h:min(20.2vw,44svh)]"
          >
            {WORDS.map((word, w) => (
              <div
                key={w}
                className="flex gap-x-[1.55vw] stacked:flex-none! stacked:gap-x-[2.6vw]"
                style={{ flex: `${wordWidth(word)} 1 0`, height: 'var(--glyph-h)' }}
              >
                {word.map((slot, s) => (
                  <HeroSlot key={s} slot={slot} />
                ))}
              </div>
            ))}
          </div>

          <div
            data-pillars
            className="mt-[clamp(10px,1.6vw,30px)] grid grid-cols-3 gap-x-[1.1vw] pb-[clamp(10px,1.1vw,18px)] not-stacked:grid-cols-6"
          >
            {pillars.map((pillar) => (
              <Pillar key={pillar} label={pillar} />
            ))}
          </div>
        </div>

        <Showreel />
      </header>
    </div>
  );
}
