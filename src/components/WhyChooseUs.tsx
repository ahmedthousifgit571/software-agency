'use client';

import { useRef } from 'react';
import { animate, stagger, utils } from 'animejs';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { trustMetrics, whyUs } from '@/content/site';
import CollabChat from '@/components/why/CollabChat';
import ProcessTimeline from '@/components/why/ProcessTimeline';
import ProofOrb from '@/components/why/ProofOrb';
import SyncCalendar from '@/components/why/SyncCalendar';
import Magnetic from '@/components/ui/Magnetic';
import RevealText from '@/components/ui/RevealText';
import RollText from '@/components/ui/RollText';

const { shipped } = trustMetrics;

export default function WhyChooseUs() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const intro = rootRef.current?.querySelectorAll('[data-why-intro]');
        const cards = gsap.utils.toArray<HTMLElement>('[data-why-card]');
        if (!intro) return;

        utils.set(intro, { opacity: 0, translateY: 22 });
        utils.set(cards, { opacity: 0, translateY: 40 });

        const introTrigger = ScrollTrigger.create({
          trigger: rootRef.current?.querySelector('[data-why-intro]'),
          start: 'top 88%',
          once: true,
          onEnter: () => {
            animate(intro, { opacity: 1, translateY: 0, duration: 1100, delay: stagger(110, { start: 160 }), ease: 'outExpo' });
          },
        });

        const cardTriggers = ScrollTrigger.batch(cards, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) => {
            animate(batch, { opacity: 1, translateY: 0, duration: 1200, delay: stagger(110), ease: 'outExpo' });
          },
        });

        return () => {
          introTrigger.kill();
          cardTriggers.forEach((trigger) => trigger.kill());
          utils.set(intro, { opacity: 1, translateY: 0 });
          utils.set(cards, { opacity: 1, translateY: 0 });
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} id="why" aria-labelledby="why-heading" className="relative bg-ink px-(--gutter) pb-[calc(var(--section-y)*0.2)] pt-(--section-y) text-white">
      <div className="mx-auto mb-[clamp(40px,4.6vw,88px)] flex max-w-[min(1120px,92%)] flex-col items-center text-center">
        <p className="text-kicker mb-5 text-white/50">{whyUs.kicker}</p>
        <RevealText as="h2" id="why-heading" text={whyUs.heading} className="text-display-lg text-balance" />
        <p data-why-intro className="mt-[clamp(16px,1.6vw,28px)] max-w-[62ch] text-[clamp(15px,1.1vw,18px)] font-medium leading-snug tracking-[-0.01em] text-white/55">
          {whyUs.body}
        </p>
        <div data-why-intro className="mt-[clamp(20px,2vw,36px)]">
          <Magnetic strength={0.4}>
            <a
              href="#contact"
              className="ring-iridescent roll-host block rounded-full bg-[#111111] px-[clamp(22px,1.9vw,34px)] py-[clamp(13px,1.05vw,18px)] text-[clamp(14px,1.05vw,17px)] font-medium text-white"
            >
              <RollText text="Book a Call" />
            </a>
          </Magnetic>
        </div>
      </div>

      <div className="grid gap-[clamp(10px,1vw,18px)] lg:grid-cols-2">
        <SyncCalendar />

        <div className="grid gap-[clamp(10px,1vw,18px)] lg:grid-rows-[1.08fr_1fr]">
          <CollabChat />

          <article data-why-card className="relative isolate min-h-[clamp(420px,48vw,460px)] select-none overflow-hidden rounded-[18px] bg-black lg:min-h-75">
            <ProofOrb />
            <h3 className="pointer-events-none absolute left-[clamp(18px,3vw,56px)] top-[clamp(18px,2.8vw,52px)] z-10 max-w-[8.2em] text-[clamp(20px,1.65vw,30px)] font-medium leading-[1.16] tracking-[-0.032em]">
              {shipped.value}
              {shipped.suffix} {shipped.label.toLowerCase()}
            </h3>
          </article>
        </div>

        <ProcessTimeline className="lg:col-span-2" />
      </div>
    </section>
  );
}
