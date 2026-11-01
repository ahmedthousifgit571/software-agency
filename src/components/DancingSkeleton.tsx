'use client';

import { useEffect, useRef, useState } from 'react';
import type { Dancer } from '@/components/dancer/scene';
import { MOTION_OK } from '@/lib/gsap';

// The contact section's mascot. three.js is only fetched as the section approaches, and the dancer
// stops rendering once it is well off screen. Anything marked data-dancer-hype makes it dance harder.
export default function DancingSkeleton() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dancerRef = useRef<Dancer | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest('section');
    if (!canvas || !section) return;

    let cancelled = false;
    let requested = false;
    let inRange = false;

    const motion = window.matchMedia(MOTION_OK);
    const onMotionChange = () => dancerRef.current?.setMotion(motion.matches);
    motion.addEventListener('change', onMotionChange);

    const observer = new IntersectionObserver(
      ([entry]) => {
        inRange = entry.isIntersecting;
        dancerRef.current?.setActive(inRange);
        if (!inRange || requested) return;

        requested = true;
        import('@/components/dancer/scene')
          .then(({ mountDancer }) => {
            if (cancelled) return;
            const dancer = mountDancer(canvas, motion.matches);
            if (!dancer) return;
            dancerRef.current = dancer;
            dancer.setActive(inRange);
            setReady(true);
          })
          .catch(() => {
            // The form matters more than the mascot, so a failed chunk just leaves the space empty.
          });
      },
      { rootMargin: '50% 0px' },
    );
    observer.observe(canvas);

    const onHover = (e: Event) => {
      dancerRef.current?.setHype(e.target instanceof Element && !!e.target.closest('[data-dancer-hype]'));
    };
    const onCalm = () => dancerRef.current?.setHype(false);
    section.addEventListener('pointerover', onHover);
    section.addEventListener('focusin', onHover);
    section.addEventListener('pointerleave', onCalm);
    section.addEventListener('focusout', onCalm);

    return () => {
      cancelled = true;
      observer.disconnect();
      motion.removeEventListener('change', onMotionChange);
      section.removeEventListener('pointerover', onHover);
      section.removeEventListener('focusin', onHover);
      section.removeEventListener('pointerleave', onCalm);
      section.removeEventListener('focusout', onCalm);
      dancerRef.current?.destroy();
      dancerRef.current = null;
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mt-6 h-[clamp(380px,110vw,560px)] lg:absolute lg:right-[calc(clamp(16px,3vw,56px)*-1)] lg:top-[calc(var(--section-y)*-1)] lg:mt-0 lg:h-[calc(28vw+33px)] lg:w-[32vw] xl:h-[calc(28vw+190px)] xl:max-h-[calc(100svh-96px)]"
    >
      <canvas
        ref={canvasRef}
        className={`stage-fade absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      <p className="absolute right-[67%] top-[17%] whitespace-nowrap rounded-2xl rounded-br-sm bg-white px-4 py-2.5 text-[14px] font-medium text-ink max-lg:right-[56%] max-lg:top-[6%] max-lg:px-3.5 max-lg:py-2 max-lg:text-[13px] max-sm:left-0 max-sm:right-auto max-sm:top-[3%]">
        Go on, I&apos;m listening
      </p>
    </div>
  );
}
