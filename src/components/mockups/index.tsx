import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BatteryFull,
  Bell,
  Bot,
  ChartLine,
  Check,
  CreditCard,
  Database,
  FileText,
  Gauge,
  GitBranch,
  Globe,
  House,
  LayoutDashboard,
  Leaf,
  Mail,
  MessageSquare,
  Plus,
  QrCode,
  Search,
  Send,
  Settings,
  Signal,
  Sparkles,
  Users,
  Wallet,
  Webhook,
  Wifi,
  Workflow,
  Zap,
} from 'lucide-react';
import type { MockKey } from '@/content/site';

// Hand-built product screens. They stand in for video and photography, so everything here is
// decorative and rendered inside an aria-hidden ScaledFrame.

export const MOCK_SIZE: Record<MockKey, { w: number; h: number }> = {
  dashboard: { w: 1000, h: 640 },
  site: { w: 1000, h: 640 },
  phone: { w: 320, h: 660 },
  flow: { w: 1000, h: 640 },
  brand: { w: 1000, h: 640 },
  audit: { w: 1000, h: 640 },
  agent: { w: 620, h: 520 },
};

function smoothPath(values: number[], w: number, h: number) {
  const step = w / (values.length - 1);
  const points = values.map((v, i) => [i * step, h - v * h] as const);

  return points.reduce((d, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = points[i - 1];
    const cx = (px + x) / 2;
    return `${d} C${cx} ${py} ${cx} ${y} ${x} ${y}`;
  }, '');
}

const usage = [0.22, 0.3, 0.26, 0.42, 0.38, 0.55, 0.5, 0.66, 0.6, 0.78, 0.72, 0.9];
const usagePrev = [0.16, 0.18, 0.24, 0.22, 0.3, 0.28, 0.36, 0.34, 0.42, 0.4, 0.46, 0.5];

export function DashboardMock() {
  const line = smoothPath(usage, 470, 150);
  const prev = smoothPath(usagePrev, 470, 150);

  return (
    <div className="flex h-full w-full overflow-hidden rounded-[20px] bg-[#f3f3f7] font-sans text-[#111114]">
      <aside className="flex w-49 shrink-0 flex-col border-r border-black/5 bg-white p-4">
        <div className="mb-5 flex items-center gap-2 text-[15px] font-semibold">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-electric to-ultra text-white">
            <Sparkles size={15} />
          </span>
          Quantum
        </div>
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-black/4 px-2.5 py-2 text-[12px] text-black/45">
          <Search size={13} /> Search
        </div>
        {[
          { icon: LayoutDashboard, label: 'Overview', active: true },
          { icon: Bot, label: 'Agents' },
          { icon: Workflow, label: 'Workflows' },
          { icon: Database, label: 'Datasets' },
          { icon: Users, label: 'Team' },
          { icon: Settings, label: 'Settings' },
        ].map(({ icon: Icon, label, active }) => (
          <div
            key={label}
            className={`mb-1 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] ${
              active ? 'bg-[#111114] font-medium text-white' : 'text-black/60'
            }`}
          >
            <Icon size={15} /> {label}
          </div>
        ))}
        <div className="mt-auto rounded-xl bg-gradient-to-br from-electric to-ultra p-3 text-white">
          <p className="text-[12px] font-semibold">Usage this month</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/25">
            <div className="h-full w-[72%] rounded-full bg-white" />
          </div>
          <p className="mt-2 text-[11px] text-white/75">72% of 5M calls</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[12px] text-black/45">Good morning, Ahmed</p>
            <p className="text-[21px] font-semibold tracking-tight">Model operations</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-black/55 shadow-sm">
              <Bell size={15} />
            </span>
            <span className="flex items-center gap-1.5 rounded-lg bg-[#111114] px-3.5 py-2 text-[12px] font-medium text-white">
              <Plus size={14} /> New agent
            </span>
          </div>
        </div>

        <div className="mb-3 grid grid-cols-4 gap-3">
          {[
            { label: 'Inference calls', value: '2.41M', delta: '+18.2%' },
            { label: 'Avg. latency', value: '184ms', delta: '-32ms' },
            { label: 'Cost per 1k', value: '$0.42', delta: '-11.4%' },
            { label: 'Accuracy', value: '98.2%', delta: '+1.6%' },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-xl bg-white p-3 shadow-sm">
              <p className="text-[11px] text-black/50">{kpi.label}</p>
              <p className="mt-1 text-[21px] font-semibold tracking-tight">{kpi.value}</p>
              <p className="mt-0.5 text-[11px] font-medium text-emerald-600">{kpi.delta}</p>
            </div>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_236px] gap-3">
          <div className="flex min-h-0 flex-col gap-3">
            <div className="rounded-xl bg-white p-3.5 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[13px] font-semibold">Requests over time</p>
                <div className="flex gap-3 text-[11px] text-black/50">
                  <span className="flex items-center gap-1.5">
                    <i className="h-2 w-2 rounded-full bg-electric" /> This year
                  </span>
                  <span className="flex items-center gap-1.5">
                    <i className="h-2 w-2 rounded-full bg-black/20" /> Last year
                  </span>
                </div>
              </div>
              <svg viewBox="0 0 470 150" className="h-35 w-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="dashArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#6366f1" stopOpacity="0.35" />
                    <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[30, 70, 110].map((y) => (
                  <line key={y} x1="0" x2="470" y1={y} y2={y} stroke="#00000010" />
                ))}
                <path d={`${line} L470 150 L0 150 Z`} fill="url(#dashArea)" />
                <path d={prev} fill="none" stroke="#00000030" strokeWidth="1.5" strokeDasharray="4 4" />
                <path d={line} fill="none" stroke="#6366f1" strokeWidth="2.5" />
                <circle cx="470" cy={150 - 0.9 * 150} r="4" fill="#6366f1" />
              </svg>
            </div>
            <div className="flex-1 overflow-hidden rounded-xl bg-white p-3.5 shadow-sm">
              <p className="mb-2 text-[13px] font-semibold">Recent runs</p>
              {[
                { name: 'Invoice extraction', state: 'Passed', ms: '142ms' },
                { name: 'Lead scoring v3', state: 'Passed', ms: '208ms' },
                { name: 'Support triage', state: 'Review', ms: '176ms' },
              ].map((run) => (
                <div
                  key={run.name}
                  className="flex items-center justify-between border-t border-black/5 py-1.5 text-[12px]"
                >
                  <span>{run.name}</span>
                  <span className="flex items-center gap-4">
                    <span className="text-black/45">{run.ms}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        run.state === 'Passed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {run.state}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col rounded-xl bg-white p-3.5 shadow-sm">
            <p className="text-[13px] font-semibold">Ask Quantum</p>
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <span className="mb-2.5 grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-electric via-ultra to-pink-400 text-white">
                <Sparkles size={20} />
              </span>
              <p className="text-[14px] font-semibold">How can I help today?</p>
              <p className="mt-1 text-[11px] text-black/45">Your models, runs and costs in one chat</p>
            </div>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {['Why did costs rise?', 'Summarise runs'].map((chip) => (
                <span key={chip} className="rounded-full bg-black/5 px-2.5 py-1 text-[10px] text-black/65">
                  {chip}
                </span>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-lg border border-black/10 px-2.5 py-2 text-[11px] text-black/40">
              Ask anything
              <span className="grid h-5 w-5 place-items-center rounded-full bg-electric text-white">
                <ArrowUpRight size={12} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const flowNodes = [
  { id: 'hook', x: 36, y: 232, icon: Webhook, tint: '#f97316', title: 'CRM Webhook', meta: 'New deal created' },
  { id: 'agent', x: 286, y: 200, icon: Bot, tint: '#a855f7', title: 'AI Agent', meta: 'Score & enrich lead', wide: true },
  { id: 'route', x: 552, y: 232, icon: GitBranch, tint: '#6366f1', title: 'Router', meta: 'Score above 80?' },
  { id: 'slack', x: 776, y: 84, icon: MessageSquare, tint: '#10b981', title: 'Notify sales', meta: 'Slack #deals' },
  { id: 'mail', x: 776, y: 232, icon: Mail, tint: '#38bdf8', title: 'Send follow-up', meta: 'Gmail draft' },
  { id: 'sheet', x: 776, y: 380, icon: Database, tint: '#eab308', title: 'Update CRM', meta: 'HubSpot deal' },
];

const flowEdges = [
  'M210 272 C248 272 248 272 286 272',
  'M500 272 C526 272 526 272 552 272',
  'M726 272 C750 272 750 124 776 124',
  'M726 272 C750 272 750 272 776 272',
  'M726 272 C750 272 750 420 776 420',
];

export function FlowMock() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-[#101014] font-sans text-white">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.13) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />
      <div className="relative flex h-13 items-center justify-between border-b border-white/10 bg-[#16161b] px-5">
        <div className="flex items-center gap-2.5 text-[13px] font-medium">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-gradient-to-br from-orange-500 to-pink-500">
            <Workflow size={13} />
          </span>
          Lead routing
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-400">Active</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-white/50">
          <span>Last run 12s ago</span>
          <span className="flex items-center gap-1 rounded-md bg-[#f97316] px-2.5 py-1.5 font-medium text-white">
            <Zap size={12} /> Execute
          </span>
        </div>
      </div>

      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 640">
        <g transform="translate(0 0)" fill="none">
          {flowEdges.map((d) => (
            <g key={d}>
              <path d={d} stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
              <path d={d} stroke="#c4b5fd" strokeWidth="2" className="flow-dash" />
            </g>
          ))}
        </g>
      </svg>

      {flowNodes.map(({ id, x, y, icon: Icon, tint, title, meta, wide }) => (
        <div
          key={id}
          className="absolute rounded-2xl border border-white/10 bg-[#1b1b21] p-3 shadow-2xl shadow-black/50"
          style={{ left: x, top: y, width: wide ? 214 : 174 }}
        >
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: `${tint}26`, color: tint }}>
              <Icon size={19} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold">{title}</p>
              <p className="truncate text-[11px] text-white/50">{meta}</p>
            </div>
          </div>
          {wide ? (
            <div className="mt-2.5 space-y-1.5 rounded-lg bg-black/30 p-2 text-[10px] text-white/60">
              <p className="flex justify-between">
                <span>Model</span> <span className="text-white/85">gpt-4o-mini</span>
              </p>
              <p className="flex justify-between">
                <span>Tools</span> <span className="text-white/85">CRM, Search</span>
              </p>
            </div>
          ) : null}
          <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-[#101014]">
            <Check size={12} strokeWidth={3} />
          </span>
        </div>
      ))}

      <div className="absolute inset-x-5 bottom-5 flex items-center justify-between rounded-xl border border-white/10 bg-[#16161b]/90 px-4 py-3 text-[11px]">
        <span className="flex items-center gap-2 text-white/70">
          <i className="pulse-dot block h-2 w-2 rounded-full bg-live" /> 6 of 6 nodes succeeded
        </span>
        <span className="text-white/45">1,284 executions today</span>
        <span className="font-medium text-[#c4b5fd]">99.8% success</span>
      </div>
    </div>
  );
}

const walletBars = [0.42, 0.68, 0.5, 0.86, 0.6, 0.74, 0.94];

export function PhoneMock({ variant = 'wallet' }: { variant?: 'wallet' | 'insights' | 'cards' }) {
  const dark = variant !== 'insights';

  return (
    <div className="h-full w-full rounded-[46px] bg-[#0b0b0d] p-2.25 shadow-2xl">
      <div
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-[38px] font-sans ${
          dark ? 'bg-[#0f1220] text-white' : 'bg-[#f4f6fb] text-[#0f1220]'
        }`}
      >
        <div className="flex items-center justify-between px-6 pt-3 text-[11px] font-semibold">
          9:41
          <span className="flex items-center gap-1">
            <Signal size={11} /> <Wifi size={11} /> <BatteryFull size={13} />
          </span>
        </div>
        <div className="absolute left-1/2 top-2 h-5.5 w-20.5 -translate-x-1/2 rounded-full bg-black" />

        {variant === 'wallet' ? (
          <div className="flex flex-1 flex-col px-4 pt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-sky-400 to-electric text-[12px] font-bold">
                  A
                </span>
                <p className="text-[12px] text-white/60">Hi, Aisha</p>
              </div>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10">
                <Bell size={14} />
              </span>
            </div>
            <p className="mt-5 text-[12px] text-white/55">Total balance</p>
            <p className="text-[34px] font-semibold tracking-tight">$24,318.40</p>
            <p className="text-[11px] font-medium text-emerald-400">+$1,204.18 this month</p>

            <div className="mt-4 grid grid-cols-4 gap-2 text-center text-[10px] text-white/70">
              {[
                { icon: ArrowUpRight, label: 'Send' },
                { icon: ArrowDownLeft, label: 'Receive' },
                { icon: ArrowLeftRight, label: 'Swap' },
                { icon: QrCode, label: 'Scan' },
              ].map(({ icon: Icon, label }) => (
                <div key={label}>
                  <span className="mx-auto mb-1.5 grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-white">
                    <Icon size={17} />
                  </span>
                  {label}
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl bg-gradient-to-br from-sky-400 via-electric to-ultra p-3.5">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                NovaPay Black <CreditCard size={15} />
              </div>
              <p className="mt-5 text-[14px] tracking-[0.16em]">•••• •••• •••• 4821</p>
            </div>

            <p className="mb-1 mt-4 text-[12px] font-semibold">Recent</p>
            {[
              { name: 'Spotify', amount: '-$11.99' },
              { name: 'Salary', amount: '+$4,200.00' },
              { name: 'Uber', amount: '-$18.40' },
            ].map((tx) => (
              <div key={tx.name} className="flex items-center justify-between border-t border-white/10 py-2 text-[12px]">
                <span className="text-white/80">{tx.name}</span>
                <span className={tx.amount.startsWith('+') ? 'text-emerald-400' : 'text-white/65'}>{tx.amount}</span>
              </div>
            ))}
          </div>
        ) : null}

        {variant === 'insights' ? (
          <div className="flex flex-1 flex-col px-4 pt-6">
            <p className="text-[12px] text-black/50">Spending</p>
            <p className="text-[30px] font-semibold tracking-tight">$3,482</p>
            <div className="mt-4 rounded-2xl bg-white p-3.5 shadow-sm">
              <div className="flex h-33 items-end justify-between gap-2">
                {walletBars.map((bar, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-t-lg ${i === 6 ? 'bg-gradient-to-t from-electric to-sky-400' : 'bg-black/10'}`}
                    style={{ height: `${bar * 100}%` }}
                  />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-black/40">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>
            </div>
            {[
              { label: 'Food & drink', value: '$842', w: '74%', color: 'bg-orange-400' },
              { label: 'Transport', value: '$316', w: '38%', color: 'bg-sky-400' },
              { label: 'Subscriptions', value: '$129', w: '22%', color: 'bg-ultra' },
            ].map((row) => (
              <div key={row.label} className="mt-3.5">
                <div className="mb-1 flex justify-between text-[12px]">
                  <span>{row.label}</span>
                  <span className="font-semibold">{row.value}</span>
                </div>
                <div className="h-1.5 rounded-full bg-black/10">
                  <div className={`h-full rounded-full ${row.color}`} style={{ width: row.w }} />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {variant === 'cards' ? (
          <div className="flex flex-1 flex-col px-4 pt-6">
            <p className="text-[21px] font-semibold tracking-tight">Your cards</p>
            {[
              { from: 'from-electric to-ultra', name: 'Personal', num: '4821' },
              { from: 'from-emerald-400 to-sky-500', name: 'Travel', num: '7730' },
              { from: 'from-orange-400 to-pink-500', name: 'Business', num: '1169' },
            ].map((card) => (
              <div key={card.num} className={`mt-3 rounded-2xl bg-gradient-to-br ${card.from} p-4`}>
                <div className="flex items-center justify-between text-[12px] font-semibold">
                  {card.name} <Wallet size={15} />
                </div>
                <p className="mt-7 text-[14px] tracking-[0.16em]">•••• •••• •••• {card.num}</p>
              </div>
            ))}
          </div>
        ) : null}

        <div
          className={`mt-auto flex items-center justify-around border-t px-4 pb-5 pt-3 ${
            dark ? 'border-white/10 text-white/45' : 'border-black/10 text-black/40'
          }`}
        >
          <House size={18} className={dark ? 'text-white' : 'text-black'} />
          <ChartLine size={18} />
          <CreditCard size={18} />
          <Settings size={18} />
        </div>
      </div>
    </div>
  );
}

function DottedGlobe() {
  const dots: { x: number; y: number; r: number; o: number }[] = [];
  for (let lat = -80; lat <= 80; lat += 10) {
    const rad = (lat * Math.PI) / 180;
    const ring = Math.cos(rad) * 170;
    const count = Math.max(6, Math.round(ring / 7));
    for (let i = 0; i < count; i += 1) {
      const lon = (i / count) * Math.PI - Math.PI / 2;
      // Fixed-precision numbers keep the server and client markup identical.
      dots.push({
        x: Number((180 + Math.sin(lon) * ring).toFixed(2)),
        y: Number((180 + Math.sin(rad) * 170).toFixed(2)),
        r: 1.6 + (i % 5 === 0 ? 1 : 0),
        o: Number((0.3 + Math.abs(Math.cos(lon)) * 0.7).toFixed(2)),
      });
    }
  }

  return (
    <svg viewBox="0 0 360 360" className="h-full w-full">
      {dots.map((dot, i) => (
        <circle key={i} cx={dot.x} cy={dot.y} r={dot.r} fill="#d9f99d" opacity={dot.o} />
      ))}
    </svg>
  );
}

export function SiteMock() {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-[#0d2118] font-sans text-white">
      <div className="flex h-10 shrink-0 items-center gap-3 bg-[#12140f] px-4">
        <span className="flex gap-1.5">
          <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto flex w-[320px] items-center justify-center gap-1.5 rounded-md bg-white/10 py-1 text-[11px] text-white/60">
          <Globe size={11} /> ecoverse.earth
        </span>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden px-9 pt-5">
        <div className="absolute -right-16 -top-3 h-125 w-125">
          <DottedGlobe />
        </div>
        <div className="relative flex items-center justify-between text-[12px]">
          <span className="flex items-center gap-2 text-[15px] font-semibold">
            <Leaf size={16} className="text-lime-300" /> EcoVerse
          </span>
          <span className="flex items-center gap-6 text-white/65">
            <span>Platform</span>
            <span>Data</span>
            <span>Impact</span>
            <span className="rounded-full bg-lime-300 px-3.5 py-1.5 font-medium text-[#0d2118]">Get access</span>
          </span>
        </div>

        <div className="relative mt-11 max-w-140">
          <span className="rounded-full border border-lime-300/30 bg-lime-300/10 px-3 py-1 text-[11px] text-lime-200">
            Now tracking 1,200+ supply chains
          </span>
          <p className="mt-4 text-[58px] font-medium leading-[1.02] tracking-[-0.035em]">
            Measure what matters to the planet
          </p>
          <p className="mt-4 max-w-105 text-[14px] leading-relaxed text-white/65">
            Emissions, suppliers and targets in one live platform, with reports your auditors will actually accept.
          </p>
          <div className="mt-5 flex items-center gap-3 text-[13px] font-medium">
            <span className="rounded-full bg-white px-5 py-2.5 text-[#0d2118]">Book a demo</span>
            <span className="flex items-center gap-1 text-white/80">
              See the data <ArrowUpRight size={14} />
            </span>
          </div>
        </div>

        <div className="relative mt-auto grid grid-cols-4 gap-3 pb-5">
          {[
            { value: '42k t', label: 'CO₂e avoided' },
            { value: '1,284', label: 'Suppliers mapped' },
            { value: '97%', label: 'Data coverage' },
            { value: '14 min', label: 'To a full report' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-white/10 bg-white/6 p-3 backdrop-blur">
              <p className="text-[22px] font-semibold tracking-tight">{stat.value}</p>
              <p className="text-[11px] text-white/55">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BrandMock() {
  return (
    <div className="grid h-full w-full grid-cols-12 grid-rows-6 gap-3 overflow-hidden rounded-[20px] bg-[#101014] p-3 font-sans">
      <div className="col-span-5 row-span-4 flex flex-col justify-between rounded-2xl bg-[#5b43f1] p-6 text-white">
        <p className="text-[12px] font-medium opacity-80">Primary mark</p>
        <svg viewBox="0 0 120 120" className="mx-auto h-37.5 w-37.5" fill="currentColor">
          <path d="M10 10H52L78 74V10H110V110H68L42 46V110H10Z" />
        </svg>
        <p className="text-[34px] font-semibold tracking-[-0.03em]">Nordlys</p>
      </div>
      <div className="col-span-4 row-span-3 flex overflow-hidden rounded-2xl">
        {['#c8ff3e', '#5b43f1', '#f4f1ff', '#111114', '#ff6b3d'].map((color) => (
          <div key={color} className="flex flex-1 items-end p-2 text-[9px] font-medium" style={{ background: color }}>
            <span className={color === '#111114' || color === '#5b43f1' ? 'text-white/80' : 'text-black/70'}>{color}</span>
          </div>
        ))}
      </div>
      <div className="col-span-3 row-span-3 grid place-items-center rounded-2xl bg-[#c8ff3e] text-[#111114]">
        <p className="text-[92px] font-semibold leading-none tracking-tighter">Aa</p>
      </div>
      <div className="col-span-4 row-span-3 overflow-hidden rounded-2xl bg-[#f4f1ff] p-5 text-[#111114]">
        <p className="text-[11px] font-medium text-black/50">Typeface</p>
        <p className="mt-2 text-[30px] font-semibold leading-[1.05] tracking-[-0.03em]">Clear on every screen</p>
        <p className="mt-3 text-[11px] leading-relaxed text-black/55">
          ABCDEFGHIJKLM
          <br />
          nopqrstuvwxyz 0123456789
        </p>
      </div>
      <div className="col-span-3 row-span-3 overflow-hidden rounded-2xl bg-[#ff6b3d]">
        <svg viewBox="0 0 150 150" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          {[0, 1, 2, 3, 4].map((row) =>
            [0, 1, 2, 3, 4].map((col) => (
              <circle
                key={`${row}-${col}`}
                cx={15 + col * 30}
                cy={15 + row * 30}
                r={(row + col) % 2 === 0 ? 12 : 5}
                fill={(row + col) % 2 === 0 ? '#111114' : '#fff'}
              />
            )),
          )}
        </svg>
      </div>
      <div className="col-span-5 row-span-2 flex items-center justify-between rounded-2xl bg-[#c8ff3e] px-6 text-[#111114]">
        <p className="text-[25px] font-semibold tracking-[-0.03em]">Launch day kit</p>
        <span className="grid h-11 w-11 place-items-center rounded-full bg-[#111114] text-[#c8ff3e]">
          <ArrowUpRight size={20} />
        </span>
      </div>
    </div>
  );
}

function ScoreGauge({ value, label }: { value: number; label: string }) {
  const circumference = 2 * Math.PI * 34;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 84 84" className="h-21 w-21 -rotate-90">
        <circle cx="42" cy="42" r="34" fill="none" stroke="rgba(16,185,129,0.15)" strokeWidth="6" />
        <circle
          cx="42"
          cy="42"
          r="34"
          fill="none"
          stroke="#10b981"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
        />
      </svg>
      <p className="-mt-14.5 mb-7.5 text-[23px] font-semibold text-emerald-400">{value}</p>
      <p className="text-[11px] text-white/60">{label}</p>
    </div>
  );
}

export function AuditMock() {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-[#111114] p-6 font-sans text-white">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Gauge size={18} />
          </span>
          <div>
            <p className="text-[15px] font-semibold">Performance audit</p>
            <p className="text-[11px] text-white/50">nexusstudio.dev / checkout</p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] text-emerald-400">Passing</span>
      </div>

      <div className="mb-4 grid grid-cols-4 rounded-2xl border border-white/10 bg-white/3 py-5">
        <ScoreGauge value={98} label="Performance" />
        <ScoreGauge value={100} label="Accessibility" />
        <ScoreGauge value={96} label="Best practices" />
        <ScoreGauge value={100} label="SEO" />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1fr_1.15fr] gap-4">
        <div className="rounded-2xl border border-white/10 bg-white/3 p-4">
          <p className="mb-3 text-[13px] font-semibold">Core Web Vitals</p>
          {[
            { label: 'LCP', value: '1.1s', w: '26%' },
            { label: 'INP', value: '88ms', w: '18%' },
            { label: 'CLS', value: '0.01', w: '8%' },
          ].map((vital) => (
            <div key={vital.label} className="mb-3">
              <div className="mb-1.5 flex justify-between text-[12px]">
                <span className="text-white/60">{vital.label}</span>
                <span className="font-semibold text-emerald-400">{vital.value}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: vital.w }} />
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/3 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[13px] font-semibold">Checkout funnel</p>
            <span className="flex items-center gap-1 text-[11px] text-white/50">
              <Activity size={12} /> Before / after
            </span>
          </div>
          {[
            { label: 'Landing', a: '100%', b: '100%' },
            { label: 'Pricing', a: '58%', b: '74%' },
            { label: 'Details', a: '31%', b: '55%' },
            { label: 'Paid', a: '12%', b: '29%' },
          ].map((row) => (
            <div key={row.label} className="mb-2.5 grid grid-cols-[56px_1fr] items-center gap-2 text-[11px]">
              <span className="text-white/60">{row.label}</span>
              <div className="space-y-1">
                <div className="h-1.5 rounded-full bg-white/20" style={{ width: row.a }} />
                <div className="h-1.5 rounded-full bg-gradient-to-r from-electric to-ultra" style={{ width: row.b }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AgentMock() {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-[#16161b] font-sans text-white">
      <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-electric to-ultra">
          <Bot size={16} />
        </span>
        <div>
          <p className="text-[13px] font-semibold">Ops Agent</p>
          <p className="flex items-center gap-1.5 text-[10px] text-white/50">
            <i className="block h-1.5 w-1.5 rounded-full bg-live" /> Online, 3 tools connected
          </p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4 text-[12px]">
        <p className="ml-auto max-w-[76%] rounded-2xl rounded-br-md bg-electric px-3.5 py-2.5">
          Which overdue invoices should I chase first?
        </p>
        <div className="flex flex-wrap gap-1.5 text-[10px]">
          {[
            { icon: Database, label: 'Queried billing DB' },
            { icon: FileText, label: 'Read 42 invoices' },
            { icon: Sparkles, label: 'Ranked by risk' },
          ].map(({ icon: Icon, label }) => (
            <span key={label} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-white/65">
              <Icon size={11} /> {label}
            </span>
          ))}
        </div>
        <div className="max-w-[86%] rounded-2xl rounded-bl-md bg-white/[0.07] px-3.5 py-2.5 leading-relaxed text-white/90">
          Three accounts make up 71% of the overdue balance. I drafted a follow-up for each and queued them for your
          approval.
          <div className="mt-2 space-y-1.5">
            {[
              { name: 'Halden Logistics', amount: '$18,400' },
              { name: 'Brightwater Co.', amount: '$9,250' },
            ].map((row) => (
              <div key={row.name} className="flex items-center justify-between rounded-lg bg-black/25 px-2.5 py-1.5 text-[11px]">
                <span>{row.name}</span>
                <span className="font-semibold text-[#c4b5fd]">{row.amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="m-3 mt-0 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-[11px] text-white/40">
        Message Ops Agent
        <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-black">
          <Send size={12} />
        </span>
      </div>
    </div>
  );
}

export function Mock({ name }: { name: MockKey }) {
  switch (name) {
    case 'dashboard':
      return <DashboardMock />;
    case 'site':
      return <SiteMock />;
    case 'phone':
      return <PhoneMock />;
    case 'flow':
      return <FlowMock />;
    case 'brand':
      return <BrandMock />;
    case 'audit':
      return <AuditMock />;
    case 'agent':
      return <AgentMock />;
  }
}
