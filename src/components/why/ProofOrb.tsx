'use client';

import { useEffect, useRef, useState } from 'react';
import { Hand, MousePointer2 } from 'lucide-react';
import type { Orb } from '@/components/orb/scene';
import { MOTION_OK } from '@/lib/gsap';

const KEY_SPIN: Record<string, [number, number]> = {
  ArrowLeft: [0, -1.4],
  ArrowRight: [0, 1.4],
  ArrowUp: [-1.4, 0],
  ArrowDown: [1.4, 0],
};

// The bento's 3D centrepiece. three.js is only fetched as the card approaches.
export default function ProofOrb() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbRef = useRef<Orb | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [touched, setTouched] = useState(false);
  const [ripples, setRipples] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let visible = false;

    const motion = window.matchMedia(MOTION_OK);
    const onMotionChange = () => orbRef.current?.setMotion(motion.matches);
    motion.addEventListener('change', onMotionChange);

    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        loader.disconnect();

        import('@/components/orb/scene')
          .then(({ mountOrb }) => {
            if (cancelled) return;
            const orb = mountOrb(canvas, motion.matches);
            if (!orb) {
              setFailed(true);
              return;
            }
            orbRef.current = orb;
            orb.setActive(visible);
            setRipples(motion.matches);
            setReady(true);
          })
          .catch(() => setFailed(true));
      },
      { rootMargin: '60% 0px' },
    );
    loader.observe(canvas);

    // Only runs while on screen, which also saves its opening spin for when someone can see it.
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      orbRef.current?.setActive(visible);
    });
    watcher.observe(canvas);

    return () => {
      cancelled = true;
      loader.disconnect();
      watcher.disconnect();
      motion.removeEventListener('change', onMotionChange);
      orbRef.current?.destroy();
      orbRef.current = null;
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const push = KEY_SPIN[e.key];
    if (push) orbRef.current?.spin(push[0], push[1]);
    else if (e.key === 'Enter' || e.key === ' ') orbRef.current?.pulse();
    else return;
    e.preventDefault();
    setTouched(true);
  };

  return (
    <>
      {failed ? <div className="orb-fallback absolute inset-0" aria-hidden="true" /> : null}
      <canvas
        ref={canvasRef}
        role="button"
        tabIndex={0}
        aria-label="A red metal orb made of spiralling ribbons. Drag or use the arrow keys to spin it."
        onKeyDown={onKeyDown}
        onPointerDown={() => setTouched(true)}
        className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y rounded-[inherit] transition-opacity duration-1000 active:cursor-grabbing ${
          ready ? 'opacity-100' : 'opacity-0'
        } ${failed ? 'hidden' : ''}`}
      />
      <p
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[clamp(14px,1.5vw,24px)] right-[clamp(14px,1.5vw,24px)] flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-[13px] text-white/75 backdrop-blur-md transition-opacity duration-700 ${
          ready && !touched ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <MousePointer2 size={14} className="touch:hidden" />
        <Hand size={14} className="hidden touch:block" />
        {ripples ? 'Drag to spin, tap to ripple' : 'Drag to spin'}
      </p>
    </>
  );
}
