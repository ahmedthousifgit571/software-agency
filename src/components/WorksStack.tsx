'use client';

import { useRef, useState } from 'react';
import Image, { getImageProps } from 'next/image';
import { useLenis } from 'lenis/react';
import { ArrowUpRight } from 'lucide-react';
import { FINE_POINTER, gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { works } from '@/content/site';
import type { WorksStage } from '@/components/works/stage';
import Magnetic from '@/components/ui/Magnetic';
import RevealText from '@/components/ui/RevealText';
import RollText from '@/components/ui/RollText';

type Work = (typeof works)[number];

const LAST = works.length - 1;
const SCROLL_PER_WORK = 0.85; // In viewport heights.
const HOLD = 0.2; // Share of each step the camera rests on a project before moving on.
const END_HOLD = 0.3; // Extra rest on the first and last, which only have one side to hold.
const SHOW_RANGE = 0.3; // How far from rest a project's overlay is still visible.

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smooth = (t: number) => t * t * (3 - 2 * t);
const follow = (rate: number, dt: number) => 1 - Math.exp(-dt * rate);

// Turns steady scrolling into a staircase, so the camera settles on each project long enough to read it.
function stair(x: number) {
  const step = Math.floor(x);
  return step + smooth(clamp((x - step - HOLD) / (1 - 2 * HOLD), 0, 1));
}

// A phone's window is under 430 CSS pixels wide. The optimizer's 2x version of a 414px image is its 828px rendition.
const phoneImage = (work: Work) => getImageProps({ src: work.image, alt: '', width: 414, height: 259 }).props.src;

function wantsLiteStage() {
  const { connection, deviceMemory } = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  return Boolean(connection?.saveData) || (deviceMemory !== undefined && deviceMemory < 3);
}

function WorkCard({ work, index, glFailed }: { work: Work; index: number; glFailed: boolean }) {
  const label = `${work.cta}: ${work.title} (opens in a new tab)`;

  return (
    <li
      data-work
      style={
        {
          '--work-bg': `radial-gradient(120% 90% at 50% 0%, ${work.palette[0]} 0%, ${work.palette[1]} 46%, #0a0a0a 100%)`,
          '--stack': `${index * 6}px`,
          ...(index === 0 ? { '--show': 1 } : {}),
        } as React.CSSProperties
      }
      className={`sticky top-[calc(var(--nav-h)+var(--nav-gap)+8px+var(--stack))] flex flex-col gap-3 overflow-hidden rounded-[clamp(18px,1.6vw,28px)] bg-(image:--work-bg) p-[clamp(10px,1.1vw,18px)] text-white shadow-[0_-18px_50px_-24px_rgba(0,0,0,0.45)] motion-reduce:[@media(max-height:760px)]:static motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-0 motion-safe:block motion-safe:overflow-visible motion-safe:rounded-none motion-safe:bg-none motion-safe:p-0 motion-safe:shadow-none ${
        index === 0 ? '' : 'motion-safe:invisible'
      }`}
    >
      {/* Without WebGL the project's colours still wash across the stage as it scrolls. */}
      {glFailed ? <span aria-hidden="true" className="absolute inset-0 hidden bg-(image:--work-bg) opacity-(--show,0) motion-safe:block" /> : null}

      <div className="work-fall flex justify-center motion-safe:absolute motion-safe:inset-x-3 motion-safe:top-[calc(var(--nav-h)+var(--nav-gap)+34px)] motion-safe:z-10 motion-safe:short:right-[calc(42vw+24px)] lg:motion-safe:inset-x-0 lg:motion-safe:top-[calc(var(--nav-h)+var(--nav-gap)+clamp(6px,1.2svh,14px))]">
        <div data-work-chip className="pointer-events-auto flex min-w-0 items-center gap-[clamp(10px,1vw,16px)] rounded-[clamp(12px,1vw,16px)] border border-white/20 bg-white/15 p-2 backdrop-blur-xl motion-safe:max-lg:bg-black/55 motion-safe:max-lg:backdrop-blur-none">
          <span className="grid h-[clamp(34px,2.8vw,44px)] w-[clamp(34px,2.8vw,44px)] shrink-0 place-items-center rounded-[10px] bg-black/35 text-[15px] font-semibold max-[359px]:hidden" aria-hidden="true">
            {work.title.charAt(0)}
          </span>
          <h3 className="truncate text-[clamp(14px,1.25vw,20px)] font-semibold tracking-[-0.02em] max-[359px]:pl-1.5">{work.title}</h3>
          <span className="h-5 w-px shrink-0 bg-white/35" aria-hidden="true" />
          <Magnetic strength={0.3} className="shrink-0">
            <a
              href={work.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="roll-host flex items-center gap-1.5 whitespace-nowrap rounded-[10px] bg-white px-3 py-2 text-[clamp(13px,1vw,15px)] font-medium text-ink touch:py-2.5"
            >
              <RollText text={work.cta} className="max-sm:hidden" />
              <RollText text={work.ctaShort} className="sm:hidden" />
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </Magnetic>
        </div>
      </div>

      {/* Reduced motion sees the capture here, and so does the stage when WebGL fails or the phone is too slow for it. */}
      <a
        href={work.href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        className={`relative block aspect-[1.6] overflow-hidden rounded-[clamp(10px,1vw,16px)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] ${
          glFailed
            ? 'work-rise motion-safe:pointer-events-auto motion-safe:absolute motion-safe:inset-x-3 motion-safe:top-[calc(var(--nav-h)+var(--nav-gap)+96px)] motion-safe:short:right-[calc(42vw+24px)] motion-safe:short:top-[calc(var(--nav-h)+var(--nav-gap)+66px)] lg:motion-safe:inset-x-auto lg:motion-safe:left-1/2 lg:motion-safe:top-[calc(var(--nav-h)+var(--nav-gap)+44px)] lg:motion-safe:w-[min(56vw,calc((100svh-340px)*1.6))] lg:motion-safe:-translate-x-1/2'
            : 'motion-safe:hidden'
        }`}
      >
        <Image src={work.image} alt={`The ${work.title} ${work.domain === 'Google Play' ? 'app' : 'live site'}`} fill sizes="(min-width: 1024px) 60vw, 94vw" className="object-cover object-top" />
      </a>

      <div className="work-rise pointer-events-none absolute right-[calc(var(--gutter)+6px)] top-1/2 hidden w-[clamp(120px,12vw,190px)] -translate-y-1/2 space-y-5 text-right [text-shadow:0_1px_10px_rgba(0,0,0,0.85)] lg:motion-safe:block">
        <div>
          <p className="text-kicker text-white/60">Year</p>
          <p className="mt-1.5 text-[clamp(14px,1.15vw,19px)] font-medium tracking-[-0.02em]">{work.year}</p>
        </div>
        <div>
          <p className="text-kicker text-white/60">Niche</p>
          <p className="mt-1.5 text-[clamp(14px,1.15vw,19px)] font-medium leading-tight tracking-[-0.02em]">{work.niche}</p>
        </div>
      </div>

      <div
        data-work-info
        className="work-rise flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[clamp(12px,1.1vw,18px)] border border-white/15 bg-black/72 p-[clamp(14px,1.3vw,22px)] backdrop-blur-2xl motion-safe:pointer-events-auto motion-safe:absolute motion-safe:inset-x-3 motion-safe:bottom-3.5 motion-safe:max-lg:bg-black/80 motion-safe:max-lg:backdrop-blur-none motion-safe:short:left-auto motion-safe:short:w-[42vw] motion-safe:short:p-3 lg:motion-safe:inset-x-auto lg:motion-safe:bottom-[clamp(36px,6.2svh,68px)] lg:motion-safe:left-1/2 lg:motion-safe:w-[min(64vw,1120px)] lg:motion-safe:-translate-x-1/2"
      >
        <div className="min-w-0 flex-1 basis-70 max-[359px]:basis-60">
          <ul className="mb-2.5 flex flex-wrap gap-1.5 lg:[@media(max-height:620px)]:hidden [@media(max-height:580px)]:hidden">
            {work.pills.map((pill) => (
              <li key={pill} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[12px] font-medium">
                {pill}
              </li>
            ))}
          </ul>
          <p className="max-w-[62ch] text-[clamp(14px,1.02vw,17px)] leading-[1.35] tracking-[-0.01em] text-white/90">{work.impact}</p>
          <p className="mt-2 text-[12px] text-white/60 lg:motion-safe:hidden">
            {work.year} · {work.niche}
          </p>
        </div>
        <div className="flex shrink-0 items-end gap-3 max-lg:w-full lg:block lg:text-right [@media(max-height:720px)]:lg:flex [@media(max-height:720px)]:lg:items-center">
          <p className="pt-[0.16em] text-[clamp(2.5rem,3.6vw,4.25rem)] [@media(max-height:720px)]:lg:text-[2.25rem]">
            <span className="poster inline-block lg:origin-bottom-right">{work.metric}</span>
          </p>
          <p className="text-[13px] text-white/70 lg:mt-1.5 lg:max-w-[22ch] [@media(max-height:720px)]:lg:mt-0 [@media(max-height:720px)]:lg:max-w-[16ch] [@media(max-height:720px)]:lg:text-left">{work.metricLabel}</p>
        </div>
      </div>
    </li>
  );
}

export default function WorksStack() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const scrollForRef = useRef<(index: number) => number | null>(() => null);

  const [active, setActive] = useState(0);
  const [glReady, setGlReady] = useState(false);
  const [glFailed, setGlFailed] = useState(false);
  const lenis = useLenis();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add({ motion: MOTION_OK, wide: '(min-width: 1024px)' }, (context) => {
        const { motion, wide } = context.conditions as { motion: boolean; wide: boolean };
        if (!motion) return;

        const track = trackRef.current;
        const stage = stageRef.current;
        const canvas = canvasRef.current;
        const rail = railRef.current;
        const marker = markerRef.current;
        const cursor = cursorRef.current;
        if (!track || !stage || !canvas || !rail || !marker || !cursor) return;

        const panels = gsap.utils.toArray<HTMLElement>('[data-work]');
        const rows = gsap.utils.toArray<HTMLElement>('[data-rail-row]');
        const fills = gsap.utils.toArray<HTMLElement>('[data-story-fill]');
        // Starts unknown, so the first frame writes every panel's state.
        const shown = panels.map(() => -1);
        const filled = fills.map(() => -1);

        let gl: WorksStage | null = null;
        let cancelled = false;
        let visible = false;
        let target = 0;
        let position = 0;
        let nearest = 0;
        let enter = 0;
        let hovering = false;
        let rowStep = 0;
        let pressed = false;
        let drift = 0;

        /* --- Scroll: with a stretch at each end so the first and last projects get their full rest --- */
        const length = LAST + END_HOLD * 2;
        const onScroll = (self: ScrollTrigger) => {
          target = clamp(self.progress * length - END_HOLD, 0, LAST);
        };
        // Desktop pins the stage. Touch scrolling runs off the main thread, where a pin set from script
        // shakes, so below lg the stage is CSS sticky inside a tall track and the scroll is only read.
        const pin = wide
          ? ScrollTrigger.create({
              trigger: stage,
              start: 'top top',
              end: () => `+=${LAST * window.innerHeight * SCROLL_PER_WORK + window.innerHeight * END_HOLD}`,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: onScroll,
            })
          : ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true, onUpdate: onScroll });
        scrollForRef.current = (index) => pin.start + ((index + END_HOLD) / length) * (pin.end - pin.start);

        // The corners square off as the stage settles under the nav, where they would show the page behind.
        const approach = ScrollTrigger.create({
          trigger: wide ? stage : track,
          start: 'top bottom',
          end: 'top top',
          onUpdate: (self) => {
            enter = self.progress;
            const corner = (1 - smooth(clamp(enter * 1.15, 0, 1))) * 32;
            stage.style.borderTopLeftRadius = stage.style.borderTopRightRadius = `${corner}px`;
          },
        });

        // On small screens the stage is the whole view, so the page's floating chrome steps aside.
        const live = wide ? null : ScrollTrigger.create({ trigger: track, start: 'top 30%', end: 'bottom 70%', toggleClass: { targets: document.documentElement, className: 'works-live' } });

        /* --- The free space the WebGL window can fill, between the overlays --- */
        const measure = () => {
          if (!gl) return;
          // Layout offsets, because the rects of a panel mid-fade include its animated transform.
          const chip = stage.querySelector<HTMLElement>('[data-work-chip]');
          const chipTop = (chip?.parentElement?.offsetTop ?? 90) + (chip?.offsetTop ?? 0);
          const chipHeight = chip?.offsetHeight ?? 60;
          const infos = gsap.utils.toArray<HTMLElement>('[data-work-info]');
          // The window tucks under the top of the tallest info panel, so its size never jumps between projects.
          // Small screens need all of it in view, so there it stops just above the panel.
          const infoReach = Math.max(...infos.map((info) => stage.clientHeight - info.offsetTop - (wide ? info.offsetHeight * 0.3 : -10)));
          const side = wide ? rail.offsetLeft + rail.offsetWidth + 24 : 12;
          // A phone on its side has its panel beside the window rather than below it.
          const beside = !wide && infos[0].offsetWidth < stage.clientWidth * 0.6;
          rowStep = rows.length > 1 ? rows[1].offsetTop - rows[0].offsetTop : 0;
          marker.style.height = `${rows[0]?.offsetHeight ?? 0}px`;

          gl.setInsets({
            top: chipTop + chipHeight * 0.6,
            bottom: beside ? 12 : infoReach,
            left: side,
            right: beside ? infos[0].offsetWidth + 24 : side,
            poster: wide ? chipTop + chipHeight * 0.6 + 6 : chipTop - 30,
          });
        };
        ScrollTrigger.addEventListener('refresh', measure);

        // The phone's GPU couldn't keep up even at its lowest resolution, so the captures take over from the 3D.
        const dropToImages = () => {
          gl?.destroy();
          gl = null;
          setGlReady(false);
          setGlFailed(true);
        };

        /* --- WebGL loads as the stage approaches and only runs while it's on screen --- */
        const loader = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return;
            loader.disconnect();

            if (!wide && wantsLiteStage()) {
              setGlFailed(true);
              return;
            }

            import('@/components/works/stage')
              .then(({ mountWorksStage }) => {
                if (cancelled) return;
                gl = mountWorksStage(canvas, works, () => setGlReady(true), wide ? undefined : { compact: true, imageFor: phoneImage, onStruggling: dropToImages });
                if (!gl) setGlFailed(true);
                // Phones can reclaim the GPU context when the tab is in the background.
                if (!wide) canvas.addEventListener('webglcontextlost', dropToImages);
                measure();
              })
              .catch(() => setGlFailed(true));
          },
          { rootMargin: '90% 0px' },
        );
        loader.observe(stage);

        const watcher = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
        });
        watcher.observe(stage);

        const fine = window.matchMedia(FINE_POINTER).matches;

        /* --- Every frame: ease toward the scroll position, then paint the overlays and the scene from it --- */
        const tick = (_time: number, deltaMs: number) => {
          if (!visible) return;
          const dt = Math.min(deltaMs, 100) / 1000;

          const goal = stair(target);
          const previous = position;
          position += (goal - position) * follow(6.5, dt);
          if (Math.abs(goal - position) < 0.0005) position = goal;
          const velocity = (position - previous) / Math.max(dt, 0.001);

          panels.forEach((panel, i) => {
            const distance = Math.abs(position - i);
            const show = distance >= SHOW_RANGE ? 0 : smooth(1 - distance / SHOW_RANGE);
            if (show === shown[i]) return;
            shown[i] = show;
            panel.style.setProperty('--show', show.toFixed(3));
            panel.style.visibility = show < 0.01 ? 'hidden' : 'visible';
          });
          marker.style.transform = `translateY(${position * rowStep}px)`;

          fills.forEach((fill, i) => {
            const fullness = clamp(position - i + 1, 0, 1);
            if (fullness === filled[i]) return;
            filled[i] = fullness;
            fill.style.transform = `scaleX(${fullness})`;
          });

          const closest = Math.round(position);
          if (closest !== nearest) {
            nearest = closest;
            setActive(closest);
          }

          if (!gl) return;
          // Nothing moves a cursor on a touch screen, so the camera drifts by itself and the scene stays alive at rest.
          if (!fine && !pressed) {
            drift += dt;
            gl.setPointer(Math.sin(drift * 0.5) * (wide ? 0.7 : 0.16), Math.cos(drift * 0.37) * 0.5, false);
          }
          const over = gl.render({ position, velocity, enter, dt });
          if (!fine || over === hovering) return;
          hovering = over;
          canvas.style.cursor = over ? 'pointer' : '';
          gsap.to(cursor, { scale: over ? 1 : 0.6, autoAlpha: over ? 1 : 0, duration: over ? 0.45 : 0.25, ease: over ? 'nexus' : 'power2.in', overwrite: 'auto' });
        };
        gsap.ticker.add(tick);

        /* --- Pointer: leans the scene, ripples the window, and a click opens the live project --- */
        gsap.set(cursor, { scale: 0.6, autoAlpha: 0 });
        const cursorX = gsap.quickTo(cursor, 'x', { duration: 0.4, ease: 'power3' });
        const cursorY = gsap.quickTo(cursor, 'y', { duration: 0.4, ease: 'power3' });

        const toStage = (e: PointerEvent | MouseEvent) => {
          const box = stage.getBoundingClientRect();
          return { px: e.clientX - box.left, py: e.clientY - box.top, nx: ((e.clientX - box.left) / box.width) * 2 - 1, ny: ((e.clientY - box.top) / box.height) * 2 - 1 };
        };
        const onMove = (e: PointerEvent) => {
          if (!fine) return;
          const { px, py, nx, ny } = toStage(e);
          gl?.setPointer(nx, ny, e.target === canvas);
          cursorX(px + 18);
          cursorY(py + 18);
        };
        const onLeave = () => gl?.setPointer(0, 0, false);
        const onClick = (e: MouseEvent) => {
          const { nx, ny } = toStage(e);
          if (gl?.pick(nx, ny)) window.open(works[nearest].href, '_blank', 'noopener,noreferrer');
        };
        // A finger ripples the window where it lands.
        const onPress = (e: PointerEvent) => {
          if (fine || e.target !== canvas) return;
          pressed = true;
          const { nx, ny } = toStage(e);
          gl?.setPointer(nx, ny, true);
        };
        const onRelease = () => {
          pressed = false;
        };
        stage.addEventListener('pointermove', onMove);
        stage.addEventListener('pointerleave', onLeave);
        stage.addEventListener('pointerdown', onPress);
        window.addEventListener('pointerup', onRelease);
        window.addEventListener('pointercancel', onRelease);
        canvas.addEventListener('click', onClick);

        return () => {
          cancelled = true;
          pin.kill();
          approach.kill();
          live?.kill();
          document.documentElement.classList.remove('works-live');
          loader.disconnect();
          watcher.disconnect();
          gsap.ticker.remove(tick);
          ScrollTrigger.removeEventListener('refresh', measure);
          stage.removeEventListener('pointermove', onMove);
          stage.removeEventListener('pointerleave', onLeave);
          stage.removeEventListener('pointerdown', onPress);
          window.removeEventListener('pointerup', onRelease);
          window.removeEventListener('pointercancel', onRelease);
          canvas.removeEventListener('click', onClick);
          canvas.removeEventListener('webglcontextlost', dropToImages);
          gl?.destroy();
          gl = null;
          scrollForRef.current = () => null;
          setGlReady(false);
          setGlFailed(false);
          stage.style.removeProperty('border-top-left-radius');
          stage.style.removeProperty('border-top-right-radius');
          panels.forEach((panel) => {
            panel.style.removeProperty('visibility');
            panel.style.removeProperty('--show');
          });
          fills.forEach((fill) => fill.style.removeProperty('transform'));
          gsap.set(cursor, { clearProps: 'all' });
        };
      });
    },
    { scope: rootRef },
  );

  const jumpTo = (index: number) => {
    const y = scrollForRef.current(index);
    if (y === null) return;
    if (lenis) lenis.scrollTo(y, { duration: 1 + Math.abs(index - active) * 0.32, force: true });
    else window.scrollTo(0, y);
  };

  return (
    <section ref={rootRef} id="works" aria-labelledby="works-heading" className="relative overflow-clip bg-paper text-ink">
      <div className="pb-[clamp(36px,4vw,72px)] pt-(--section-y) text-center">
        <p className="text-kicker mb-5 text-black/55">Works</p>
        <RevealText as="h2" id="works-heading" text="Selected works" className="text-display-lg" />
      </div>

      {/* The dark start lies below the stage's rounded top corners, and covers what a collapsed phone toolbar leaves under it. */}
      <div
        ref={trackRef}
        style={{ '--track': `${(LAST * SCROLL_PER_WORK + END_HOLD) * 100}svh` } as React.CSSProperties}
        className="motion-safe:max-lg:h-[calc(100svh+var(--track))] motion-safe:max-lg:bg-[linear-gradient(to_bottom,transparent_40px,var(--color-ink)_40px)]"
      >
        <div ref={stageRef} data-stage className="relative motion-safe:h-svh motion-safe:overflow-hidden motion-safe:rounded-t-[32px] motion-safe:bg-ink motion-safe:text-white motion-safe:max-lg:sticky motion-safe:max-lg:top-0">
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`absolute inset-0 hidden h-full w-full transition-opacity duration-1000 motion-safe:block ${glReady ? 'opacity-100' : 'opacity-0'}`}
          />

          <nav ref={railRef} aria-label="Choose a project" className="absolute left-[calc(var(--gutter)+6px)] top-1/2 z-10 hidden -translate-y-1/2 [text-shadow:0_1px_10px_rgba(0,0,0,0.85)] lg:motion-safe:block">
            <ol className="relative">
              <span ref={markerRef} aria-hidden="true" className="absolute left-0 top-0 w-0.5 rounded-full bg-white" />
              {works.map((work, i) => (
                <li key={work.title}>
                  <button
                    type="button"
                    data-rail-row
                    aria-current={active === i ? 'true' : undefined}
                    onClick={() => jumpTo(i)}
                    className={`flex w-full items-center gap-2.5 py-[clamp(4px,0.9svh,8px)] pl-3.5 text-left text-[clamp(12px,0.92vw,15px)] tracking-[-0.01em] transition-colors duration-300 ${
                      active === i ? 'font-medium text-white' : 'text-white/60 hover:text-white/90'
                    }`}
                  >
                    <span className="font-mono text-[11px] tabular-nums opacity-70">{String(i + 1).padStart(2, '0')}</span>
                    {work.title}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          {/* Small screens swap the rail for a story bar: it shows how far along you are, and each segment jumps to its project. */}
          <nav aria-label="Choose a project" className="absolute inset-x-3 top-[calc(var(--nav-h)+var(--nav-gap)+1px)] z-10 hidden motion-safe:flex lg:motion-safe:hidden">
            {works.map((work, i) => (
              <button
                key={work.title}
                type="button"
                aria-label={`${i + 1}. ${work.title}`}
                aria-current={active === i ? 'true' : undefined}
                onClick={() => jumpTo(i)}
                className="flex h-8 flex-1 items-center px-0.5"
              >
                <span className="block h-0.75 w-full overflow-hidden rounded-full bg-white/25">
                  <span data-story-fill className="block h-full origin-left scale-x-0 rounded-full bg-white" />
                </span>
              </button>
            ))}
          </nav>

          <ol className="mx-auto flex w-[calc(100%-32px)] flex-col gap-4 pb-(--section-y) lg:motion-reduce:w-[min(70vw,1240px)] motion-safe:pointer-events-none motion-safe:absolute motion-safe:inset-0 motion-safe:block motion-safe:w-full motion-safe:pb-0">
            {works.map((work, i) => (
              <WorkCard key={work.title} work={work} index={i} glFailed={glFailed} />
            ))}
          </ol>

          <div
            ref={cursorRef}
            aria-hidden="true"
            className="pointer-events-none invisible absolute left-0 top-0 z-20 hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-3.5 py-2 text-[13px] font-semibold text-ink shadow-2xl lg:motion-safe:flex"
          >
            {works[active].domain}
            <ArrowUpRight size={15} />
          </div>
        </div>
      </div>
    </section>
  );
}
