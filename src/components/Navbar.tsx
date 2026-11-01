'use client';

import { useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';
import { emit, OPEN_INDUSTRIES, OPEN_SERVICE } from '@/lib/events';
import { descriptors, industries, navLinks, services, studio, type NavLink } from '@/content/site';
import { Mock, MOCK_SIZE, PhoneMock } from '@/components/mockups';
import Avatar from '@/components/ui/Avatar';
import BlockWordmark from '@/components/ui/BlockWordmark';
import Magnetic from '@/components/ui/Magnetic';
import RollText from '@/components/ui/RollText';
import ScaledFrame from '@/components/ui/ScaledFrame';

type MenuKey = NonNullable<NavLink['menu']>;

function ServicesPanel({ onPick }: { onPick: () => void }) {
  const [hovered, setHovered] = useState(0);
  const service = services[hovered];
  const size = MOCK_SIZE[service.mock];
  const isPhone = service.mock === 'phone';

  return (
    <div className="grid grid-cols-[1fr_minmax(280px,30vw)] gap-6">
      <ul className="grid grid-cols-2 gap-1">
        {services.map((item, i) => (
          <li key={item.title} data-menu-item>
            <a
              href="#services"
              onPointerEnter={() => setHovered(i)}
              onFocus={() => setHovered(i)}
              onClick={() => {
                emit(OPEN_SERVICE, i);
                onPick();
              }}
              className={`block rounded-2xl p-4 transition-colors duration-300 ${hovered === i ? 'bg-black/5' : ''}`}
            >
              <span className="flex items-baseline gap-2.5">
                <span className="text-[12px] tabular-nums text-black/40">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[17px] font-medium tracking-[-0.02em]">{item.title}</span>
              </span>
              <span className="mt-1.5 block pl-6.5 text-[13px] leading-snug text-black/55">{item.tags.join(' · ')}</span>
            </a>
          </li>
        ))}
      </ul>
      <div data-menu-item className="overflow-hidden rounded-2xl bg-[#ecebff] p-4">
        <div className="flex h-full items-center justify-center">
          {isPhone ? (
            <ScaledFrame width={size.w} height={size.h} className="h-62.5 rounded-[10%/5%]">
              <PhoneMock />
            </ScaledFrame>
          ) : (
            <ScaledFrame width={size.w} height={size.h} className="w-full rounded-xl shadow-xl shadow-black/15">
              <Mock name={service.mock} />
            </ScaledFrame>
          )}
        </div>
      </div>
    </div>
  );
}

function IndustriesPanel({ onPick }: { onPick: () => void }) {
  return (
    <ul className="grid grid-cols-3 gap-1">
      {industries.map((item, i) => (
        <li key={item.title} data-menu-item>
          <a
            href="#services"
            onClick={() => {
              emit(OPEN_INDUSTRIES, i);
              onPick();
            }}
            className="block rounded-2xl p-4 transition-colors duration-300 hover:bg-black/5"
          >
            <span className="text-[17px] font-medium tracking-[-0.02em]">{item.title}</span>
            <span className="mt-1.5 block text-[13px] leading-snug text-black/55">{item.detail}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Navbar() {
  const rootRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [menu, setMenu] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const lenis = useLenis(({ scroll }) => {
    setScrolled(scroll > window.innerHeight * 0.32);
  });

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const openMenu = (key: MenuKey) => {
    cancelClose();
    setMenu(key);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setMenu(null), 160);
  };

  const toggleMobile = (next: boolean) => {
    setMobileOpen(next);
    if (next) lenis?.stop();
    else lenis?.start();
  };

  const onMobileLink = (e: React.MouseEvent<HTMLAnchorElement>, link: NavLink) => {
    e.preventDefault();
    if (link.menu === 'industries') emit(OPEN_INDUSTRIES, 0);
    if (link.menu === 'services') emit(OPEN_SERVICE, 0);
    toggleMobile(false);
    lenis?.start();
    lenis?.scrollTo(link.href, { offset: -96, force: true, duration: 1.4 });
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from('[data-nav-bar]', { yPercent: -130, duration: 1.3, ease: 'nexus', delay: 0.25 });

        const lines = gsap.utils.toArray<HTMLElement>('[data-descriptor]');
        const cycle = gsap.timeline({ repeat: -1, repeatDelay: 0 });
        lines.slice(1).forEach((_, i) => {
          cycle.to(lines, { yPercent: -100 * (i + 1), duration: 0.8, ease: 'nexusInOut' }, '+=3');
        });
      });
    },
    { scope: rootRef },
  );

  useGSAP(
    () => {
      const panel = panelRef.current;
      if (!panel) return;
      if (menu) {
        gsap.to(panel, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 0.6, ease: 'nexus', overwrite: 'auto' });
        gsap.fromTo(
          '[data-menu-item]',
          { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, ease: 'nexus', stagger: 0.035, delay: 0.05, overwrite: 'auto' },
        );
      } else {
        gsap.to(panel, { autoAlpha: 0, clipPath: 'inset(0% 0% 100% 0% round 20px)', duration: 0.36, ease: 'power3.inOut', overwrite: 'auto' });
      }
    },
    { scope: rootRef, dependencies: [menu] },
  );

  useGSAP(
    () => {
      const el = mobileRef.current;
      if (!el) return;
      if (mobileOpen) {
        gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', autoAlpha: 1, duration: 0.8, ease: 'nexusInOut', overwrite: 'auto' });
        gsap.fromTo(
          '[data-mobile-link]',
          { yPercent: 110 },
          { yPercent: 0, duration: 0.9, ease: 'nexus', stagger: 0.05, delay: 0.25, overwrite: 'auto' },
        );
        gsap.fromTo('[data-mobile-foot]', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'nexus', delay: 0.6, overwrite: 'auto' });
      } else {
        gsap.to(el, { clipPath: 'inset(0% 0% 100% 0%)', autoAlpha: 0, duration: 0.55, ease: 'nexusInOut', overwrite: 'auto' });
      }
    },
    { scope: rootRef, dependencies: [mobileOpen] },
  );

  return (
    <nav
      ref={rootRef}
      aria-label="Primary"
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        setMenu(null);
        if (mobileOpen) toggleMobile(false);
      }}
      className="fixed inset-x-[clamp(8px,1.1vw,20px)] top-(--nav-gap) z-50"
    >
      <div
        data-nav-bar
        className="relative z-10 flex h-(--nav-h) items-center justify-between gap-4 rounded-[clamp(12px,1vw,18px)] bg-white pl-[clamp(16px,1.6vw,30px)] pr-[clamp(8px,0.8vw,14px)] text-ink shadow-[0_4px_30px_rgba(0,0,0,0.07)]"
      >
        <a href="#top" className="relative flex h-full min-w-0 flex-1 items-center overflow-hidden lg:max-w-[26vw]" aria-label="Nexus Studio, back to top">
          {/* Up top the giant wordmark is right below, so the bar says what the studio does. Phones get two lines. */}
          <span
            className={`relative block h-[1.15em] overflow-hidden text-[clamp(11px,1.02vw,17px)] font-semibold uppercase leading-[1.15] tracking-[-0.01em] transition-transform duration-700 ease-expo max-lg:h-[2.3em] ${
              scrolled ? 'translate-y-[-340%] opacity-0' : ''
            }`}
          >
            {[...descriptors, descriptors[0]].map((line, i) => (
              <span key={`${line}-${i}`} data-descriptor className="block lg:whitespace-nowrap max-lg:h-[2.3em] max-lg:max-w-[20ch] max-lg:text-balance">
                {line}
              </span>
            ))}
          </span>
          <span
            className={`absolute left-0 top-1/2 block transition-transform duration-700 ease-expo ${
              scrolled ? '-translate-y-1/2' : 'translate-y-[180%]'
            }`}
          >
            <BlockWordmark className="block h-[clamp(22px,2.7vw,44px)] w-auto" />
          </span>
        </a>

        <ul className="hidden items-center gap-[clamp(18px,1.9vw,36px)] lg:flex">
          {navLinks.map((link) => (
            <li
              key={link.label}
              onPointerEnter={() => (link.menu ? openMenu(link.menu) : scheduleClose())}
              onPointerLeave={scheduleClose}
            >
              {link.menu ? (
                <button
                  type="button"
                  aria-expanded={menu === link.menu}
                  aria-haspopup="true"
                  onClick={() => setMenu(menu === link.menu ? null : (link.menu as MenuKey))}
                  data-open={menu === link.menu}
                  className="nav-underline flex items-center gap-1.5 text-[clamp(14px,1.15vw,19px)] font-medium tracking-[-0.01em]"
                >
                  {link.label}
                  <ChevronDown size={16} className={`transition-transform duration-500 ease-expo ${menu === link.menu ? 'rotate-180' : ''}`} />
                </button>
              ) : (
                <a href={link.href} className="nav-underline text-[clamp(14px,1.15vw,19px)] font-medium tracking-[-0.01em]">
                  {link.label}
                </a>
              )}
            </li>
          ))}
        </ul>

        <div className="flex flex-1 items-center justify-end gap-[clamp(10px,1.2vw,22px)]">
          <a href="#contact" className="group hidden items-center gap-3 xl:flex">
            <Avatar className="h-[clamp(40px,3.1vw,56px)] w-[clamp(40px,3.1vw,56px)]" />
            <span className="leading-tight">
              <span className="flex items-center gap-1 text-[clamp(13px,1vw,17px)] font-semibold tracking-[-0.01em]">
                Contact {studio.contact.name}
                <ArrowUpRight size={14} className="transition-transform duration-500 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              <span className="block text-[clamp(12px,0.92vw,15px)] text-black/55">{studio.contact.role}</span>
            </span>
          </a>

          <Magnetic strength={0.4}>
            <a
              href="#contact"
              className="ring-iridescent roll-host block rounded-full bg-[#111111] px-[clamp(14px,1.5vw,26px)] py-[clamp(9px,0.85vw,14px)] text-[clamp(13px,0.98vw,16px)] font-medium text-white touch:py-3"
            >
              <RollText text="Book a Call" />
            </a>
          </Magnetic>

          <button
            type="button"
            onClick={() => toggleMobile(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="grid h-10 w-10 place-items-center touch:h-11 touch:w-11 lg:hidden"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <div
        ref={panelRef}
        onPointerEnter={cancelClose}
        onPointerLeave={scheduleClose}
        className="invisible absolute inset-x-0 top-[calc(100%+8px)] hidden rounded-[20px] bg-white p-4 text-ink shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] lg:block"
        style={{ clipPath: 'inset(0% 0% 100% 0% round 20px)' }}
        data-lenis-prevent
      >
        {menu === 'industries' ? (
          <IndustriesPanel onPick={() => setMenu(null)} />
        ) : (
          <ServicesPanel onPick={() => setMenu(null)} />
        )}
      </div>

      <div
        ref={mobileRef}
        className="invisible fixed inset-0 -z-10 flex flex-col justify-between overflow-y-auto bg-ink px-5 pb-[clamp(14px,3svh,32px)] pt-[calc(var(--nav-h)+var(--nav-gap)+clamp(10px,2.4svh,28px))] text-white lg:hidden"
        style={{ clipPath: 'inset(0% 0% 100% 0%)' }}
        data-lenis-prevent
      >
        <ul>
          {navLinks.map((link) => (
            <li key={link.label} className="overflow-hidden border-b border-white/10">
              <a
                data-mobile-link
                href={link.href}
                onClick={(e) => onMobileLink(e, link)}
                className="flex items-center justify-between py-[clamp(6px,1.4svh,14px)] text-[clamp(26px,4.3svh,34px)] font-medium leading-tight tracking-[-0.03em]"
              >
                {link.label}
                <ArrowUpRight size={24} className="text-white/40" />
              </a>
            </li>
          ))}
        </ul>
        <div data-mobile-foot className="mt-[clamp(14px,3svh,32px)]">
          <a href="#contact" onClick={(e) => onMobileLink(e, { label: 'Contact', href: '#contact' })} className="flex items-center gap-3">
            <Avatar className="h-11 w-11" dotClassName="ring-ink" />
            <span className="leading-tight">
              <span className="flex items-center gap-1 text-[16px] font-semibold tracking-[-0.01em]">
                Contact {studio.contact.name}
                <ArrowUpRight size={14} />
              </span>
              <span className="block text-[13px] text-white/55">{studio.contact.role}</span>
            </span>
          </a>
          <a href={`mailto:${studio.email}`} className="mt-3 block text-[clamp(16px,2.4svh,20px)] font-medium tracking-[-0.02em]">
            {studio.email}
          </a>
          <div className="mt-2 flex flex-wrap gap-x-4 text-[14px] text-white/60">
            {studio.socials.map((social) => (
              <a key={social.label} href={social.href} className="py-1.5">
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
