'use client';

import { useRef } from 'react';
import { animate, svg as animeSvg } from 'animejs';
import { FINE_POINTER, gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Normalises the pointer to -1..1 around an element; every mascot looks at it through this.
export function lookAt(el: Element, x: number, y: number) {
  const rect = el.getBoundingClientRect();
  const dx = x - (rect.left + rect.width / 2);
  const dy = y - (rect.top + rect.height / 2);
  const reach = Math.max(window.innerWidth, window.innerHeight) * 0.42;
  return { nx: clamp(dx / reach, -1, 1), ny: clamp(dy / reach, -1, 1) };
}

/* The glowing core that replaces the U in NEXUS: a U-shaped reactor with an orb held in its cradle. */
const CORE_U =
  'M6 14Q6 4 16 4H38Q46 4 46 14V232Q46 262 65 262Q84 262 84 232V14Q84 4 92 4H114Q124 4 124 14V250C124 290 98 316 65 316C32 316 6 290 6 250Z';

export function CoreGlyph() {
  const rootRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const spinA = gsap.to('[data-ring="a"]', { rotation: 360, svgOrigin: '65 128', duration: 14, ease: 'none', repeat: -1 });
        const spinB = gsap.to('[data-ring="b"]', { rotation: -360, svgOrigin: '65 128', duration: 24, ease: 'none', repeat: -1 });

        gsap.to('[data-orb-float]', { y: -7, duration: 2.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to('[data-core-pulse]', { scale: 1.2, svgOrigin: '65 128', opacity: 0.62, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to('[data-beam]', { opacity: 0.95, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });

        const orbX = gsap.quickTo('[data-orb]', 'x', { duration: 0.8, ease: 'power3' });
        const orbY = gsap.quickTo('[data-orb]', 'y', { duration: 0.8, ease: 'power3' });
        const irisX = gsap.quickTo('[data-iris]', 'x', { duration: 0.35, ease: 'power3' });
        const irisY = gsap.quickTo('[data-iris]', 'y', { duration: 0.35, ease: 'power3' });

        const onMove = (e: PointerEvent) => {
          const { nx, ny } = lookAt(root, e.clientX, e.clientY);
          orbX(nx * 7);
          orbY(ny * 14);
          irisX(nx * 12);
          irisY(ny * 12);
        };

        const speedUp = (scale: number) => {
          gsap.to([spinA, spinB], { timeScale: scale, duration: 0.6, ease: 'power2.out', overwrite: true });
        };
        const onEnter = () => speedUp(5);
        const onLeave = () => speedUp(1);
        const onClick = () => {
          gsap.fromTo(
            '[data-shock]',
            { attr: { r: 20 }, opacity: 0.95 },
            { attr: { r: 130 }, opacity: 0, duration: 1.1, ease: 'nexus', stagger: 0.14, overwrite: true },
          );
        };

        let wander: gsap.core.Tween | null = null;
        if (window.matchMedia(FINE_POINTER).matches) {
          window.addEventListener('pointermove', onMove);
        } else {
          // Touch screens have no cursor to follow, so the eye looks around on its own, like the bot's.
          const roam = () => {
            const nx = gsap.utils.random(-0.8, 0.8);
            const ny = gsap.utils.random(-0.6, 0.6);
            orbX(nx * 7);
            orbY(ny * 14);
            irisX(nx * 12);
            irisY(ny * 12);
            wander = gsap.delayedCall(gsap.utils.random(1.1, 2.6), roam);
          };
          roam();
        }
        root.addEventListener('pointerenter', onEnter);
        root.addEventListener('pointerleave', onLeave);
        root.addEventListener('click', onClick);

        return () => {
          wander?.kill();
          window.removeEventListener('pointermove', onMove);
          root.removeEventListener('pointerenter', onEnter);
          root.removeEventListener('pointerleave', onLeave);
          root.removeEventListener('click', onClick);
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <svg
      ref={rootRef}
      viewBox="0 0 130 320"
      preserveAspectRatio="xMidYMid meet"
      className="absolute left-1/2 top-1/2 h-[107%] w-full -translate-x-1/2 -translate-y-1/2 cursor-pointer overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="coreShell" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#201a6e" />
          <stop offset="0.17" stopColor="#5b57ee" />
          <stop offset="0.34" stopColor="#3a2fb4" />
          <stop offset="0.66" stopColor="#6d28d9" />
          <stop offset="0.84" stopColor="#a855f7" />
          <stop offset="1" stopColor="#3b1a86" />
        </linearGradient>
        <linearGradient id="coreDepth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.26" />
          <stop offset="0.22" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.7" stopColor="#05030f" stopOpacity="0" />
          <stop offset="1" stopColor="#05030f" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id="coreSphere" cx="36%" cy="30%" r="74%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.3" stopColor="#ddd6fe" />
          <stop offset="0.62" stopColor="#a855f7" />
          <stop offset="1" stopColor="#3b1a9c" />
        </radialGradient>
        <radialGradient id="coreLight" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#f5f3ff" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#a855f7" stopOpacity="0.6" />
          <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="coreHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#a855f7" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#6366f1" stopOpacity="0.2" />
          <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="coreGround" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#a855f7" stopOpacity="0.8" />
          <stop offset="0.55" stopColor="#6366f1" stopOpacity="0.28" />
          <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="coreBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5f3ff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="65" cy="150" rx="172" ry="205" fill="url(#coreHalo)" />
      <ellipse data-ground-glow cx="65" cy="334" rx="98" ry="20" fill="url(#coreGround)" />

      <path d={CORE_U} fill="url(#coreShell)" />
      <path d={CORE_U} fill="url(#coreDepth)" />
      <path
        className="flow-dash"
        d="M26 22V250C26 274 44 293 65 293C86 293 104 274 104 250V22"
        fill="none"
        stroke="#e9d5ff"
        strokeOpacity="0.75"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <ellipse cx="17" cy="84" rx="3.6" ry="46" fill="#ffffff" opacity="0.5" />
      <ellipse cx="94" cy="84" rx="2.6" ry="40" fill="#ffffff" opacity="0.32" />
      <path d={CORE_U} fill="none" stroke="#ffffff" strokeOpacity="0.32" />

      <rect data-beam x="60" y="150" width="10" height="112" rx="5" fill="url(#coreBeam)" opacity="0.5" />

      <g data-orb-float>
        <g data-orb>
          <circle data-core-pulse cx="65" cy="128" r="62" fill="url(#coreLight)" />
          <g fill="none">
            <circle data-ring="b" cx="65" cy="128" r="50" stroke="#c4b5fd" strokeOpacity="0.75" strokeWidth="1.2" strokeDasharray="1 7" strokeLinecap="round" />
            <circle data-ring="a" cx="65" cy="128" r="41" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.8" strokeDasharray="34 16 8 16" strokeLinecap="round" />
            <circle data-shock cx="65" cy="128" r="20" stroke="#f5f3ff" strokeWidth="1.5" opacity="0" />
            <circle data-shock cx="65" cy="128" r="20" stroke="#c4b5fd" strokeWidth="1" opacity="0" />
          </g>
          <circle cx="65" cy="128" r="32" fill="url(#coreSphere)" />
          <g data-iris>
            <circle cx="65" cy="128" r="14" fill="#120a35" />
            <circle cx="65" cy="128" r="6" fill="#f5f3ff" />
            <circle cx="61" cy="124" r="2" fill="#ffffff" />
          </g>
        </g>
      </g>
    </svg>
  );
}

const BOT_BODY_A =
  'M8 80 C8 38 30 8 60 8 C90 8 112 38 112 80 L112 284 C108 300 98 306 90 296 C84 288 76 288 70 296 C64 304 56 304 50 296 C44 288 36 288 30 296 C22 306 12 300 8 284 Z';
const BOT_BODY_B =
  'M8 80 C8 38 30 8 60 8 C90 8 112 38 112 80 L112 292 C108 304 100 298 92 290 C86 284 78 298 70 302 C64 306 56 288 50 288 C44 288 36 304 30 302 C22 298 12 306 8 292 Z';

/* The ghost-bot that replaces the O in STUDIO. */
export function BotGlyph() {
  const rootRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const body = root.querySelector<SVGPathElement>('[data-body]');
        const morphTarget = root.querySelector<SVGPathElement>('[data-body-alt]');
        const hem =
          body && morphTarget
            ? animate(body, {
                d: animeSvg.morphTo(morphTarget, 0.5),
                duration: 1500,
                loop: true,
                alternate: true,
                ease: 'inOutSine',
              })
            : null;

        gsap.to('[data-bot-float]', { y: -9, duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to('[data-bot-shadow]', { scaleX: 0.86, svgOrigin: '60 326', opacity: 0.32, duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to('[data-led]', { opacity: 0.35, duration: 0.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to('[data-meter]', {
          scaleY: 0.35,
          transformOrigin: '50% 100%',
          duration: 0.55,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          stagger: 0.16,
        });

        // One blink, a pause, then a double blink, so the rhythm doesn't read as a metronome.
        const close = { scaleY: 0.08, transformOrigin: '50% 50%', duration: 0.07, ease: 'power2.in' };
        const open = { scaleY: 1, duration: 0.13, ease: 'power2.out' };
        gsap
          .timeline({ repeat: -1, delay: 2.4 })
          .to('[data-eye]', close)
          .to('[data-eye]', open)
          .to({}, { duration: 2.7 })
          .to('[data-eye]', close)
          .to('[data-eye]', open)
          .to('[data-eye]', close)
          .to('[data-eye]', open)
          .to({}, { duration: 3.6 });

        const faceX = gsap.quickTo('[data-face]', 'x', { duration: 0.5, ease: 'power3' });
        const faceY = gsap.quickTo('[data-face]', 'y', { duration: 0.5, ease: 'power3' });
        const glintX = gsap.quickTo('[data-glint]', 'x', { duration: 0.25, ease: 'power3' });
        const glintY = gsap.quickTo('[data-glint]', 'y', { duration: 0.25, ease: 'power3' });
        const lean = gsap.quickTo('[data-bot-lean]', 'rotation', { duration: 0.9, ease: 'power3' });
        gsap.set('[data-bot-lean]', { svgOrigin: '60 300' });

        const look = (nx: number, ny: number) => {
          faceX(nx * 15);
          faceY(ny * 16);
          glintX(nx * 3);
          glintY(ny * 3);
          lean(nx * 3.5);
        };

        const onMove = (e: PointerEvent) => {
          const { nx, ny } = lookAt(root, e.clientX, e.clientY);
          look(nx, ny);
        };

        const onEnter = () => {
          gsap.to('[data-mouth]', { scale: 1.45, svgOrigin: '60 172', duration: 0.45, ease: 'back.out(3)', overwrite: true });
          animate('[data-squash]', {
            scaleY: [1, 0.93, 1.05, 1],
            scaleX: [1, 1.06, 0.97, 1],
            duration: 620,
            ease: 'outQuad',
          });
        };
        const onLeave = () => {
          gsap.to('[data-mouth]', { scale: 1, duration: 0.5, ease: 'power3.out', overwrite: true });
        };
        const onClick = () => {
          gsap
            .timeline()
            .to('[data-bot-jump]', { y: -46, duration: 0.3, ease: 'power3.out' })
            .to('[data-bot-jump]', { y: 0, duration: 0.55, ease: 'bounce.out' });
          gsap
            .timeline()
            .to('[data-eye="right"]', { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.1 })
            .to('[data-eye="right"]', { scaleY: 1, duration: 0.18, delay: 0.32 });
        };

        let wander: gsap.core.Tween | null = null;
        if (window.matchMedia(FINE_POINTER).matches) {
          window.addEventListener('pointermove', onMove);
        } else {
          // Touch screens have no cursor to follow, so the bot looks around on its own.
          const roam = () => {
            look(gsap.utils.random(-0.8, 0.8), gsap.utils.random(-0.5, 0.6));
            wander = gsap.delayedCall(gsap.utils.random(1.2, 2.8), roam);
          };
          roam();
        }
        root.addEventListener('pointerenter', onEnter);
        root.addEventListener('pointerleave', onLeave);
        root.addEventListener('click', onClick);

        return () => {
          hem?.revert();
          wander?.kill();
          window.removeEventListener('pointermove', onMove);
          root.removeEventListener('pointerenter', onEnter);
          root.removeEventListener('pointerleave', onLeave);
          root.removeEventListener('click', onClick);
        };
      });
    },
    { scope: rootRef },
  );

  return (
    <svg
      ref={rootRef}
      viewBox="0 0 120 320"
      preserveAspectRatio="xMidYMid meet"
      className="absolute left-1/2 top-1/2 h-[107%] w-full -translate-x-1/2 -translate-y-1/2 cursor-pointer overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="botSkin" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f6f6fa" />
          <stop offset="1" stopColor="#c9c9d6" />
        </linearGradient>
        <linearGradient id="botShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.5" stopColor="#8f8fa8" stopOpacity="0" />
          <stop offset="1" stopColor="#6d6d86" stopOpacity="0.5" />
        </linearGradient>
        <radialGradient id="botPool" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse data-ground-glow cx="60" cy="330" rx="70" ry="12" fill="url(#botPool)" />
      <ellipse data-bot-shadow cx="60" cy="326" rx="42" ry="6" fill="#000000" opacity="0.55" />

      <g data-bot-float>
        <g data-bot-jump>
          <g data-bot-lean>
            <g data-squash style={{ transformOrigin: '60px 300px' }}>
              <line x1="60" y1="10" x2="60" y2="-12" stroke="#d6d6e2" strokeWidth="3" strokeLinecap="round" />
              <circle cx="60" cy="-16" r="6" fill="#10b981" />
              <circle data-led cx="60" cy="-16" r="11" fill="#10b981" opacity="0.5" />

              <path data-body d={BOT_BODY_A} fill="url(#botSkin)" />
              <path d={BOT_BODY_A} fill="url(#botShade)" />
              <path data-body-alt d={BOT_BODY_B} fill="none" visibility="hidden" />

              <ellipse cx="33" cy="52" rx="8" ry="18" fill="#ffffff" opacity="0.95" transform="rotate(18 33 52)" />

              <g data-face>
                <g data-eye="left">
                  <ellipse cx="37" cy="122" rx="13.5" ry="21" fill="#101014" />
                  <circle data-glint cx="33" cy="113" r="3.8" fill="#ffffff" />
                </g>
                <g data-eye="right">
                  <ellipse cx="83" cy="122" rx="13.5" ry="21" fill="#101014" />
                  <circle data-glint cx="79" cy="113" r="3.8" fill="#ffffff" />
                </g>
                <ellipse data-mouth cx="60" cy="172" rx="7" ry="9.5" fill="#101014" />
              </g>

              <g fill="#6366f1">
                <rect x="42" y="216" width="36" height="20" rx="10" fill="#101014" opacity="0.92" />
                <rect data-meter x="50" y="220" width="4" height="12" rx="2" fill="#a855f7" />
                <rect data-meter x="58" y="220" width="4" height="12" rx="2" fill="#6366f1" />
                <rect data-meter x="66" y="220" width="4" height="12" rx="2" fill="#10b981" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
