import { studio } from '@/content/site';

export default function Avatar({ className = '', dotClassName = '' }: { className?: string; dotClassName?: string }) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a 2KB local avatar has nothing to gain from the image optimizer */}
      <img
        src={studio.contact.avatar}
        alt={`${studio.contact.name}, ${studio.contact.role}`}
        className="h-full w-full rounded-[28%] object-cover"
        width={56}
        height={56}
      />
      <span
        className={`pulse-dot absolute -right-0.5 -top-0.5 block h-2.5 w-2.5 rounded-full bg-live ring-2 ring-white ${dotClassName}`}
        aria-hidden="true"
      />
    </span>
  );
}
