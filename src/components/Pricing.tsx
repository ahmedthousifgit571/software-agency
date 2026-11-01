'use client';

import { useCallback, useRef, useState } from 'react';
import { animate, stagger, utils } from 'animejs';
import { ArrowUpRight, Check, Sparkles } from 'lucide-react';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { pricingTiers, scopes, type ScopeId } from '@/content/site';
import EstimateDrawer from '@/components/EstimateDrawer';
import Magnetic from '@/components/ui/Magnetic';
import RevealText from '@/components/ui/RevealText';
import RollText from '@/components/ui/RollText';

function recommendedTier(selected: ScopeId[]) {
  if (selected.length >= 4) return 'enterprise';
  if (selected.length >= 2) return 'partner';
  return 'sprint';
}

export default function Pricing() {
  const rootRef = useRef<HTMLElement>(null);

  const [selected, setSelected] = useState<ScopeId[]>(['web']);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const toggleScope = useCallback((id: ScopeId) => {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }, []);

  const best = recommendedTier(selected);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cards = rootRef.current?.querySelectorAll('[data-tier]');
        if (!cards) return;

        utils.set(cards, { opacity: 0, translateY: 60 });
        const trigger = ScrollTrigger.create({
          trigger: rootRef.current?.querySelector('[data-tiers]'),
          start: 'top 82%',
          once: true,
          onEnter: () => {
            animate(cards, { opacity: 1, translateY: 0, duration: 1300, delay: stagger(110), ease: 'outExpo' });
          },
        });

        return () => {
          trigger.kill();
          utils.set(cards, { opacity: 1, translateY: 0 });
        };
      });
    },
    { scope: rootRef },
  );

  const onPill = (id: ScopeId, e: React.MouseEvent<HTMLButtonElement>) => {
    toggleScope(id);
    if (window.matchMedia(MOTION_OK).matches) {
      animate(e.currentTarget, { scale: [0.9, 1], duration: 620, ease: 'outElastic(1, .55)' });
    }
  };

  return (
    <section ref={rootRef} id="pricing" aria-labelledby="pricing-heading" className="relative bg-paper py-(--section-y) text-ink">
      <div className="px-(--gutter)">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="text-kicker mb-5 text-black/55">Pricing</p>
            <RevealText as="h2" id="pricing-heading" text="Three ways to work together" className="text-display-lg max-w-[15ch]" />
          </div>

          <div className="w-full max-w-155">
            <p className="mb-3 text-[14px] font-medium text-black/60">What do you need? Pick everything that applies.</p>
            <div className="flex flex-wrap gap-2">
              {scopes.map((scope) => {
                const on = selected.includes(scope.id);
                return (
                  <button
                    key={scope.id}
                    type="button"
                    aria-pressed={on}
                    onClick={(e) => onPill(scope.id, e)}
                    className={`rounded-full border px-4 py-2.5 text-[14px] font-medium transition-colors duration-300 touch:min-h-11 ${
                      on ? 'border-transparent bg-ink text-white' : 'border-black/15 bg-white hover:border-black/40'
                    }`}
                  >
                    {scope.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div data-tiers className="mt-[clamp(32px,4vw,64px)] grid gap-[clamp(8px,1vw,16px)] lg:grid-cols-3">
          {pricingTiers.map((tier) => {
            const dark = tier.id === 'partner';
            const isBest = tier.id === best;

            return (
              <article
                key={tier.id}
                data-tier
                className={`relative flex flex-col rounded-[clamp(18px,1.6vw,28px)] p-[clamp(22px,2.4vw,44px)] ${
                  dark ? 'bg-ink text-white' : 'bg-white text-ink'
                }`}
              >
                <div className="mb-[clamp(28px,3vw,56px)] flex min-h-8.5 items-start justify-between gap-3">
                  <h3 className="min-h-[2.24em] max-w-[17ch] text-[clamp(19px,1.65vw,28px)] font-medium leading-[1.12] tracking-tight">
                    {tier.name}
                  </h3>
                  <span
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition-all duration-500 ${
                      isBest
                        ? 'bg-(image:--accent) text-white opacity-100'
                        : 'pointer-events-none translate-y-1 opacity-0'
                    }`}
                    aria-hidden={!isBest}
                  >
                    <Sparkles size={12} /> Best fit
                  </span>
                </div>

                <p className="pt-[0.16em] text-[clamp(4rem,6.4vw,7.5rem)]">
                  <span className="poster inline-block">{tier.price}</span>
                </p>
                <p className={`mt-3 text-[14px] ${dark ? 'text-white/60' : 'text-black/55'}`}>{tier.cadence}</p>
                <p className={`mt-5 text-[clamp(15px,1.15vw,18px)] leading-[1.4] ${dark ? 'text-white/80' : 'text-black/70'}`}>
                  {tier.summary}
                </p>

                <ul className={`mb-[clamp(26px,3vw,48px)] mt-6 space-y-3 border-t pt-6 ${dark ? 'border-white/15' : 'border-black/10'}`}>
                  {tier.features.map((feature) => {
                    const lit = feature.scope ? selected.includes(feature.scope) : false;
                    return (
                      <li
                        key={feature.text}
                        className={`flex items-start gap-3 text-[clamp(14px,1.05vw,16px)] leading-snug transition-opacity duration-500 ${
                          feature.scope && !lit ? 'opacity-45' : 'opacity-100'
                        }`}
                      >
                        <span
                          className={`mt-px grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full transition-colors duration-500 ${
                            lit ? 'bg-(image:--accent) text-white' : dark ? 'bg-white/15 text-white' : 'bg-black/8 text-ink'
                          }`}
                        >
                          <Check size={11} strokeWidth={3} />
                        </span>
                        {feature.text}
                      </li>
                    );
                  })}
                </ul>

                <a
                  href="#contact"
                  className={`roll-host mt-auto flex items-center justify-center gap-2 rounded-xl py-4 text-[15px] font-medium transition-colors duration-300 ${
                    dark ? 'bg-white text-ink' : 'bg-ink text-white'
                  }`}
                >
                  <RollText text={tier.cta} />
                  <ArrowUpRight size={16} />
                </a>
              </article>
            );
          })}
        </div>

        <div className="mt-[clamp(8px,1vw,16px)] flex flex-wrap items-center justify-between gap-5 rounded-[clamp(18px,1.6vw,28px)] bg-(image:--accent) p-[clamp(20px,2.4vw,40px)] text-white">
          <div>
            <p className="text-display-md">Not sure which one fits?</p>
            <p className="mt-2 text-[15px] text-white/80">Choose a scope and get a rough range before you ever get on a call.</p>
          </div>
          <Magnetic strength={0.3} className="max-sm:w-full">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="roll-host flex items-center gap-2 rounded-full bg-white px-7 py-4 text-[15px] font-medium text-ink max-sm:w-full max-sm:justify-center"
            >
              <RollText text="Get a Project Estimate" />
              <ArrowUpRight size={16} />
            </button>
          </Magnetic>
        </div>
      </div>

      <EstimateDrawer open={drawerOpen} onClose={closeDrawer} selected={selected} onToggleScope={toggleScope} />
    </section>
  );
}
