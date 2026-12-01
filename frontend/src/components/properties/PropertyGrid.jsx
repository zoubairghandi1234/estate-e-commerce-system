import PropertyCard from './PropertyCard';
import EmptyState from '../common/EmptyState';
import { Building2 } from 'lucide-react';

export default function PropertyGrid({
  properties,
  view = 'grid',
  columns = 3,
  showActions = false,
  emptyTitle = 'Aucun bien ne correspond à votre recherche',
  emptyDescription = 'Essayez d’élargir vos critères ou de choisir une autre ville.',
  emptyAction,
}) {
  if (!properties?.length) {
    return (
      <div className="rounded-md border border-outline-variant bg-surface">
        <EmptyState icon={Building2} title={emptyTitle} description={emptyDescription} action={emptyAction} />
      </div>
    );
  }

  if (view === 'list') {
    return (
      <div className="grid grid-cols-1 gap-4">
        {properties.map((property) => (
          <PropertyCard key={property.id} property={property} view="list" showActions={showActions} />
        ))}
      </div>
    );
  }

  const columnClass = columns === 2 ? 'md:grid-cols-2' : columns === 4 ? 'sm:grid-cols-2 xl:grid-cols-4' : 'md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className={`grid grid-cols-1 items-stretch gap-6 ${columnClass}`}>
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} showActions={showActions} />
      ))}
    </div>
  );
}
