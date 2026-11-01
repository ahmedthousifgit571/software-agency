'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, Calendar, Check, Copy, MapPin } from 'lucide-react';
import { animate, stagger, utils } from 'animejs';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { emit, OPEN_SERVICE, PREFILL_BRIEF, type BriefPrefill } from '@/lib/events';
import { briefBudgets, briefNeeds, clocks, footerLinks, studio } from '@/content/site';
import DancingSkeleton from '@/components/DancingSkeleton';
import Avatar from '@/components/ui/Avatar';
import BlockWordmark from '@/components/ui/BlockWordmark';
import Magnetic from '@/components/ui/Magnetic';
import RevealText from '@/components/ui/RevealText';
import RollText from '@/components/ui/RollText';

/* --- Seven-segment clock --- */
const SEGMENTS: Record<string, string> = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abged',
  '3': 'abgcd',
  '4': 'fgbc',
  '5': 'afgcd',
  '6': 'afgedc',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcdfg',
  '-': 'g',
};

const SEGMENT_PATHS: Record<string, string> = {
  a: 'M4 1H24L18.5 7H9.5Z',
  b: 'M25 2V21.500L19.500 18V8Z',
  c: 'M25 24.500V44L19.500 38V28Z',
  d: 'M4 45H24L18.500 39H9.500Z',
  e: 'M3 24.500V44L8.500 38V28Z',
  f: 'M3 2V21.500L8.500 18V8Z',
  g: 'M5 23L9.500 19.500H18.500L23 23L18.500 26.500H9.500Z',
};

function Digit({ value }: { value: string }) {
  const lit = SEGMENTS[value] ?? '';

  return (
    <svg viewBox="0 0 28 46" className="h-full w-auto" aria-hidden="true">
      {Object.entries(SEGMENT_PATHS).map(([key, d]) => (
        <path key={key} d={d} fill="currentColor" opacity={lit.includes(key) ? 1 : 0.07} />
      ))}
    </svg>
  );
}

const subscribeMinute = (onChange: () => void) => {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
};
const currentMinute = () => Math.floor(Date.now() / 60000);
const serverMinute = () => -1;

function LiveClock({ city, country, timeZone }: { city: string; country: string; timeZone: string }) {
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, serverMinute);
  const known = minute >= 0;
  const date = known ? new Date(minute * 60000) : null;

  const time = date
    ? date.toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false })
    : '--:--';
  const day = date
    ? date.toLocaleDateString('en-US', { timeZone, weekday: 'short', month: 'short', day: 'numeric' })
    : ' ';

  return (
    <div className="rounded-[clamp(14px,1.2vw,20px)] bg-paper p-[clamp(16px,1.6vw,28px)]">
      <div className="mb-4 flex h-[clamp(40px,3.6vw,64px)] items-center justify-center gap-0.75 text-ink" aria-label={`${city} time ${time}`} role="img">
        <Digit value={time[0]} />
        <Digit value={time[1]} />
        <span className="mx-1 flex h-[60%] flex-col justify-between" aria-hidden="true">
          <i className="block h-1.5 w-1.5 bg-current" />
          <i className="block h-1.5 w-1.5 bg-current" />
        </span>
        <Digit value={time[3]} />
        <Digit value={time[4]} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-black/10 pt-3 text-[13px] text-black/60">
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <Calendar size={14} /> {day}
        </span>
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <MapPin size={14} />
          <span>
            <span className="max-[479px]:hidden">{country}, </span>
            {city}
          </span>
        </span>
      </div>
    </div>
  );
}

/* --- Contact form --- */
function Pill({ label, on, onClick, invert }: { label: string; on: boolean; onClick: () => void; invert?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-[14px] font-medium transition-colors duration-300 touch:min-h-11 ${
        on
          ? invert
            ? 'border-transparent bg-white text-ink'
            : 'border-transparent bg-(image:--accent) text-white'
          : 'border-white/20 text-white/80 hover:border-white/55'
      }`}
    >
      {label}
    </button>
  );
}

const fieldClass =
  'peer w-full border-b border-white/20 bg-transparent py-3.5 text-[16px] text-white outline-none transition-colors duration-300 placeholder:text-white/40 focus:border-white';

function BriefForm() {
  const [needs, setNeeds] = useState<string[]>([]);
  const [budget, setBudget] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const onPrefill = (e: Event) => {
      const data = (e as CustomEvent<BriefPrefill>).detail;
      setNeeds(data.needs.filter((need) => briefNeeds.includes(need)));
      setBudget(data.budget);
      setDetails(data.details);
    };
    window.addEventListener(PREFILL_BRIEF, onPrefill);
    return () => window.removeEventListener(PREFILL_BRIEF, onPrefill);
  }, []);

  const toggleNeed = (need: string) => {
    setNeeds((current) => (current.includes(need) ? current.filter((item) => item !== need) : [...current, need]));
  };

  // The site has no backend yet, so the brief goes out through the visitor's own mail app.
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = `New project: ${needs.join(', ') || 'general enquiry'}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Needs: ${needs.join(', ') || 'not specified'}`,
      `Budget: ${budget || 'not specified'}`,
      '',
      details,
    ].join('\n');

    window.location.href = `mailto:${studio.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <form onSubmit={onSubmit} className="min-w-0">
      <fieldset>
        <legend className="mb-3 text-[14px] text-white/60">What do you need?</legend>
        <div className="flex flex-wrap gap-2">
          {briefNeeds.map((need) => (
            <Pill key={need} label={need} on={needs.includes(need)} onClick={() => toggleNeed(need)} />
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="mb-3 text-[14px] text-white/60">Budget</legend>
        <div className="flex flex-wrap gap-2">
          {briefBudgets.map((item) => (
            <Pill key={item} label={item} on={budget === item} invert onClick={() => setBudget(budget === item ? '' : item)} />
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-x-6 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Name</span>
          <input
            className={fieldClass}
            placeholder="Name"
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="sr-only">Email</span>
          <input
            className={fieldClass}
            placeholder="Email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
      </div>
      <label className="mt-2 block">
        <span className="sr-only">Project details</span>
        <textarea
          className={`${fieldClass} resize-none`}
          placeholder="Project details"
          name="details"
          rows={3}
          required
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
      </label>

      <div className="mt-6 flex flex-wrap items-center gap-5">
        <Magnetic strength={0.25}>
          <button type="submit" data-dancer-hype className="ring-iridescent roll-host flex items-center gap-2 rounded-full bg-white px-7 py-4 text-[15px] font-medium text-ink">
            <RollText text="Send project brief" />
            <ArrowUpRight size={16} />
          </button>
        </Magnetic>
        <p className="min-w-55 flex-1 text-[13px] leading-snug text-white/55" role="status">
          {sent
            ? `Your email app should now be open with this brief. If not, write to ${studio.email}.`
            : 'Opens in your email app, ready to send.'}
        </p>
      </div>
    </form>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(studio.email);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${studio.email}`;
    }
  };

  return (
    <button type="button" onClick={copy} aria-label={`Copy ${studio.email}`} className="group flex max-w-full items-center gap-3 text-left">
      <span className="truncate text-[clamp(20px,2vw,34px)] font-medium tracking-[-0.03em]">{studio.email}</span>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-black/6 transition-colors duration-300 group-hover:bg-ink group-hover:text-white">
        {copied ? <Check size={15} /> : <Copy size={15} />}
      </span>
      <span className="sr-only" role="status">
        {copied ? 'Email copied' : ''}
      </span>
    </button>
  );
}

export default function Footer() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const mark = rootRef.current?.querySelector('[data-watermark]');
        const letters = rootRef.current?.querySelectorAll('[data-wm]');
        if (!mark || !letters) return;

        utils.set(letters, { translateY: 310 });
        const trigger = ScrollTrigger.create({
          trigger: mark,
          start: 'top 94%',
          once: true,
          onEnter: () => {
            animate(letters, { translateY: 0, duration: 1400, delay: stagger(48), ease: 'outExpo' });
          },
        });

        return () => {
          trigger.kill();
          utils.set(letters, { translateY: 0 });
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="bg-paper">
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative mx-[clamp(8px,1.1vw,16px)] overflow-hidden rounded-[clamp(16px,1.4vw,24px)] bg-ink px-[clamp(16px,3vw,56px)] py-(--section-y) text-white"
      >
        <div className="absolute right-[-12%] top-[-34%] h-[80%] w-[60%] rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.3),transparent)]" />
        <div className="absolute bottom-[-34%] left-[-12%] h-[70%] w-[50%] rounded-full bg-[radial-gradient(closest-side,rgba(99,102,241,0.28),transparent)]" />

        <div className="relative">
          <p className="text-kicker mb-5 text-white/50">Contact</p>
          <RevealText as="h2" id="contact-heading" text="Tell us what you are building" className="text-display-xl max-w-[13ch]" />

          <DancingSkeleton />

          <div className="relative mt-[clamp(36px,4.4vw,80px)] grid gap-[clamp(28px,5vw,96px)] lg:grid-cols-[minmax(280px,25vw)_minmax(0,1fr)]">
            <aside className="self-start rounded-[clamp(16px,1.4vw,24px)] border border-white/10 bg-white/5 p-[clamp(18px,1.8vw,30px)] backdrop-blur-md">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16" dotClassName="ring-[#17171a]" />
                <div>
                  <p className="text-[clamp(18px,1.5vw,24px)] font-medium tracking-[-0.02em]">{studio.contact.name}</p>
                  <p className="text-[14px] text-white/55">{studio.contact.role}</p>
                </div>
              </div>
              <p className="mt-5 text-[15px] leading-relaxed text-white/70">
                Send a rough idea or a full spec. Ahmed reads every brief personally and comes back with a plan and an honest
                timeline.
              </p>
              <a
                href={`mailto:${studio.email}`}
                data-dancer-hype
                className="roll-host mt-6 flex items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-[14px] font-medium text-ink"
              >
                <RollText text="Book a Discovery Call" />
                <ArrowUpRight size={15} />
              </a>
            </aside>

            <BriefForm />
          </div>
        </div>
      </section>

      <footer className="mx-[clamp(8px,1.1vw,16px)] mt-[clamp(8px,1vw,16px)] rounded-t-[clamp(16px,1.4vw,24px)] bg-white px-[clamp(16px,3vw,56px)] pb-[clamp(76px,9.5svh,112px)] pt-[clamp(40px,4.4vw,72px)] text-ink">
        <div className="grid grid-cols-[2fr_3fr] gap-x-6 gap-y-10 lg:grid-cols-[1.8fr_1fr_1fr_1fr] lg:gap-x-10">
          <div className="col-span-2 min-w-0 lg:col-span-1">
            <p className="mb-3 text-[15px] text-black/55">Let&apos;s get down to business:</p>
            <CopyEmail />
          </div>
          <nav aria-label="Pages">
            <p className="mb-4 text-[15px] text-black/55">Pages</p>
            <ul className="space-y-2 touch:space-y-0">
              {footerLinks.pages.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="nav-underline text-[16px] font-medium tracking-[-0.01em] touch:inline-block touch:py-2">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Services">
            <p className="mb-4 text-[15px] text-black/55">Services</p>
            <ul className="space-y-2 touch:space-y-0">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <a href="#services" onClick={() => emit(OPEN_SERVICE, link.index)} className="nav-underline text-[16px] font-medium tracking-[-0.01em] touch:inline-block touch:py-2">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-span-2 lg:col-span-1">
            <p className="mb-4 text-[15px] text-black/55 max-lg:mb-2">Follow</p>
            <ul className="space-y-1 max-lg:flex max-lg:flex-wrap max-lg:gap-x-3 max-lg:space-y-0">
              {studio.socials.map((social) => (
                <li key={social.label}>
                  <Magnetic strength={0.45}>
                    <a href={social.href} className="roll-host block py-1 pr-3 text-[16px] font-medium tracking-[-0.01em] touch:py-2.5">
                      <RollText text={social.label} />
                    </a>
                  </Magnetic>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-[clamp(36px,4vw,64px)] grid grid-cols-2 gap-[clamp(8px,1vw,16px)] xl:grid-cols-4">
          {clocks.map((clock) => (
            <LiveClock key={clock.city} {...clock} />
          ))}
        </div>

        <div data-watermark className="mt-[clamp(32px,4vw,64px)] flex items-start gap-[0.5vw]">
          <div className="min-w-0 flex-1 overflow-hidden">
            <BlockWordmark className="block h-auto w-full text-ink" letterAttr="data-wm" />
          </div>
          <span className="text-[clamp(11px,1.5vw,28px)] font-semibold leading-none" aria-hidden="true">
            ™
          </span>
        </div>

        <div className="mt-[clamp(16px,1.8vw,28px)] flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[13px] text-black/60">
          <p>
            © {studio.year} {studio.name}™
          </p>
          <p>Full-stack design, engineering and AI automation. Since {studio.since}.</p>
        </div>
      </footer>
    </div>
  );
}
