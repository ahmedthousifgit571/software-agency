// Small illustrated portraits for the sample people on the calendar. Swap for real photos if you have them.

const LOOKS = {
  maya: {
    bg: '#f2c14e',
    skin: '#e9b896',
    shade: '#d49f7c',
    hair: '#1c1412',
    top: '#26262e',
    back: 'M11 21C11 11 16 5.5 24 5.5S37 11 37 21V33C37 36 35 37 33 37H15C13 37 11 36 11 33Z',
    front: 'M15.5 19C19 18 22 15.5 23.5 12C25.5 15.5 29 18 32.5 19C33 12 29.5 8 24 8S15 12 15.5 19Z',
  },
  omar: {
    bg: '#34405a',
    skin: '#c98f66',
    shade: '#b07a54',
    hair: '#14100e',
    top: '#d9dde6',
    back: '',
    front: 'M15 19C14.5 11.5 18.5 7.5 24 7.5S33.5 11.5 33 19C31.5 16 29.5 14.5 27 14.5H21C18.5 14.5 16.5 16 15 19Z',
    beard: 'M15.6 21C16 28 19.5 31.5 24 31.5S32 28 32.4 21C31.5 24 30 25 28 25C26.5 25 25.5 24.3 24 24.3S21.5 25 20 25C18 25 16.5 24 15.6 21Z',
  },
  lena: {
    bg: '#8b93f8',
    skin: '#f3cfb6',
    shade: '#dfb598',
    hair: '#e7c068',
    top: '#3c1f6e',
    back: 'M12.5 21C12.5 11 17 6 24 6S35.5 11 35.5 21V27C35.5 29 34 30 32.5 30H15.5C14 30 12.5 29 12.5 27Z',
    front: 'M15.5 20C16 15.5 19 13 23 12C25 15 29 17 32.5 17.5C31.5 11.5 28.5 8.5 24 8.5C18.5 8.5 15 13 15.5 20Z',
  },
} as const;

export type PersonaLook = keyof typeof LOOKS;

export default function Persona({ look, className = '' }: { look: PersonaLook; className?: string }) {
  const persona = LOOKS[look];

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" fill={persona.bg} />
      {persona.back ? <path d={persona.back} fill={persona.hair} /> : null}
      <path d="M7 48C7 39 14 34.5 24 34.5S41 39 41 48Z" fill={persona.top} />
      <path d="M20 25H28V33C28 36 26 37.5 24 37.5S20 36 20 33Z" fill={persona.shade} />
      <ellipse cx="24" cy="21" rx="8.7" ry="10" fill={persona.skin} />
      {'beard' in persona ? <path d={persona.beard} fill={persona.hair} /> : null}
      <path d={persona.front} fill={persona.hair} />
      <circle cx="20.5" cy="21" r="1.05" fill="#1a1412" />
      <circle cx="27.5" cy="21" r="1.05" fill="#1a1412" />
      <path d="M21.3 26.3C22.8 27.7 25.2 27.7 26.7 26.3" fill="none" stroke={'beard' in persona ? '#f3e9e0' : '#a4553f'} strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}
