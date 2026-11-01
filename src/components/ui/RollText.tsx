// Per-character roll on hover. Any ancestor with the `roll-host` class triggers it.

function Line({ text, hidden }: { text: string; hidden?: boolean }) {
  return (
    <span className="roll-line" aria-hidden={hidden || undefined}>
      {text.split('').map((char, i) => (
        <span key={`${char}-${i}`} className="roll-char" style={{ '--i': i } as React.CSSProperties}>
          {char}
        </span>
      ))}
    </span>
  );
}

export default function RollText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`roll ${className}`}>
      <Line text={text} hidden />
      <Line text={text} hidden />
      <span className="sr-only">{text}</span>
    </span>
  );
}
