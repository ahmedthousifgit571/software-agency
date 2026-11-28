import { ImageResponse } from 'next/og';
import { GLYPHS, GLYPH_HEIGHT, type GlyphChar } from '@/components/ui/BlockWordmark';

// The link-preview card. Without one, Instagram, WhatsApp and LinkedIn pull the first photo on the
// page (the founder avatar in the navbar) into the preview.

export const alt = 'Nexus Studio — Full-Stack & AI Design Agency';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const LINE_HEIGHT = 186;
const LINE_GAP = 26;
const MIN_LETTER_GAP = 22;

const letterWidths = (word: string) => word.split('').reduce((sum, c) => sum + GLYPHS[c as GlyphChar].w, 0);
const naturalWidth = (word: string) => letterWidths(word) + MIN_LETTER_GAP * (word.length - 1);

// Both words are set to the same width, like the stacked hero lockup.
const WORDS = ['NEXUS', 'STUDIO'];
const BLOCK_WIDTH = Math.max(...WORDS.map(naturalWidth));

function layoutWord(text: string) {
  const gap = (BLOCK_WIDTH - letterWidths(text)) / (text.length - 1);
  const letters: { d: string; x: number }[] = [];
  let x = 0;
  for (const raw of text) {
    const glyph = GLYPHS[raw as GlyphChar];
    letters.push({ d: glyph.d, x });
    x += glyph.w + gap;
  }
  return letters;
}

function Word({ text }: { text: string }) {
  const letters = layoutWord(text);

  return (
    <svg
      width={(BLOCK_WIDTH / GLYPH_HEIGHT) * LINE_HEIGHT}
      height={LINE_HEIGHT}
      viewBox={`0 0 ${BLOCK_WIDTH} ${GLYPH_HEIGHT}`}
    >
      {letters.map((letter, i) => (
        <path key={i} d={letter.d} transform={`translate(${letter.x} 0)`} fill="#f5f5f5" fillRule="evenodd" />
      ))}
    </svg>
  );
}

// Messaging apps often crop the card to a centre square, so everything that matters sits in the middle.
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0a0a0a',
          backgroundImage:
            'radial-gradient(ellipse 70% 55% at 50% 118%, rgba(168,85,247,0.42) 0%, rgba(99,102,241,0.18) 45%, rgba(10,10,10,0) 100%)',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 20,
            letterSpacing: 6,
            color: 'rgba(255,255,255,0.6)',
            marginBottom: 40,
          }}
        >
          FULL-STACK & AI DESIGN AGENCY
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: LINE_GAP }}>
          {WORDS.map((word) => (
            <Word key={word} text={word} />
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            width: 96,
            height: 4,
            borderRadius: 2,
            marginTop: 44,
            backgroundImage: 'linear-gradient(120deg, #6366f1 0%, #a855f7 100%)',
          }}
        />
      </div>
    ),
    size,
  );
}
