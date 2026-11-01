'use client';

import { useRef } from 'react';
import { animate, stagger, utils } from 'animejs';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';

type RevealTag = 'h1' | 'h2' | 'h3' | 'p' | 'div';

// Word-by-word mask reveal driven by anime.js once the element scrolls into view.
export default function RevealText({
  as: Tag = 'h2',
  id,
  text,
  className = '',
  delay = 0,
  start = 'top 88%',
}: {
  as?: RevealTag;
  id?: string;
  text: string;
  className?: string;
  delay?: number;
  start?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const words = el.querySelectorAll<HTMLElement>('[data-word]');

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        utils.set(words, { translateY: '115%' });

        const trigger = ScrollTrigger.create({
          trigger: el,
          start,
          once: true,
          onEnter: () => {
            animate(words, {
              translateY: '0%',
              duration: 1200,
              delay: stagger(42, { start: delay }),
              ease: 'outExpo',
            });
          },
        });

        return () => {
          trigger.kill();
          utils.set(words, { translateY: '0%' });
        };
      });
    },
    { scope: ref, dependencies: [text] },
  );

  const Element = Tag as React.ElementType;

  return (
    <Element ref={ref} id={id} className={className}>
      {text.split(' ').map((word, i, all) => (
        <span key={`${word}-${i}`}>
          <span className="inline-block overflow-hidden pb-[0.16em] mb-[-0.16em] align-baseline">
            <span data-word className="inline-block">
              {word}
            </span>
          </span>
          {i < all.length - 1 ? ' ' : null}
        </span>
      ))}
    </Element>
  );
}
