import { useState } from 'react';
import { Compass } from 'lucide-react';

interface AssetImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackBg?: string;
}

export function AssetImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackBg = 'linear-gradient(135deg, #E6F5EF 0%, #FDF3E3 100%)',
}: AssetImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 text-emerald-andes ${className}`}
        style={{ background: fallbackBg }}
      >
        <Compass className="w-8 h-8 opacity-70" aria-hidden="true" />
        {fallbackLabel && (
          <span className="text-xs font-semibold text-ink-muted px-3 text-center">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
