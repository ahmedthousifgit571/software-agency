'use client';

import { useCallback, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { ArrowUpRight } from 'lucide-react';
import { FINE_POINTER, gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { emit, OPEN_SERVICE } from '@/lib/events';
import { reelChapters, reelTagline, studio, type MockKey } from '@/content/site';
import { Mock, MOCK_SIZE, PhoneMock } from '@/components/mockups';
import ReelCanvas, { type ReelScene } from '@/components/ReelCanvas';
import ScaledFrame from '@/components/ui/ScaledFrame';

const CHAPTER_SECONDS = 4.4;

// Upright phones have no room beside the title, so these wait until it has moved down (see Hero).
const STACKED_HUD = 'stacked:invisible stacked:motion-reduce:hidden';

type Placement = { key: MockKey; rx: number; ry: number; rz: number; className: string; soft?: boolean };

// The title owns the top half of the reel. The soft mock bleeds off the left edge and the sharp one
// is capped at 43svh tall (67svh wide at 1000x640) so it can never reach up under the white type.
// On an upright phone the title ends just above the middle, so both mocks share the space under it.
const SOFT = 'left-[-3vw] top-[20svh] w-[23vw] stacked:left-[-18vw] stacked:top-[49svh] stacked:w-[60vw]';
const SHARP =
  'right-[11vw] bottom-[5svh] w-[min(38vw,67svh)] stacked:right-[-6vw] stacked:bottom-[calc(10svh+52px)] stacked:w-[84vw]';

const PLACEMENTS: Placement[][] = [
  [
    { key: 'site', rx: 8, ry: 18, rz: -6, className: SOFT, soft: true },
    { key: 'dashboard', rx: 10, ry: -20, rz: 5, className: SHARP },
  ],
  [
    { key: 'phone', rx: 6, ry: 22, rz: -9, className: 'left-[3vw] top-[18svh] w-[11vw] stacked:left-[-5vw] stacked:top-[55svh] stacked:w-[38vw]', soft: true },
    {
      key: 'phone',
      rx: 8,
      ry: -22,
      rz: 8,
      className:
        'right-[15vw] bottom-[-12svh] w-[min(15vw,28svh)] stacked:left-[34vw] stacked:right-auto stacked:bottom-[-22svh] stacked:w-[52vw]',
    },
  ],
  [
    { key: 'agent', rx: 8, ry: 20, rz: -5, className: SOFT, soft: true },
    { key: 'flow', rx: 10, ry: -18, rz: 4, className: SHARP },
  ],
  [
    { key: 'audit', rx: 8, ry: 18, rz: -6, className: SOFT, soft: true },
    { key: 'flow', rx: 12, ry: -22, rz: 6, className: SHARP },
  ],
  [
    { key: 'site', rx: 8, ry: 20, rz: -7, className: SOFT, soft: true },
    { key: 'brand', rx: 10, ry: -18, rz: 5, className: SHARP },
  ],
];

function formatTime(seconds: number) {
  const whole = Math.floor(seconds);
  const frames = Math.floor((seconds - whole) * 24);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `00:${pad(Math.floor(whole / 60))}:${pad(whole % 60)}:${pad(frames)}`;
}

function ReelMock({ mock, chapter, slot }: { mock: Placement; chapter: number; slot: number }) {
  const size = MOCK_SIZE[mock.key];
  const variant = slot === 0 ? 'cards' : 'wallet';

  return (
    <div
      data-mock
      data-rx={mock.rx}
      data-ry={mock.ry}
      data-rz={mock.rz}
      className={`absolute ${mock.className} ${mock.soft ? 'blur-[1.5px]' : ''}`}
      style={{ visibility: chapter === 0 ? undefined : 'hidden' }}
    >
      <ScaledFrame
        width={size.w}
        height={size.h}
        className={`shadow-[0_40px_90px_-20px_rgba(0,0,0,0.75)] ${mock.key === 'phone' ? 'rounded-[12%/6%]' : 'rounded-[1.6vw]'}`}
      >
        {mock.key === 'phone' ? <PhoneMock variant={variant} /> : <Mock name={mock.key} />}
      </ScaledFrame>
    </div>
  );
}

export default function Showreel() {
  const frameRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const followerLabelRef = useRef<HTMLSpanElement>(null);
  const chipLabelRef = useRef<HTMLSpanElement>(null);
  const timecodeRef = useRef<HTMLSpanElement>(null);
  const chapterRef = useRef(0);
  const sceneRef = useRef<ReelScene>({ a: 0, b: 1, mix: 0 });
  const runningRef = useRef(true);

  const [supported, setSupported] = useState(true);

  const lenis = useLenis();
  const onUnsupported = useCallback(() => setSupported(false), []);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const scene = sceneRef.current;
      const chapters = gsap.utils.toArray<HTMLElement>('[data-chapter]');
      const master = gsap.timeline({ repeat: -1 });

      chapters.forEach((chapter, i) => {
        const at = i * CHAPTER_SECONDS;
        const chars = chapter.querySelectorAll('[data-char]');
        const kicker = chapter.querySelector('[data-kicker]');
        const mocks = gsap.utils.toArray<HTMLElement>(chapter.querySelectorAll('[data-mock]'));

        master.set(chapter, { autoAlpha: 1 }, at);
        master.set(scene, { a: i, b: (i + 1) % chapters.length, mix: 0 }, at);

        master.fromTo(kicker, { yPercent: 120 }, { yPercent: 0, duration: 0.7, ease: 'nexus' }, at);
        master.fromTo(chars, { yPercent: 118 }, { yPercent: 0, duration: 1, ease: 'nexus', stagger: 0.024 }, at + 0.02);

        mocks.forEach((mock, j) => {
          const rx = Number(mock.dataset.rx);
          const ry = Number(mock.dataset.ry);
          const rz = Number(mock.dataset.rz);
          // Soft mocks travel upward and sharp ones downward, so neither crosses the title.
          const away = j === 0 ? -1 : 1;
          master.fromTo(
            mock,
            { autoAlpha: 0, y: away * 150, rotationX: rx + 22, rotationY: ry - away * 16, rotationZ: rz - away * 5, scale: 0.84, transformPerspective: 1400 },
            { autoAlpha: 1, y: 0, rotationX: rx, rotationY: ry, rotationZ: rz, scale: 1, duration: 1.35, ease: 'nexus', transformPerspective: 1400 },
            at + j * 0.08,
          );
          master.to(mock, { y: away * 22, rotationZ: rz + away * 1.6, duration: CHAPTER_SECONDS - 1.9, ease: 'none' }, at + 1.42);
          master.to(mock, { autoAlpha: 0, y: away * 120, scale: 1.05, duration: 0.48, ease: 'power2.in' }, at + CHAPTER_SECONDS - 0.48);
        });

        master.to(kicker, { yPercent: -120, duration: 0.4, ease: 'power3.in' }, at + CHAPTER_SECONDS - 0.46);
        master.to(chars, { yPercent: -118, duration: 0.5, ease: 'power3.in', stagger: 0.008 }, at + CHAPTER_SECONDS - 0.56);
        master.to(scene, { mix: 1, duration: 0.7, ease: 'power2.inOut' }, at + CHAPTER_SECONDS - 0.7);
        master.fromTo(`[data-seg="${i}"]`, { scaleX: 0 }, { scaleX: 1, duration: CHAPTER_SECONDS, ease: 'none' }, at);
        master.set(chapter, { autoAlpha: 0 }, at + CHAPTER_SECONDS);
      });

      const onTick = () => {
        if (timecodeRef.current) timecodeRef.current.textContent = formatTime(master.time());

        const current = Math.min(Math.floor(master.time() / CHAPTER_SECONDS), chapters.length - 1);
        if (current === chapterRef.current) return;

        chapterRef.current = current;
        const { cta } = reelChapters[current];
        if (chipLabelRef.current) chipLabelRef.current.textContent = cta;
        if (followerLabelRef.current) {
          followerLabelRef.current.textContent = cta;
          gsap.fromTo(followerLabelRef.current, { autoAlpha: 0, y: 7 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'nexus', overwrite: true });
        }
      };
      gsap.ticker.add(onTick);

      // The reel is GPU-heavy, so it stops while the hero is off screen. The sticky wrapper is the
      // trigger because the reel itself stays on screen for as long as the wrapper does.
      const visibility = ScrollTrigger.create({
        trigger: '[data-hero-wrap]',
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          runningRef.current = self.isActive;
          master.paused(!self.isActive);
        },
      });

      return () => {
        gsap.ticker.remove(onTick);
        visibility.kill();
        master.kill();
      };
    });

    mm.add('(prefers-reduced-motion: reduce)', () => {
      runningRef.current = false;
    });

    mm.add(`${FINE_POINTER} and ${MOTION_OK}`, () => {
      const frame = frameRef.current;
      const follower = followerRef.current;
      if (!frame || !follower) return;

      const xTo = gsap.quickTo(follower, 'x', { duration: 0.55, ease: 'power3' });
      const yTo = gsap.quickTo(follower, 'y', { duration: 0.55, ease: 'power3' });
      gsap.set(follower, { scale: 0, autoAlpha: 0, xPercent: -50, yPercent: -50 });

      const onMove = (e: PointerEvent) => {
        const host = (follower.offsetParent ?? document.body).getBoundingClientRect();
        xTo(e.clientX - host.left);
        yTo(e.clientY - host.top);
      };
      const onEnter = (e: PointerEvent) => {
        const host = (follower.offsetParent ?? document.body).getBoundingClientRect();
        gsap.set(follower, { x: e.clientX - host.left, y: e.clientY - host.top });
        gsap.to(follower, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'nexus', overwrite: 'auto' });
      };
      const onLeave = () => {
        gsap.to(follower, { scale: 0, autoAlpha: 0, duration: 0.35, ease: 'power2.in', overwrite: 'auto' });
      };

      frame.addEventListener('pointerenter', onEnter);
      frame.addEventListener('pointermove', onMove);
      frame.addEventListener('pointerleave', onLeave);

      return () => {
        frame.removeEventListener('pointerenter', onEnter);
        frame.removeEventListener('pointermove', onMove);
        frame.removeEventListener('pointerleave', onLeave);
      };
    });
  });

  // Whichever chapter is on screen opens its matching row in the services accordion.
  const openChapterService = () => {
    emit(OPEN_SERVICE, reelChapters[chapterRef.current].service);
    if (lenis) lenis.scrollTo('#services', { offset: -96, duration: 1.6 });
    else document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Touch screens use the visible chip instead, so a tap meant for scrolling never navigates away.
  const onReelClick = () => {
    if (window.matchMedia(FINE_POINTER).matches) openChapterService();
  };

  return (
    <>
      <div
        data-reel
        ref={frameRef}
        onClick={onReelClick}
        role="group"
        aria-label={`Showreel: ${reelChapters.map((chapter) => chapter.title).join(', ')}`}
        className={`relative h-svh w-full shrink-0 overflow-hidden bg-obsidian text-white [@media(hover:hover)_and_(pointer:fine)]:cursor-pointer motion-safe:[@media(hover:hover)_and_(pointer:fine)]:cursor-none ${
          supported ? '' : 'reel-fallback'
        }`}
        style={{ clipPath: 'inset(0px var(--gutter) 0px var(--gutter) round 32px 32px 0px 0px)' }}
      >
        {supported ? <ReelCanvas sceneRef={sceneRef} runningRef={runningRef} onUnsupported={onUnsupported} /> : null}

        {reelChapters.map((chapter, i) => (
          <div
            key={chapter.title}
            data-chapter
            className="absolute inset-0 overflow-hidden"
            style={i === 0 ? undefined : { visibility: 'hidden' }}
          >
            {PLACEMENTS[i].map((mock, j) => (
              <ReelMock key={`${mock.key}-${j}`} mock={mock} chapter={i} slot={j} />
            ))}
            <div data-reel-title className="absolute inset-x-0 top-[clamp(52px,6.5svh,110px)] flex flex-col items-center px-(--gutter) text-center max-lg:not-stacked:top-[calc(var(--nav-h)+var(--nav-gap)+34px)]">
              {/* A soft pool of shadow travels with the type, so it stays readable over any scene. */}
              <span className="pointer-events-none absolute left-1/2 top-1/2 h-[175%] w-[112%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(0,0,0,0.62),rgba(0,0,0,0.34)_58%,transparent)]" />
              <span className="relative mb-[2.2vw] inline-block overflow-hidden">
                <span data-kicker className="block text-[clamp(13px,1.35vw,24px)] font-semibold uppercase tracking-[0.34em]">
                  We build
                </span>
              </span>
              {/* The longest title is 6.18em wide, so this size keeps all five on one line inside the gutters. */}
              <div className="relative overflow-hidden pt-[1.6vw] stacked:pt-[0.16em] stacked:text-[calc((100vw-var(--gutter)*2-8px)/6.2)]">
                <span className="poster inline-block text-white not-stacked:text-[clamp(3.25rem,min(11.5vw,24svh),15rem)]">
                  {chapter.title.split('').map((char, c) => (
                    <span key={c} data-char className="inline-block whitespace-pre">
                      {char}
                    </span>
                  ))}
                </span>
              </div>
            </div>
          </div>
        ))}

        {/* Keeps the readouts legible over the bright scenes. */}
        <div data-reel-hud className={`pointer-events-none absolute inset-x-0 top-0 hidden h-[calc(var(--nav-h)+var(--nav-gap)+150px)] bg-[linear-gradient(to_bottom,rgba(0,0,0,0.72)_55%,transparent)] stacked:block ${STACKED_HUD}`} />

        <div
          data-reel-hud
          className={`pointer-events-none absolute inset-x-[calc(var(--gutter)+18px)] top-[calc(var(--nav-h)+var(--nav-gap)+16px)] flex items-start justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-white/85 [text-shadow:0_1px_10px_rgba(0,0,0,0.85)] stacked:inset-x-(--gutter) ${STACKED_HUD}`}
        >
          <span>Nexus reel / {studio.year}</span>
          <span ref={timecodeRef} className="tabular-nums">
            00:00:00:00
          </span>
        </div>

        <div
          data-reel-hud
          className={`pointer-events-none absolute bottom-[clamp(84px,10svh,120px)] left-[calc(var(--gutter)+18px)] text-[13px] leading-tight text-white/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.85)] stacked:bottom-auto stacked:left-(--gutter) stacked:top-[calc(var(--nav-h)+var(--nav-gap)+46px)] ${STACKED_HUD}`}
        >
          <span className="block text-white/70">since</span>
          <span className="ml-5 block">{studio.since}</span>
        </div>
        <div
          data-reel-hud
          className={`pointer-events-none absolute bottom-[clamp(84px,10svh,120px)] right-[calc(var(--gutter)+18px)] text-right text-[12px] uppercase leading-[1.2] tracking-[0.04em] text-white/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.85)] stacked:bottom-auto stacked:right-(--gutter) stacked:top-[calc(var(--nav-h)+var(--nav-gap)+46px)] ${STACKED_HUD}`}
        >
          {reelTagline.map((word) => (
            <span key={word} className="block">
              {word}
            </span>
          ))}
        </div>

        <div className="pointer-events-none absolute bottom-[clamp(24px,4svh,44px)] left-[calc(var(--gutter)+18px)] flex w-[min(34vw,420px)] gap-1.5 stacked:inset-x-[calc(var(--gutter)+18px)] stacked:bottom-[calc(clamp(64px,8vh,104px)-6px)] stacked:w-auto">
          {reelChapters.map((chapter, i) => (
            <span key={chapter.title} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/20">
              <span data-seg={i} className="block h-full origin-left scale-x-0 bg-white" />
            </span>
          ))}
        </div>

        <a
          href="#services"
          aria-label="Explore our services"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openChapterService();
          }}
          className="absolute bottom-[calc(clamp(64px,8vh,104px)+8px)] left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-ink shadow-xl focus-visible:opacity-100! touch:min-h-11 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:pointer-events-none motion-safe:[@media(hover:hover)_and_(pointer:fine)]:opacity-0"
        >
          <span ref={chipLabelRef}>{reelChapters[0].cta}</span>
          <ArrowUpRight size={15} />
        </a>
      </div>

      <div
        ref={followerRef}
        data-reel-cursor
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 z-30 hidden h-33 w-33 place-items-center rounded-full bg-white/92 text-center text-[13px] font-semibold leading-[1.15] text-ink shadow-2xl backdrop-blur-sm motion-safe:[@media(hover:hover)_and_(pointer:fine)]:grid"
      >
        <span className="flex flex-col items-center gap-1.5 px-4">
          <ArrowUpRight size={18} />
          <span ref={followerLabelRef}>{reelChapters[0].cta}</span>
        </span>
      </div>
    </>
  );
}
