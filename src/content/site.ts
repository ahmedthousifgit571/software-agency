// All copy, numbers and links live here so the sections stay presentation-only.

import type { TechLogoId } from '@/content/tech-logos';

export type MockKey = 'dashboard' | 'site' | 'phone' | 'flow' | 'brand' | 'audit' | 'agent';

// OpenAI and Adobe aren't in the logo library, so those tiles use a neutral icon. Swap in official
// artwork from their brand pages if you have permission to use it.
export type CapabilityMark = ({ logo: TechLogoId } | { generic: 'spark' | 'pen' }) & { dark?: boolean };

export const studio = {
  name: 'Nexus Studio',
  email: 'hello@nexusstudio.dev',
  since: 2024,
  year: 2026,
  contact: {
    name: 'Ahmed',
    role: 'Product Developer',
    avatar: '/team/ahmed-avatar.webp',
  },
  socials: [
    { label: 'LinkedIn', href: '#' },
    { label: 'Behance', href: '#' },
    { label: 'Instagram', href: '#' },
    { label: 'GitHub', href: '#' },
  ],
};

export const descriptors = [
  'Full-Stack & AI Design Agency',
  'Web & Mobile Product Studio',
  'AI Agents & n8n Automations',
];

export type NavLink = {
  label: string;
  href: string;
  menu?: 'services' | 'industries';
};

export const navLinks: NavLink[] = [
  { label: 'Services', href: '#services', menu: 'services' },
  { label: 'Industries', href: '#services', menu: 'industries' },
  { label: 'Works', href: '#works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Process', href: '#process' },
  { label: 'Team', href: '#team' },
  { label: 'Contact', href: '#contact' },
];

export const pillars = [
  'Web Development',
  'Mobile Apps',
  'AI Automations',
  'n8n Workflows',
  'UI/UX Design',
  'Branding',
];

export const reelTagline = ['Building', 'exceptional', 'digital', 'experiences'];

// `cta` is the label on the reel's cursor; `service` is the row it opens in the services list.
export const reelChapters = [
  { title: 'Web platforms', cta: 'Explore web development', service: 1 },
  { title: 'Mobile apps', cta: 'Explore mobile apps', service: 2 },
  { title: 'AI agents', cta: 'Explore AI agents', service: 3 },
  { title: 'n8n workflows', cta: 'Explore automations', service: 3 },
  { title: 'Brand systems', cta: 'Explore brand design', service: 4 },
];

const capabilities: { name: string; desc: string; marks: [CapabilityMark, CapabilityMark] }[] = [
  {
    name: 'React & Next.js',
    desc: 'Production-grade web apps',
    marks: [{ logo: 'react', dark: true }, { logo: 'nextdotjs' }],
  },
  {
    name: 'Flutter & React Native',
    desc: 'Cross-platform mobile',
    marks: [{ logo: 'flutter' }, { logo: 'react', dark: true }],
  },
  {
    name: 'n8n & Make',
    desc: 'Enterprise automation',
    marks: [{ logo: 'n8n', dark: true }, { logo: 'make' }],
  },
  {
    name: 'OpenAI & LangChain',
    desc: 'AI-powered solutions',
    marks: [{ generic: 'spark' }, { logo: 'langchain', dark: true }],
  },
  {
    name: 'Figma & Adobe',
    desc: 'Product and brand design',
    marks: [{ logo: 'figma', dark: true }, { generic: 'pen' }],
  },
  {
    name: 'Node.js & Python',
    desc: 'Scalable backends',
    marks: [{ logo: 'nodedotjs', dark: true }, { logo: 'python' }],
  },
];

export const trustMetrics = {
  shipped: { value: 50, suffix: '+', label: 'Products & Automations Shipped' },
  retention: { value: 99, suffix: '%', label: 'Client Retention & Speed Delivery' },
  stack: {
    word: 'Full-Stack',
    label: 'Next.js, Flutter & AI Agents Architecture',
    layers: ['Next.js', 'Flutter', 'AI Agents'],
  },
  direct: { word: 'Direct', label: 'Founder-led Engineering & Design' },
};

export const statement = {
  kicker: 'We are',
  heading: 'Full-stack design and AI automation studio for SaaS, mobile and AI-native products',
  body: [
    'Nexus Studio is a founder-led team for companies that need a product, not a pile of handoffs. One senior team handles research, UX, UI, design systems, Next.js and Flutter engineering, and the n8n automations behind them.',
    `Since ${studio.since} we have been taking products from the first call to production in weeks. You talk directly to the people designing and writing the code.`,
  ],
  stack: [
    { label: 'Interface', value: 'Next.js, React, TypeScript, GSAP' },
    { label: 'Mobile', value: 'Flutter for iOS & Android' },
    { label: 'Automation', value: 'n8n, CRM webhooks, LLM workflows' },
    { label: 'Design', value: 'Figma, design systems, 3D assets' },
  ],
  capabilities,
};

export const services: {
  title: string;
  tags: string[];
  description: string;
  mock: MockKey;
}[] = [
  {
    title: 'Product UX/UI Design',
    tags: ['SaaS', 'Dashboards', 'Design Systems', 'Interactive Prototypes'],
    description:
      'Research-led product design for SaaS and AI tools. Flows, dashboards and a design system your engineers can ship from without guessing.',
    mock: 'dashboard',
  },
  {
    title: 'Full-Stack Web Development',
    tags: ['Next.js', 'React', 'TypeScript', 'GSAP Motion Engineering'],
    description:
      'Marketing sites and web apps in Next.js and TypeScript, with motion engineered in GSAP and performance budgets treated as requirements.',
    mock: 'site',
  },
  {
    title: 'Mobile App Development',
    tags: ['Flutter iOS & Android', 'Native Performance', 'MVP in 6–8 Weeks'],
    description:
      'One Flutter codebase for iOS and Android that feels native on both. A focused MVP reaches real users in six to eight weeks.',
    mock: 'phone',
  },
  {
    title: 'AI Agents & n8n Automations',
    tags: ['Custom LLM Workflows', 'CRM Webhooks', 'Autonomous Operations'],
    description:
      'Agents and n8n workflows that connect your CRM, inbox and internal tools, so repetitive work runs itself and people step in only where it matters.',
    mock: 'flow',
  },
  {
    title: 'Brand Identity & Commercial Design',
    tags: ['Visual Systems', '3D Assets', 'High-Conversion Marketing'],
    description:
      'Identity systems and commercial assets built to survive contact with a real product, from the logo down to the landing page that sells it.',
    mock: 'brand',
  },
  {
    title: 'UX Audit & Performance Optimization',
    tags: ['Core Web Vitals', 'Conversion Rate Architecture'],
    description:
      'A hard look at where users drop and where milliseconds leak, followed by a prioritised fix list and the engineering to carry it out.',
    mock: 'audit',
  },
];

export const industries = [
  { title: 'SaaS & B2B', detail: 'Dashboards, onboarding and billing flows that reduce churn.' },
  { title: 'AI-native products', detail: 'Interfaces for agents, copilots and LLM-backed tools.' },
  { title: 'FinTech', detail: 'Wallets, payments and trust-first mobile experiences.' },
  { title: 'EdTech', detail: 'Learning platforms and companion apps for students and schools.' },
  { title: 'E-commerce', detail: 'Storefronts and order automations built around conversion.' },
  { title: 'Climate & Impact', detail: 'Data-heavy platforms that make hard numbers readable.' },
];

// Real client work. Every fact below comes from the project's own source or its live listing, and
// images are captures of the live products (public/works).
export const works: {
  title: string;
  poster: string;
  year: string;
  niche: string;
  pills: string[];
  impact: string;
  metric: string;
  metricLabel: string;
  href: string;
  github?: string;
  domain: string;
  cta: string;
  ctaShort: string;
  image: string;
  palette: [string, string, string];
  accent: string;
}[] = [
  {
    title: 'Seven Vow Stories',
    poster: 'SEVEN VOWS',
    year: '2026',
    niche: 'Photography studio website',
    pills: ['Next.js', 'WebGL', 'GSAP'],
    impact: 'A wedding photography studio site where each of seven vows is a story card on a rotating 3D carousel, with chapter-by-chapter storytelling and sound.',
    metric: '7',
    metricLabel: 'vows, one story each',
    href: 'https://sevenvowstories-two.vercel.app/',
    github: 'https://github.com/ahmedthousifgit571/sevenvowstories',
    domain: 'sevenvowstories-two.vercel.app',
    cta: 'Visit live site',
    ctaShort: 'Visit',
    image: '/works/sevenvows.webp',
    palette: ['#8a3a1a', '#4a1f0d', '#e8c98a'],
    accent: '#c4673a',
  },
  {
    title: 'SenseImage',
    poster: 'SENSEIMAGE',
    year: '2026',
    niche: 'Drone business website',
    pills: ['Next.js', 'Three.js', 'GSAP'],
    impact: 'A website for an Indian counter-UAV drone company, featuring a 3D interceptor drone over the clouds, a day and night mode and a field-demo enquiry flow.',
    metric: '3D',
    metricLabel: 'interactive drone model',
    href: 'https://sense-image.vercel.app/',
    github: 'https://github.com/ahmedthousifgit571/senseImage',
    domain: 'sense-image.vercel.app',
    cta: 'Visit live site',
    ctaShort: 'Visit',
    image: '/works/senseimage.webp',
    palette: ['#2c4a6b', '#142335', '#f0c28a'],
    accent: '#4d7aa8',
  },
  {
    title: '18th Avenue',
    poster: '18TH AVENUE',
    year: '2026',
    niche: 'Architecture business website',
    pills: ['Next.js', 'GSAP', 'Three.js'],
    impact: 'A cinematic site for a residential development in Bandar Seri Begawan, Brunei, with full-bleed film, a pinned 3D image intro and an interactive residences picker.',
    metric: '3D',
    metricLabel: 'residences picker',
    href: 'https://18thavenue.com.bn',
    github: 'https://github.com/ahmedthousifgit571/18th-avenue',
    domain: '18thavenue.com.bn',
    cta: 'Visit live site',
    ctaShort: 'Visit',
    image: '/works/avenue18.webp',
    palette: ['#314759', '#1b2a36', '#a68150'],
    accent: '#5d86a3',
  },
  {
    title: 'Faizura Trading',
    poster: 'FAIZURA',
    year: '2026',
    niche: 'Fintech software',
    pills: ['Next.js', 'Live FX rates', 'Admin panel'],
    impact: 'Money exchange software for Singapore: live rates, a scroll-driven brand story and an admin panel where the team manages rates and content.',
    metric: 'Live',
    metricLabel: 'exchange rates',
    href: 'https://faizura-trading.vercel.app/',
    domain: 'faizura-trading.vercel.app',
    cta: 'Visit live site',
    ctaShort: 'Visit',
    image: '/works/faizura.webp',
    palette: ['#2a5cff', '#0d1f7c', '#38bdf8'],
    accent: '#4d7bff',
  },
  {
    title: 'Lourtex',
    poster: 'LOURTEX',
    year: '2026',
    niche: 'Website for a blinds business',
    pills: ['Next.js', 'GSAP', 'Lenis'],
    impact: 'A showroom you scroll through for a blinds, shutters and pergolas business in Bangalore, opening on a curtain visitors draw back to let the light in.',
    metric: '8',
    metricLabel: 'product lines, from roller blinds to pergolas',
    href: 'https://www.lourtex.com',
    domain: 'lourtex.com',
    cta: 'Visit live site',
    ctaShort: 'Visit',
    image: '/works/lourtex.webp',
    palette: ['#0f8f96', '#0b4a57', '#e0b67c'],
    accent: '#2cc7cc',
  },
  {
    title: 'Brunel Steel',
    poster: 'BRUNEL',
    year: '2026',
    niche: 'CRM for a steel business',
    pills: ['React', 'FastAPI', 'MongoDB', 'AWS'],
    impact: 'Enquiries, lead sources, activity logs and every page of the site run from one admin, for a UK steel buildings contractor.',
    metric: '24',
    metricLabel: 'admin modules',
    href: 'https://www.brunelsteelbuildings.co.uk',
    domain: 'brunelsteelbuildings.co.uk',
    cta: 'Visit live site',
    ctaShort: 'Visit',
    image: '/works/brunel.webp',
    palette: ['#3f83b3', '#173655', '#a3c8e2'],
    accent: '#62abd9',
  },
  {
    title: 'School Management App',
    poster: 'SCHOOL',
    year: '2026',
    niche: 'CRM for schools',
    pills: ['Next.js', 'Express', 'PostgreSQL'],
    impact: 'Admissions, attendance, fees, exams, transport and parent messages in one dashboard, with a tailored view for each role.',
    metric: '5',
    metricLabel: 'roles, from super admin to parent',
    href: 'https://school-management-app-mauve.vercel.app',
    domain: 'school-management-app-mauve.vercel.app',
    cta: 'Visit live app',
    ctaShort: 'Visit',
    image: '/works/school.webp',
    palette: ['#f472b6', '#b4237a', '#facc15'],
    accent: '#f78cc4',
  },
  {
    title: 'Jobzinda',
    poster: 'JOBZINDA',
    year: '2024',
    niche: 'Freelance marketplace app',
    pills: ['Flutter', 'Node.js', 'MongoDB'],
    impact: 'Freelancers find work and each other in their own locality, chat in real time and get hired, while businesses post ads and find talent nearby.',
    metric: '4.9★',
    metricLabel: '274 reviews on Google Play',
    href: 'https://play.google.com/store/apps/details?id=com.jobZinda.customers',
    domain: 'Google Play',
    cta: 'Get it on Google Play',
    ctaShort: 'Get the app',
    image: '/works/jobzinda.webp',
    palette: ['#7c3aed', '#3b1590', '#a78bfa'],
    accent: '#9a6bff',
  },
  {
    title: 'Project Hulk',
    poster: 'HULK',
    year: '2026',
    niche: 'Fitness coach website',
    pills: ['Next.js', 'GSAP', 'Lenis'],
    impact: 'A bold site for an online fitness coach, built around a cinematic flythrough that plays as you scroll and an honest before-and-after story.',
    metric: '300',
    metricLabel: 'frames scrubbed on scroll',
    href: 'https://www.project-hulk.com',
    domain: 'project-hulk.com',
    cta: 'Visit live site',
    ctaShort: 'Visit',
    image: '/works/hulk.webp',
    palette: ['#a3e635', '#2f5a10', '#16a34a'],
    accent: '#b9f53f',
  },
  {
    title: 'Atelier',
    poster: 'ATELIER',
    year: '2026',
    niche: 'Architecture firm web app',
    pills: ['Next.js', 'GSAP', 'Canvas'],
    impact: 'Two scroll-driven flythroughs carry visitors from foundation to roof and then through the interiors, with drafting-sheet details in between.',
    metric: '2',
    metricLabel: 'cinematic flythroughs',
    href: 'https://www.srripositivebuilders.com',
    domain: 'srripositivebuilders.com',
    cta: 'Visit live site',
    ctaShort: 'Visit',
    image: '/works/atelier.webp',
    palette: ['#c98f4f', '#5f3b1d', '#e6c99f'],
    accent: '#e2ac6c',
  },
  {
    title: 'Btech Tutor',
    poster: 'BTECH TUTOR',
    year: '2026',
    niche: 'Education platform',
    pills: ['Next.js', 'PostgreSQL', 'Prisma'],
    impact: 'GATE coaching and KTU subject pages for engineering students in Kerala, with mock tests, past papers, enquiries and a protected admin dashboard.',
    metric: '3',
    metricLabel: 'GATE branches, plus 2 KTU schemes',
    href: 'https://www.btechtutor.com',
    domain: 'btechtutor.com',
    cta: 'Visit live site',
    ctaShort: 'Visit',
    image: '/works/btech.webp',
    palette: ['#f97316', '#8f2d0b', '#fbbf24'],
    accent: '#ff8a3d',
  },
];

// Sample data: the people, dates and chat below illustrate how we work and aren't real clients.
export const whyUs = {
  kicker: 'Why choose us',
  heading: 'A full-stack studio that designs and builds your product',
  body: 'Designers and engineers on one team, weekly reviews, and one point of contact from the first call to launch.',
  sync: {
    title: 'Weekly syncs',
    body: 'Every week ends with a review call, a working build and a plain-English note on what changed.',
    label: 'Next calls',
    month: { blanks: 3, days: 31, today: 7 },
    calls: [
      {
        day: 9,
        person: { name: 'Maya Chen', look: 'maya' },
        slots: [
          { time: '8:30 AM', title: 'Kickoff call with', withPerson: true },
          { time: '10 AM', title: 'Scope workshop' },
        ],
      },
      {
        day: 23,
        person: { name: 'Omar Haddad', look: 'omar' },
        slots: [
          { time: '10:30 AM', title: 'Design review with', withPerson: true },
          { time: '2 PM', title: 'Wireframes walkthrough' },
        ],
      },
      {
        day: 27,
        person: { name: 'Lena Fischer', look: 'lena' },
        slots: [
          { time: '11 AM', title: 'Sprint demo with', withPerson: true },
          { time: '5 PM', title: 'n8n workflow handover' },
        ],
      },
    ],
  },
  chat: {
    label: 'Real-time collaboration',
    client: 'Maya',
    messages: [
      { from: 'client', text: 'Hey!' },
      { from: 'client', text: 'We need a payments app for our customers. Very data-heavy' },
      { from: 'studio', text: 'Hi Maya!' },
      { from: 'studio', text: "We've shipped fintech software before. What's the compliance situation?" },
    ],
  },
  timeline: {
    title: 'Timeline & Process',
    team: 'One senior team',
    weeks: 8,
    phases: [
      { name: 'Discovery', from: 1, to: 2, note: 'Workflows mapped, scope agreed' },
      { name: 'UX Design', from: 2, to: 3, note: 'Flows and wireframes' },
      { name: 'UI Design', from: 3, to: 4, note: 'Screens and design system' },
      { name: 'Development', from: 4, to: 7, note: 'Next.js or Flutter, demoed weekly' },
      { name: 'Launch', from: 7, to: 8, note: 'QA, release and handover' },
    ],
  },
} as const;

export const principles = [
  {
    title: 'Workflows First',
    body: 'We map how your team and customers actually work before a single screen gets drawn.',
  },
  {
    title: 'One Team Designs & Builds',
    body: 'The people who design your product also ship it, so nothing gets lost in a handoff.',
  },
  {
    title: 'Zero-Lag Performance',
    body: 'Core Web Vitals and frame budgets are requirements from day one, not a last-week audit.',
  },
  {
    title: 'Automated Scalability',
    body: 'CI, tests and n8n automations take repetitive work off the table as you grow.',
  },
  {
    title: 'Transparent Weekly Ship Cycles',
    body: 'Every week ends with a working build and a plain-English note on what changed and why.',
  },
  {
    title: 'Direct Engineering Access',
    body: 'Talk to the person writing the code. There is no account manager in the middle.',
  },
];

// `tone` is the brightness range each photo prints across, so all three faces read evenly as halftones.
export const team = {
  heading: "The people you'll actually talk to",
  intro: 'Say hello to Ahmed, Aman and Asif. No account managers and no handoffs: the three of us take your product from the first call to launch.',
  marquee: 'MEET THE TEAM',
  members: [
    {
      name: 'Ahmed',
      role: 'Product Developer',
      line: 'Designs and builds the product, from the first screen to the last deploy.',
      image: '/team/ahmed.webp',
      tone: [0.07, 0.6],
    },
    {
      name: 'Aman',
      role: 'Marketing Lead',
      line: 'Shapes the story and gets it in front of the people it was built for.',
      image: '/team/aman.webp',
      tone: [0.1, 0.74],
    },
    {
      name: 'Asif',
      role: 'Business Developer',
      line: 'Your first call. Scopes the work and keeps everything moving.',
      image: '/team/asif.webp',
      tone: [0.09, 0.68],
    },
  ],
} as const;

export const scopes = [
  { id: 'web', label: 'Web App', low: 6000, high: 12000, weeks: 6 },
  { id: 'mobile', label: 'Mobile App', low: 8000, high: 15000, weeks: 8 },
  { id: 'ai', label: 'AI Automation', low: 3000, high: 8000, weeks: 3 },
  { id: 'uiux', label: 'UI/UX', low: 3000, high: 7000, weeks: 3 },
  { id: 'brand', label: 'Branding', low: 2000, high: 5000, weeks: 2 },
] as const;

export type ScopeId = (typeof scopes)[number]['id'];

export const scopeSizes = [
  { id: 'lean', label: 'Lean', multiplier: 0.8 },
  { id: 'standard', label: 'Standard', multiplier: 1 },
  { id: 'complex', label: 'Complex', multiplier: 1.6 },
] as const;

export const scopeTimelines = [
  { id: 'flexible', label: 'Flexible', multiplier: 0.95, weeks: 1.25 },
  { id: 'standard', label: 'Standard', multiplier: 1, weeks: 1 },
  { id: 'rush', label: 'Rush', multiplier: 1.25, weeks: 0.75 },
] as const;

export const pricingTiers: {
  id: string;
  name: string;
  price: string;
  cadence: string;
  summary: string;
  features: { text: string; scope?: ScopeId }[];
  cta: string;
}[] = [
  {
    id: 'sprint',
    name: 'MVP & Launch Sprint',
    price: '$5k',
    cadence: 'from, fixed scope',
    summary: 'One focused product or automation, designed and shipped in weeks.',
    features: [
      { text: 'Marketing site or web MVP', scope: 'web' },
      { text: 'Flutter MVP in 6–8 weeks', scope: 'mobile' },
      { text: 'Core UX flows and UI kit', scope: 'uiux' },
      { text: 'One n8n automation included', scope: 'ai' },
      { text: 'Launch checklist and handover' },
    ],
    cta: 'Start a sprint',
  },
  {
    id: 'partner',
    name: 'Dedicated Full-Stack & Design Partner',
    price: '$6k',
    cadence: 'from, per month',
    summary: 'A senior design and engineering team working in your product every week.',
    features: [
      { text: 'Continuous product design', scope: 'uiux' },
      { text: 'Next.js and API engineering', scope: 'web' },
      { text: 'Flutter releases for iOS and Android', scope: 'mobile' },
      { text: 'Automations and AI features', scope: 'ai' },
      { text: 'Brand and commercial assets', scope: 'brand' },
      { text: 'Weekly ship cycle, direct Slack access' },
    ],
    cta: 'Book a partner call',
  },
  {
    id: 'enterprise',
    name: 'Custom Enterprise & AI Infrastructure',
    price: 'Custom',
    cadence: 'from $15k, scoped together',
    summary: 'Agents, integrations and platforms that sit inside how your company runs.',
    features: [
      { text: 'Custom LLM workflows and agents', scope: 'ai' },
      { text: 'CRM, ERP and internal tool integrations', scope: 'web' },
      { text: 'Design systems across teams', scope: 'uiux' },
      { text: 'Multi-brand and rollout support', scope: 'brand' },
      { text: 'Security review and SLAs' },
    ],
    cta: 'Talk architecture',
  },
];

export const briefNeeds = ['Web App', 'Mobile App', 'AI Automation', 'UI/UX'];
export const briefBudgets = ['< $5k', '$5k–$15k', '$15k+'];

export const clocks = [
  { city: 'London', country: 'UK', timeZone: 'Europe/London' },
  { city: 'New York', country: 'USA', timeZone: 'America/New_York' },
  { city: 'Dubai', country: 'UAE', timeZone: 'Asia/Dubai' },
  { city: 'Mumbai', country: 'India', timeZone: 'Asia/Kolkata' },
];

export const footerLinks = {
  pages: [
    { label: 'Services', href: '#services' },
    { label: 'Works', href: '#works' },
    { label: 'Process', href: '#process' },
    { label: 'Team', href: '#team' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Contact', href: '#contact' },
  ],
  services: [
    { label: 'Web Development', index: 1 },
    { label: 'Mobile Apps', index: 2 },
    { label: 'AI Automations', index: 3 },
    { label: 'n8n Workflows', index: 3 },
    { label: 'UI/UX Design', index: 0 },
    { label: 'Branding', index: 4 },
  ],
};
