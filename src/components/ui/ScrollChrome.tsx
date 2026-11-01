'use client';

import { useState } from 'react';
import { useLenis } from 'lenis/react';
import { ArrowUp } from 'lucide-react';

// The soft blur along the bottom of the viewport, plus the back-to-top control.
export default function ScrollChrome() {
  const [visible, setVisible] = useState(false);

  const lenis = useLenis(({ scroll }) => {
    setVisible(scroll > window.innerHeight * 1.9);
  });

  return (
    <>
      <div className="progressive-blur" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <button
        type="button"
        aria-label="Back to top"
        tabIndex={visible ? undefined : -1}
        onClick={() => lenis?.scrollTo(0, { duration: 1.8 })}
        className={`fixed bottom-[clamp(14px,1.4vw,24px)] right-[clamp(14px,1.4vw,24px)] z-40 grid h-[clamp(40px,3.3vw,50px)] w-[clamp(40px,3.3vw,50px)] place-items-center rounded-[10px] border border-black/10 bg-white text-ink shadow-lg transition-all duration-500 ease-expo in-[.works-live]:pointer-events-none in-[.works-live]:opacity-0 touch:h-11 touch:w-11 [@media(hover:hover)]:hover:-translate-y-1 ${
          visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
        }`}
      >
        <ArrowUp size={18} />
      </button>
    </>
  );
}
