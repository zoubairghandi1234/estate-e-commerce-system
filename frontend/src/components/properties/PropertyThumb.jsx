import { useState } from 'react';
import { Building2 } from 'lucide-react';

export default function PropertyThumb({ src, alt = '', className = 'h-10 w-14', iconSize = 16 }) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        className={`${className} shrink-0 rounded object-cover`}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      className={`${className} flex shrink-0 items-center justify-center rounded bg-surface-container-low text-on-surface-variant`}
      aria-hidden="true"
    >
      <Building2 size={iconSize} />
    </span>
  );
}
