import { initials } from '../../utils/format';

const SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-8 w-8 text-label-md',
  md: 'h-9 w-9 text-label-md',
  lg: 'h-12 w-12 text-label-lg',
  xl: 'h-16 w-16 text-title-md',
};

export default function Avatar({ src, name = '', size = 'md', className = '' }) {
  const sizeClass = SIZES[size] || SIZES.md;
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`shrink-0 rounded-full object-cover ${sizeClass} ${className}`}
        loading="lazy"
      />
    );
  }
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-primary-container font-label text-primary ${sizeClass} ${className}`}
      aria-hidden="true"
    >
      {initials(name) || 'MI'}
    </span>
  );
}
