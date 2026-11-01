// Sections are siblings under a server page, so cross-section actions go through window events.

export const OPEN_SERVICE = 'nexus:open-service';
export const OPEN_INDUSTRIES = 'nexus:open-industries';
export const PREFILL_BRIEF = 'nexus:prefill-brief';

export type BriefPrefill = {
  needs: string[];
  budget: string;
  details: string;
};

export function emit<T>(name: string, detail?: T) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}
