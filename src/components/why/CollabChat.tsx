'use client';

import { useRef } from 'react';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { studio, whyUs } from '@/content/site';

const { label, client, messages } = whyUs.chat;
const DOTS_WIDTH = 62;

// Longer messages take longer to type.
const typingTime = (text: string) => Math.min(1.4, 0.55 + text.length * 0.012);

// A conversation that plays on a loop while the card is on screen: each bubble arrives as a typing
// indicator and opens up into its message.
export default function CollabChat({ className = '' }: { className?: string }) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const rows = gsap.utils.toArray<HTMLElement>('[data-chat-row]');
        const bubbles = gsap.utils.toArray<HTMLElement>('[data-chat-bubble]');
        const texts = gsap.utils.toArray<HTMLElement>('[data-chat-text]');
        const dots = gsap.utils.toArray<HTMLElement>('[data-chat-dots]');
        const avatar = root.querySelector('[data-chat-avatar]');
        const parts = [...rows, ...bubbles, ...texts, ...dots, avatar];

        let timeline: gsap.core.Timeline | null = null;
        let inView = false;

        // Every size is measured from the laid-out messages, so the card rebuilds this whenever its width changes.
        const build = () => {
          timeline?.kill();
          gsap.set(parts, { clearProps: 'all' });
          gsap.set(root, { clearProps: 'minHeight' });

          // Holds the room for the whole conversation, so the card never grows and shifts the page mid-chat.
          gsap.set(root, { minHeight: root.offsetHeight });

          // Rounded up, because a width that's a fraction too narrow wraps the text it was measured from.
          const sizes = bubbles.map((bubble, i) => {
            const box = bubble.getBoundingClientRect();
            return {
              row: Math.ceil(rows[i].getBoundingClientRect().height),
              width: Math.ceil(box.width),
              height: Math.ceil(box.height),
              text: Math.ceil(texts[i].getBoundingClientRect().width),
            };
          });
          const dotsHeight = sizes[0].height;

          texts.forEach((text, i) => gsap.set(text, { width: sizes[i].text }));
          gsap.set(rows.slice(1), { height: 0 });
          gsap.set(bubbles.slice(1), { width: DOTS_WIDTH, height: dotsHeight, autoAlpha: 0 });
          gsap.set(texts.slice(1), { autoAlpha: 0 });
          gsap.set(dots.slice(1), { autoAlpha: 1 });
          gsap.set(avatar, { autoAlpha: 0, scale: 0 });

          const next = gsap.timeline({ repeat: -1, paused: !inView });
          let at = 0.5;

          bubbles.slice(1).forEach((bubble, offset) => {
            const i = offset + 1;
            next
              .to(rows[i], { height: dotsHeight + sizes[i].row - sizes[i].height, duration: 0.42, ease: 'power3.out' }, at)
              .fromTo(bubble, { scale: 0.72, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.46, ease: 'back.out(2)' }, at);
            if (messages[i].from === 'studio' && messages[i - 1].from === 'client') {
              next.to(avatar, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(2.4)' }, at);
            }

            at += 0.42 + typingTime(messages[i].text);
            next
              .to(rows[i], { height: sizes[i].row, duration: 0.55, ease: 'power3.inOut' }, at)
              .to(bubble, { width: sizes[i].width, height: sizes[i].height, duration: 0.55, ease: 'power3.inOut' }, at)
              .to(dots[i], { autoAlpha: 0, duration: 0.14 }, at)
              .to(texts[i], { autoAlpha: 1, duration: 0.38 }, at + 0.16);
            at += 0.55 + 0.45;
          });

          at += 2.8;
          next
            .to(bubbles.slice(1), { autoAlpha: 0, scale: 0.92, duration: 0.28, ease: 'power2.in' }, at)
            .to(avatar, { autoAlpha: 0, scale: 0, duration: 0.28, ease: 'power2.in' }, at)
            .to(rows.slice(1), { height: 0, duration: 0.5, ease: 'power3.inOut' }, at + 0.26)
            .to({}, { duration: 0.3 });

          timeline = next;
        };
        build();

        // Web fonts change how wide every message is.
        let fontsPending = true;
        document.fonts?.ready.then(() => {
          if (fontsPending) build();
        });

        const trigger = ScrollTrigger.create({
          trigger: root,
          start: 'top 82%',
          end: 'bottom 12%',
          onToggle: (self) => {
            inView = self.isActive;
            if (inView) timeline?.play();
            else timeline?.pause();
          },
        });

        let width = root.clientWidth;
        const observer = new ResizeObserver(() => {
          if (root.clientWidth === width) return;
          width = root.clientWidth;
          build();
        });
        observer.observe(root);

        return () => {
          fontsPending = false;
          trigger.kill();
          observer.disconnect();
          timeline?.kill();
          gsap.set(parts, { clearProps: 'all' });
          gsap.set(root, { clearProps: 'minHeight' });
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <article
      ref={rootRef}
      data-why-card
      // No scroll anchoring in here: Chrome would latch onto a bubble and drag the page along as the chat pushes it up.
      className={`flex min-h-[clamp(390px,27vw,520px)] flex-col justify-between overflow-hidden rounded-[18px] bg-carbon px-[clamp(18px,3vw,56px)] pb-[clamp(24px,3vw,56px)] pt-[clamp(24px,2.3vw,44px)] [overflow-anchor:none] ${className}`}
    >
      <h3 className="text-center text-[clamp(13px,0.9vw,15px)] uppercase tracking-[0.05em] text-white/50">{label}</h3>

      <ol className="flex flex-col justify-end [contain:layout]">
        {messages.map((message, i) => {
          const fromStudio = message.from === 'studio';
          const startsReplies = fromStudio && messages[i - 1].from === 'client';

          return (
            <li key={message.text} data-chat-row className={`flex items-end ${fromStudio ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex items-start gap-[clamp(8px,0.8vw,14px)] ${i ? 'pt-[clamp(8px,0.7vw,12px)]' : ''} ${i && startsReplies ? 'mt-[clamp(8px,0.9vw,14px)]' : ''}`}>
                <div
                  data-chat-bubble
                  className={`relative overflow-hidden rounded-[22px] bg-bubble text-[clamp(14px,0.95vw,16px)] font-medium leading-[1.4] tracking-[-0.01em] text-white ${
                    fromStudio ? 'origin-top-right' : 'origin-bottom-left'
                  }`}
                >
                  <span data-chat-dots className="typing-dots invisible absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 gap-1.25 text-white" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <p data-chat-text className="w-fit max-w-[clamp(176px,14.5vw,264px)] px-4 py-3 text-pretty max-lg:max-w-[min(66vw,300px)]">
                    <span className="sr-only">{fromStudio ? studio.contact.name : client}: </span>
                    {message.text}
                  </p>
                </div>

                {fromStudio ? (
                  startsReplies ? (
                    // eslint-disable-next-line @next/next/no-img-element -- same small local avatar as the nav
                    <img
                      data-chat-avatar
                      src={studio.contact.avatar}
                      alt=""
                      width={40}
                      height={40}
                      className="h-[clamp(36px,2.6vw,44px)] w-[clamp(36px,2.6vw,44px)] rounded-full object-cover"
                    />
                  ) : (
                    <span className="block w-[clamp(36px,2.6vw,44px)]" aria-hidden="true" />
                  )
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
