'use client';

import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { animate, stagger } from 'animejs';
import { ArrowUpRight, Plus } from 'lucide-react';
import { FINE_POINTER, gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { OPEN_INDUSTRIES, OPEN_SERVICE } from '@/lib/events';
import { industries, services } from '@/content/site';
import { Mock, MOCK_SIZE, PhoneMock } from '@/components/mockups';
import RevealText from '@/components/ui/RevealText';
import RollText from '@/components/ui/RollText';
import ScaledFrame from '@/components/ui/ScaledFrame';

type Tab = 'services' | 'industries';

function PreviewCard({ mock }: { mock: (typeof services)[number]['mock'] }) {
  const size = MOCK_SIZE[mock];

  return (
    <div className="grid aspect-16/11 place-items-center overflow-hidden rounded-[18px] bg-[linear-gradient(135deg,#6366f1,#a855f7)] p-[6%]">
      {mock === 'phone' ? (
        <div className="flex h-full w-full items-center justify-center gap-[6%]">
          <ScaledFrame width={size.w} height={size.h} className="w-[27%] translate-y-[6%] rotate-[-5deg] rounded-[11%/5.5%] shadow-2xl">
            <PhoneMock variant="insights" />
          </ScaledFrame>
          <ScaledFrame width={size.w} height={size.h} className="w-[31%] rotate-[4deg] rounded-[11%/5.5%] shadow-2xl">
            <PhoneMock />
          </ScaledFrame>
        </div>
      ) : (
        <ScaledFrame width={size.w} height={size.h} className="w-full rounded-xl shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]">
          <Mock name={mock} />
        </ScaledFrame>
      )}
    </div>
  );
}

function ServiceRow({
  index,
  service,
  active,
  onActivate,
  onHover,
  onHoverEnd,
}: {
  index: number;
  service: (typeof services)[number];
  active: boolean;
  onActivate: () => void;
  onHover: () => void;
  onHoverEnd: () => void;
}) {
  const rowRef = useRef<HTMLLIElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const panelId = `service-panel-${index}`;

  useGSAP(
    () => {
      const panel = panelRef.current;
      if (!panel) return;

      if (firstRender.current) {
        firstRender.current = false;
        gsap.set(panel, { height: active ? 'auto' : 0 });
        return;
      }

      const before = document.documentElement.scrollHeight;
      gsap.to(panel, {
        height: active ? 'auto' : 0,
        duration: 0.85,
        ease: 'nexus',
        overwrite: 'auto',
        onComplete: () => {
          // Works pins below this list, so its trigger only needs recalculating if the page grew.
          if (active && document.documentElement.scrollHeight !== before) ScrollTrigger.refresh();
        },
      });

      if (active && window.matchMedia(MOTION_OK).matches) {
        animate(panel.querySelectorAll('[data-tag]'), {
          opacity: [0, 1],
          translateY: [14, 0],
          scale: [0.92, 1],
          duration: 720,
          delay: stagger(50, { start: 160 }),
          ease: 'outBack(1.6)',
        });
        gsap.fromTo(
          panel.querySelector('[data-preview]'),
          { yPercent: 12, rotation: 3.5, autoAlpha: 0, scale: 0.94 },
          { yPercent: 0, rotation: -1.5, autoAlpha: 1, scale: 1, duration: 1.1, ease: 'nexus', delay: 0.08 },
        );
      }
    },
    { scope: rowRef, dependencies: [active] },
  );

  useGSAP(
    () => {
      const row = rowRef.current;
      const preview = row?.querySelector<HTMLElement>('[data-preview-tilt]');
      if (!row || !preview || !window.matchMedia(FINE_POINTER).matches) return;

      const xTo = gsap.quickTo(preview, 'x', { duration: 0.9, ease: 'power3' });
      const yTo = gsap.quickTo(preview, 'y', { duration: 0.9, ease: 'power3' });
      const onMove = (e: PointerEvent) => {
        const rect = row.getBoundingClientRect();
        xTo(((e.clientX - rect.left) / rect.width - 0.5) * 34);
        yTo(((e.clientY - rect.top) / rect.height - 0.5) * 26);
      };

      row.addEventListener('pointermove', onMove);
      return () => row.removeEventListener('pointermove', onMove);
    },
    { scope: rowRef },
  );

  return (
    <li
      ref={rowRef}
      data-tab-item
      onPointerEnter={onHover}
      onPointerLeave={onHoverEnd}
      className={`relative overflow-hidden rounded-[clamp(16px,1.6vw,28px)] transition-colors duration-700 ease-expo ${
        active ? 'bg-white text-ink' : 'text-white'
      }`}
    >
      <h3>
        <button
          type="button"
          aria-expanded={active}
          aria-controls={panelId}
          onClick={onActivate}
          className="flex w-full items-center gap-[clamp(14px,1.5vw,28px)] px-[clamp(16px,2.1vw,40px)] py-[clamp(18px,1.9vw,34px)] text-left"
        >
          <span className="grid h-[clamp(26px,2.1vw,36px)] w-[clamp(26px,2.1vw,36px)] shrink-0 place-items-center rounded-full bg-(image:--accent) text-[clamp(11px,0.85vw,14px)] font-semibold tabular-nums text-white">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="text-display-md flex-1 max-sm:text-[clamp(21px,6.4vw,26px)]">{service.title}</span>
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-all duration-700 ease-expo ${
              active ? 'rotate-45 border-black/15 bg-ink text-white' : 'border-white/15 text-white'
            }`}
          >
            <Plus size={18} />
          </span>
        </button>
      </h3>

      <div id={panelId} ref={panelRef} className="h-0 overflow-hidden" aria-hidden={!active}>
        <div className="grid gap-8 px-[clamp(16px,2.1vw,40px)] pb-[clamp(20px,2.4vw,44px)] lg:min-h-[clamp(320px,30vw,580px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-[5vw] lg:pl-[calc(clamp(16px,2.1vw,40px)+clamp(26px,2.1vw,36px)+clamp(14px,1.5vw,28px))]">
          <div className="flex flex-col items-start">
            <ul className="flex flex-wrap gap-2">
              {service.tags.map((tag) => (
                <li key={tag} data-tag className="rounded-full bg-black/[0.07] px-4 py-2 text-[clamp(13px,1vw,16px)] font-medium tracking-[-0.01em]">
                  {tag}
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-[46ch] text-[clamp(15px,1.15vw,19px)] leading-[1.45] text-black/60">{service.description}</p>
            <a
              href="#contact"
              tabIndex={active ? undefined : -1}
              className="roll-host mt-8 inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3.5 text-[14px] font-medium text-white lg:mt-auto"
            >
              <RollText text="Discuss this service" />
              <ArrowUpRight size={16} />
            </a>
          </div>

          <div data-preview-tilt className="relative">
            <div data-preview className="lg:absolute lg:inset-x-2 lg:top-3">
              <PreviewCard mock={service.mock} />
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function ServicesAccordion() {
  const rootRef = useRef<HTMLElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [tab, setTab] = useState<Tab>('services');
  const [active, setActive] = useState(0);
  const lenis = useLenis();

  useEffect(() => {
    const onService = (e: Event) => {
      setTab('services');
      setActive((e as CustomEvent<number>).detail);
    };
    const onIndustries = () => setTab('industries');

    window.addEventListener(OPEN_SERVICE, onService);
    window.addEventListener(OPEN_INDUSTRIES, onIndustries);
    return () => {
      window.removeEventListener(OPEN_SERVICE, onService);
      window.removeEventListener(OPEN_INDUSTRIES, onIndustries);
    };
  }, []);

  useGSAP(
    () => {
      if (!window.matchMedia(MOTION_OK).matches) return;
      gsap.fromTo(
        '[data-tab-item]',
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: 'nexus', stagger: 0.05, clearProps: 'transform' },
      );
    },
    { scope: rootRef, dependencies: [tab], revertOnUpdate: true },
  );

  const hoverIntent = (index: number) => {
    if (!window.matchMedia(FINE_POINTER).matches || window.innerWidth < 1024) return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setActive(index), 170);
  };
  const hoverCancel = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  };

  // A tap below the open row collapses that row, which would drag the tapped one up and out of sight.
  // So the page travels with the panels and lands the tapped row just under the nav.
  const keepRowInView = (index: number) => {
    const rows = rootRef.current?.querySelectorAll<HTMLElement>('[data-tab-item]');
    const row = rows?.[index];
    if (!row || !lenis) return;

    const openPanel = active >= 0 && active < index ? rows?.[active].querySelector<HTMLElement>('[aria-hidden="false"]') : null;
    const nav = document.querySelector('nav')?.getBoundingClientRect().bottom ?? 0;
    const y = row.getBoundingClientRect().top + window.scrollY - (openPanel?.offsetHeight ?? 0) - nav - 10;
    lenis.scrollTo(y, { duration: 0.85, force: true });
  };

  return (
    <section
      ref={rootRef}
      id="services"
      aria-labelledby="services-heading"
      className="relative mx-[clamp(8px,1.1vw,16px)] overflow-hidden rounded-[clamp(16px,1.4vw,24px)] bg-black py-(--section-y) text-white"
    >
      <div className="absolute inset-x-0 top-0 h-[42vh] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(99,102,241,0.2),transparent_70%)]" />

      <div className="relative mx-auto w-[min(100%-32px,1320px)]">
        <p className="text-kicker mb-5 text-white/50">Services</p>
        <RevealText as="h2" id="services-heading" text="What we design, build and automate" className="text-display-lg max-w-[20ch]" />

        <div role="tablist" aria-label="Browse by" className="mt-[clamp(28px,3.4vw,56px)] flex gap-2">
          {(
            [
              { id: 'services', label: 'Services', count: services.length },
              { id: 'industries', label: 'Industries', count: industries.length },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              aria-controls={`${item.id}-panel`}
              id={`${item.id}-tab`}
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-5 py-3 text-[clamp(16px,1.6vw,26px)] tracking-[-0.02em] transition-colors duration-500 ${
                tab === item.id ? 'bg-white text-ink' : 'bg-white/13 text-white/75 hover:bg-white/20'
              }`}
            >
              {item.label} <sup className="text-[0.55em]">({item.count})</sup>
            </button>
          ))}
        </div>

        <div className="mt-[clamp(20px,2.4vw,36px)] border-t border-white/15 pt-3">
          {tab === 'services' ? (
            <ul id="services-panel" role="tabpanel" aria-labelledby="services-tab" className="space-y-1">
              {services.map((service, i) => (
                <ServiceRow
                  key={service.title}
                  index={i}
                  service={service}
                  active={active === i}
                  onActivate={() => {
                    hoverCancel();
                    const compact = window.innerWidth < 1024;
                    if (compact && active !== i) keepRowInView(i);
                    setActive((current) => (current === i && compact ? -1 : i));
                  }}
                  onHover={() => hoverIntent(i)}
                  onHoverEnd={hoverCancel}
                />
              ))}
            </ul>
          ) : (
            <ul id="industries-panel" role="tabpanel" aria-labelledby="industries-tab" className="grid gap-x-[5vw] md:grid-cols-2">
              {industries.map((industry, i) => (
                <li key={industry.title} data-tab-item className="group border-b border-white/15 py-[clamp(20px,2.4vw,36px)]">
                  <a href="#contact" className="block">
                    <span className="mb-3 block text-[13px] tabular-nums text-white/40">({String(i + 1).padStart(2, '0')})</span>
                    <span className="text-display-md flex items-center justify-between gap-4">
                      {industry.title}
                      <ArrowUpRight className="shrink-0 text-white/40 transition-all duration-500 ease-expo group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-white" />
                    </span>
                    <span className="mt-3 block max-w-[44ch] text-[15px] leading-relaxed text-white/55">{industry.detail}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
