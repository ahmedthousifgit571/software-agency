'use client';

import { useRef } from 'react';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

// Hangs from the top of the card and sways. Get close and it scuttles back up its thread, then lowers itself again.
const LEGS = ['M14 13Q8 5 2 9', 'M13.5 16Q6 12 1 16', 'M14 19Q7 19 2 25', 'M15 22Q10 25 7 31'];

export default function Spider({ className = '' }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.to('[data-spider-sway]', { rotation: 3.2, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, startAt: { rotation: -3.2 } });
        gsap.to('[data-spider-bob]', { y: 7, duration: 3.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to('[data-spider-leg]', { rotation: 7, svgOrigin: '20 17', duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.09, from: 'random' } });

        const climb = gsap
          .timeline({ paused: true })
          .to('[data-spider-climb]', { y: -130, duration: 0.55, ease: 'power3.out' })
          .to('[data-spider-climb]', { y: 0, duration: 2, ease: 'power2.inOut' }, '+=1.1');

        const scare = () => {
          if (!climb.isActive()) climb.restart();
        };
        root.addEventListener('pointerenter', scare);
        root.addEventListener('pointerdown', scare);

        return () => {
          root.removeEventListener('pointerenter', scare);
          root.removeEventListener('pointerdown', scare);
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} aria-hidden="true" className={`absolute top-0 z-20 ${className}`}>
      <div data-spider-climb>
        <div data-spider-sway className="flex origin-top flex-col items-center">
          <div data-spider-bob className="flex flex-col items-center">
            <span className="h-6 w-px bg-black/55 lg:h-[clamp(72px,9vw,120px)]" />
            <svg viewBox="0 0 40 34" className="-mt-1 h-auto w-[clamp(30px,2.6vw,42px)] overflow-visible">
              <g fill="none" stroke="#0a0a0c" strokeWidth="1.7" strokeLinecap="round">
                {LEGS.map((d) => (
                  <path key={d} data-spider-leg d={d} />
                ))}
                {/* The mirror sits on a parent, because GSAP reads a flip on the leg itself as a rotation and overwrites it. */}
                <g transform="matrix(-1 0 0 1 40 0)">
                  {LEGS.map((d) => (
                    <path key={d} data-spider-leg d={d} />
                  ))}
                </g>
              </g>
              <circle cx="20" cy="8.5" r="4" fill="#0a0a0c" />
              <ellipse cx="20" cy="18" rx="7" ry="8.5" fill="#0a0a0c" />
              <ellipse cx="17.8" cy="15" rx="1.7" ry="2.7" fill="#fff" opacity="0.16" />
              <path d="M18 20.5L20 18.5L22 20.5L20 23.5Z" fill="#c4121d" />
              <circle cx="18.5" cy="7.5" r="0.8" fill="#fff" />
              <circle cx="21.5" cy="7.5" r="0.8" fill="#fff" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
