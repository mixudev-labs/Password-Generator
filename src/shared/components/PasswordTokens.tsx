interface PasswordTokensProps {
  value: string;
  colorize?: boolean;
  masked?: boolean;
  className?: string;
}

/**
 * Renders password characters with subtle semantic coloring:
 * - Uppercase/lowercase letters: primary/secondary crisp slate
 * - Digits: precision cyan
 * - Symbols: shield emerald
 */
export function PasswordTokens({
  value,
  colorize = true,
  masked = false,
  className = '',
}: PasswordTokensProps) {
  if (masked) {
    return (
      <span className={`tracking-widest ${className}`} style={{ color: 'var(--text-secondary)' }}>
        {'•'.repeat(Math.min(value.length, 48))}
        {value.length > 48 ? '…' : ''}
      </span>
    );
  }

  if (!colorize) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span className={className}>
      {Array.from(value).map((ch, idx) => {
        let color = 'var(--char-lower)';
        if (ch >= 'A' && ch <= 'Z') {
          color = 'var(--char-upper)';
        } else if (ch >= '0' && ch <= '9') {
          color = 'var(--char-number)';
        } else if (ch >= 'a' && ch <= 'z') {
          color = 'var(--char-lower)';
        } else if (ch !== ' ') {
          color = 'var(--char-symbol)';
        }

        return (
          <span key={idx} style={{ color }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
}
