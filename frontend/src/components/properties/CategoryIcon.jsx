import { Briefcase, Building2, Home, House, Mountain, Store } from 'lucide-react';

export const CATEGORY_ICONS = {
  appartement: Building2,
  villa: Home,
  'maison-riad': House,
  terrain: Mountain,
  'local-commercial': Store,
  bureau: Briefcase,
};

export default function CategoryIcon({ name, size = 22, className = '', ...props }) {
  const Icon = CATEGORY_ICONS[name] || House;
  return <Icon size={size} className={className} aria-hidden="true" {...props} />;
}
