'use client';

import { useEffect, useRef } from 'react';

// Mockups are authored at a fixed pixel size and scaled to whatever box they land in.
export default function ScaledFrame({
  width,
  height,
  className = '',
  children,
}: {
  width: number;
  height: number;
  className?: string;
  children: React.ReactNode;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const apply = () => {
      inner.style.transform = `scale(${outer.clientWidth / width})`;
    };
    apply();

    const observer = new ResizeObserver(apply);
    observer.observe(outer);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div
      ref={outerRef}
      className={`relative overflow-hidden ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
      aria-hidden="true"
    >
      <div ref={innerRef} className="absolute left-0 top-0 origin-top-left" style={{ width, height }}>
        {children}
      </div>
    </div>
  );
}
