'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { animate, stagger, utils } from 'animejs';
import { ArrowDown } from 'lucide-react';
import { FINE_POINTER, gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { team } from '@/content/site';
import { mountHalftone, type Halftone } from '@/components/team/halftone';
import BlockWordmark from '@/components/ui/BlockWordmark';
import RevealText from '@/components/ui/RevealText';

type Member = (typeof team.members)[number];

const MARQUEE_PAIRS = 3;
const MARQUEE_SPEED = 46; // Pixels a second at rest. Scrolling adds to it.
const SCRAMBLE_CHARS = '█▓▒░/\\+<>';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function Marquee() {
  const filled = 'h-full w-auto shrink-0';
  const outlined = `${filled} fill-none! stroke-current stroke-[1.5] [&_path]:[vector-effect:non-scaling-stroke]`;

  return (
    <div aria-hidden="true" className="mx-[calc(var(--gutter)*-1)] mt-[clamp(40px,6vw,104px)] overflow-hidden text-lilac">
      <div data-team-marquee className="flex h-[clamp(92px,12.5vw,240px)] w-max will-change-transform">
        {Array.from({ length: MARQUEE_PAIRS }, (_, pair) => (
          <div key={pair} className="flex h-full shrink-0 gap-[clamp(18px,2.4vw,44px)] pr-[clamp(18px,2.4vw,44px)]">
            <BlockWordmark text={team.marquee} className={filled} />
            <BlockWordmark text={team.marquee} className={outlined} />
          </div>
        ))}
      </div>
    </div>
  );
}

function scrambleCard(card: HTMLElement | null) {
  card?.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el, i) => {
    gsap.to(el, { duration: 0.55 + i * 0.2, scrambleText: { text: el.dataset.scramble ?? '', chars: SCRAMBLE_CHARS, speed: 0.7 }, overwrite: true });
  });
}

function MemberCard({ member, index }: { member: Member; index: number }) {
  const cardRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const halftoneRef = useRef<Halftone | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    if (!canvas || !frame) return;

    let cancelled = false;
    let onScreen = false;
    let autoOpen: ScrollTrigger | null = null;

    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        loader.disconnect();
        if (cancelled) return;

        const halftone = mountHalftone(canvas, member.image, member.tone, window.matchMedia(MOTION_OK).matches, () => setReady(true));
        if (!halftone) {
          setFailed(true);
          return;
        }
        halftoneRef.current = halftone;
        halftone.setVisible(onScreen);

        // Touch screens have no cursor, so each photo opens on its own as it reaches the middle of the screen.
        if (!window.matchMedia(FINE_POINTER).matches) {
          autoOpen = ScrollTrigger.create({
            trigger: frame,
            start: 'top 55%',
            end: 'bottom 45%',
            onToggle: (self) => {
              halftone.setOpen(self.isActive);
              cardRef.current?.classList.toggle('is-live', self.isActive);
              if (self.isActive && window.matchMedia(MOTION_OK).matches) scrambleCard(cardRef.current);
            },
          });
        }
      },
      { rootMargin: '60% 0px' },
    );
    loader.observe(frame);

    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      halftoneRef.current?.setVisible(onScreen);
    });
    watcher.observe(frame);

    // The dots print themselves in once a good part of the card is on screen.
    const intro = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        intro.disconnect();
        window.setTimeout(() => halftoneRef.current?.play(), index * 170);
      },
      { threshold: 0.28 },
    );
    intro.observe(frame);

    return () => {
      cancelled = true;
      loader.disconnect();
      watcher.disconnect();
      intro.disconnect();
      autoOpen?.kill();
      halftoneRef.current?.destroy();
      halftoneRef.current = null;
    };
  }, [member.image, member.tone, index]);

  const aim = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    halftoneRef.current?.setPointer((e.clientX - box.left) / box.width, 1 - (e.clientY - box.top) / box.height);
  };

  const onEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    aim(e);
    halftoneRef.current?.setOpen(true);
    if (!window.matchMedia(MOTION_OK).matches) return;
    scrambleCard(cardRef.current);
  };

  return (
    <article ref={cardRef} data-team-card className="group border-white/15 md:border-l md:px-[clamp(10px,1.1vw,20px)] md:pb-[clamp(44px,5.4vw,92px)] md:last:border-r">
      <div data-team-drift className="flex h-full flex-col">
        <div
          ref={frameRef}
          role="img"
          aria-label={`${member.name}, ${member.role}`}
          onPointerEnter={onEnter}
          onPointerMove={aim}
          onPointerLeave={() => halftoneRef.current?.setOpen(false)}
          className="relative aspect-[4/5] touch-pan-y overflow-hidden rounded-[clamp(12px,1.1vw,18px)] bg-graphite"
        >
          {failed ? (
            <Image src={member.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover object-top" />
          ) : (
            <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`} />
          )}
        </div>

        <div className="flex items-end justify-between gap-4 pb-[clamp(12px,1.1vw,18px)] pt-[clamp(14px,1.4vw,24px)]">
          <span className="flex items-center gap-2 pb-1 font-mono text-[12px] tabular-nums text-white/50">
            <svg viewBox="0 0 10 9" className="h-2 w-2 fill-lilac transition-transform duration-500 ease-expo group-hover:rotate-180 group-[.is-live]:rotate-180" aria-hidden="true">
              <path d="M5 0 10 9H0Z" />
            </svg>
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="overflow-hidden pt-[0.16em] text-[clamp(3.5rem,19vw,5.5rem)] leading-[0.92] md:text-[clamp(2.75rem,6.8vw,8rem)]">
            <span className="poster inline-block origin-bottom-right" data-scramble={member.name}>
              {member.name}
            </span>
          </h3>
        </div>

        <div className="border-t border-white/15 pt-[clamp(10px,1vw,16px)] font-mono text-[13px] uppercase leading-[1.4]">
          <p className="text-lilac" data-scramble={member.role}>
            {member.role}
          </p>
          <p className="mt-1.5 max-w-[42ch] text-white/55">{member.line}</p>
        </div>
      </div>
    </article>
  );
}

export default function TeamSection() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const intro = root.querySelectorAll('[data-team-intro]');
        const cards = gsap.utils.toArray<HTMLElement>('[data-team-card]');
        const track = root.querySelector<HTMLElement>('[data-team-marquee]');
        if (!track) return;

        utils.set(intro, { opacity: 0, translateY: 18 });
        utils.set(cards, { opacity: 0, translateY: 46 });

        const introTrigger = ScrollTrigger.create({
          trigger: root,
          start: 'top 82%',
          once: true,
          onEnter: () => {
            animate(intro, { opacity: 1, translateY: 0, duration: 1100, delay: stagger(120, { start: 120 }), ease: 'outExpo' });
          },
        });
        const cardTrigger = ScrollTrigger.create({
          trigger: cards[0],
          start: 'top 88%',
          once: true,
          onEnter: () => {
            animate(cards, { opacity: 1, translateY: 0, duration: 1200, delay: stagger(130), ease: 'outExpo' });
          },
        });

        const bob = gsap.to('[data-team-arrow]', { y: 5, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });

        /* --- The marquee runs on its own, and scrolling pushes it faster, flips its direction and leans it --- */
        const skew = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' });
        const setX = gsap.quickSetter(track, 'x', 'px');
        let pairWidth = track.scrollWidth / MARQUEE_PAIRS;
        let x = 0;
        let velocity = 0;
        let direction = -1;
        let running = false;

        const remeasure = () => {
          pairWidth = track.scrollWidth / MARQUEE_PAIRS;
        };
        ScrollTrigger.addEventListener('refresh', remeasure);

        const presence = ScrollTrigger.create({
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            velocity = self.getVelocity();
          },
          onToggle: (self) => {
            running = self.isActive;
          },
        });

        const tick = (_time: number, deltaMs: number) => {
          if (!running) return;
          const dt = Math.min(deltaMs, 100) / 1000;
          if (Math.abs(velocity) > 30) direction = velocity > 0 ? -1 : 1;
          velocity *= Math.exp(-dt * 5);

          x += direction * MARQUEE_SPEED * (1 + clamp(Math.abs(velocity) / 240, 0, 11)) * dt;
          setX(gsap.utils.wrap(-pairWidth, 0, x));
          skew(clamp(velocity / -260, -7, 7));
        };
        gsap.ticker.add(tick);

        /* --- The outer cards drift a little against the middle one as the section passes --- */
        const drift = gsap.utils.toArray<HTMLElement>('[data-team-drift]').map((el, i) =>
          gsap.fromTo(
            el,
            { y: i === 1 ? 64 : 16 },
            { y: i === 1 ? -16 : -8, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
          ),
        );

        return () => {
          introTrigger.kill();
          cardTrigger.kill();
          presence.kill();
          bob.kill();
          drift.forEach((tween) => {
            tween.scrollTrigger?.kill();
            tween.kill();
          });
          gsap.ticker.remove(tick);
          ScrollTrigger.removeEventListener('refresh', remeasure);
          utils.set(intro, { opacity: 1, translateY: 0 });
          utils.set(cards, { opacity: 1, translateY: 0 });
          gsap.set(track, { clearProps: 'transform' });
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} id="team" aria-labelledby="team-heading" className="relative overflow-clip bg-ink px-(--gutter) pb-(--section-y) text-white">
      <div className="relative grid items-start gap-x-8 gap-y-5 border-t border-white/20 pt-[clamp(14px,1.3vw,22px)] md:grid-cols-[1fr_minmax(0,1.15fr)_1fr]">
        <div>
          <p className="text-kicker mb-4 text-white/50">Team</p>
          <RevealText as="h2" id="team-heading" text={team.heading} className="text-display-md max-w-[15ch]" />
        </div>
        <p data-team-intro className="font-mono text-[13px] uppercase leading-[1.4] text-white/70 md:mx-auto md:max-w-[46ch] md:pt-[calc(0.8125rem+1rem)] md:text-center">
          {team.intro}
        </p>
        <span data-team-intro className="justify-self-end max-md:absolute max-md:right-0 max-md:top-[clamp(14px,1.3vw,22px)]" aria-hidden="true">
          <span data-team-arrow className="block">
            <ArrowDown size={26} strokeWidth={1.4} />
          </span>
        </span>
      </div>

      <Marquee />

      <div className="mt-[clamp(28px,4vw,72px)] grid gap-x-0 gap-y-10 md:grid-cols-3">
        {team.members.map((member, i) => (
          <MemberCard key={member.name} member={member} index={i} />
        ))}
      </div>
    </section>
  );
}
