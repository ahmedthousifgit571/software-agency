'use client';

import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase, ScrambleTextPlugin);

CustomEase.create('nexus', '0.16, 1, 0.3, 1');
CustomEase.create('nexusInOut', '0.76, 0, 0.24, 1');

ScrollTrigger.config({ ignoreMobileResize: true });

export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';
export const TOUCH_MOTION = `(hover: none) and ${MOTION_OK}, (pointer: coarse) and ${MOTION_OK}`;
export const STACKED = '(max-width: 47.99rem) and (orientation: portrait)';

// Touch screens have no hover, so a card shows its hover look while it crosses the middle of the screen.
export function liveWhileCentred(targets: HTMLElement[]) {
  return targets.map((trigger) => ScrollTrigger.create({ trigger, start: 'top 62%', end: 'bottom 38%', toggleClass: 'is-live' }));
}

export { gsap, ScrollTrigger, useGSAP };
