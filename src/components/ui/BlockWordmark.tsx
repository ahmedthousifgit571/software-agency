// Custom block letterforms drawn on a 300-unit-tall grid. Drawing them (rather than setting a
// condensed web font) gives the square counters of the brand mark and an exact edge-to-edge fit.

export const GLYPH_HEIGHT = 300;

export const GLYPHS = {
  N: { w: 100, d: 'M0 0H42L66 190V0H100V300H58L34 110V300H0Z' },
  E: { w: 88, d: 'M0 0H88V34H36V132H76V168H36V266H88V300H0Z' },
  X: {
    w: 100,
    d: 'M0 0H36V100L50 125 64 100V0H100V110L78 150 100 190V300H64V200L50 175 36 200V300H0V190L22 150 0 110Z',
  },
  U: { w: 100, d: 'M0 0H36V266H64V0H100V288Q100 300 88 300H12Q0 300 0 288Z' },
  S: { w: 100, d: 'M0 0H100V92H66V30H34V135H100V300H0V208H34V270H66V165H0Z' },
  T: { w: 78, d: 'M0 0H78V32H56V300H22V32H0Z' },
  D: { w: 100, d: 'M0 0H88Q100 0 100 12V288Q100 300 88 300H0ZM36 30V270H64V30Z' },
  I: { w: 34, d: 'M0 0H34V300H0Z' },
  O: {
    w: 100,
    d: 'M12 0H88Q100 0 100 12V288Q100 300 88 300H12Q0 300 0 288V12Q0 0 12 0ZM36 30V270H64V30Z',
  },
  M: { w: 124, d: 'M0 0H44L62 150 80 0H124V300H90V110L74 300H50L34 110V300H0Z' },
  H: { w: 100, d: 'M0 0H36V132H64V0H100V300H64V168H36V300H0Z' },
  A: { w: 100, d: 'M12 0H88Q100 0 100 12V300H64V190H36V300H0V12Q0 0 12 0ZM36 30V156H64V30Z' },
} as const;

export type GlyphChar = keyof typeof GLYPHS;

export function Glyph({ char, className }: { char: GlyphChar; className?: string }) {
  const glyph = GLYPHS[char];

  return (
    <svg
      viewBox={`0 0 ${glyph.w} ${GLYPH_HEIGHT}`}
      preserveAspectRatio="none"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={glyph.d} fillRule="evenodd" />
    </svg>
  );
}

const LETTER_GAP = 22;
const WORD_GAP = 60;

function layout(text: string) {
  const items: { char: GlyphChar; x: number; key: string }[] = [];
  let x = 0;

  text.split('').forEach((raw, i) => {
    if (raw === ' ') {
      x += WORD_GAP - LETTER_GAP;
      return;
    }
    const char = raw as GlyphChar;
    items.push({ char, x, key: `${raw}-${i}` });
    x += GLYPHS[char].w + LETTER_GAP;
  });

  return { items, width: x - LETTER_GAP };
}

export default function BlockWordmark({
  text = 'NEXUS STUDIO',
  className,
  letterAttr,
}: {
  text?: string;
  className?: string;
  letterAttr?: string;
}) {
  const { items, width } = layout(text);

  return (
    <svg
      viewBox={`0 0 ${width} ${GLYPH_HEIGHT}`}
      className={className}
      fill="currentColor"
      role="img"
      aria-label="Nexus Studio"
    >
      {items.map((item) => (
        <g key={item.key} transform={`translate(${item.x} 0)`}>
          <path d={GLYPHS[item.char].d} fillRule="evenodd" {...(letterAttr ? { [letterAttr]: '' } : {})} />
        </g>
      ))}
    </svg>
  );
}
