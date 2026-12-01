import { Link } from 'react-router-dom';
import CategoryIcon from './CategoryIcon';
import { pluralize } from '../../utils/format';

export default function CategoryTile({ category }) {
  return (
    <Link
      to={`/recherche?category=${category.id}`}
      className="flex flex-col items-center gap-2 rounded-md border border-outline-variant bg-background p-4 text-center transition-colors hover:border-primary"
    >
      <CategoryIcon name={category.id} size={24} className="text-primary" />
      <span className="font-label text-label-lg text-on-surface">{category.plural || category.label}</span>
      <span className="font-body text-label-md text-on-surface-variant">
        {category.count} {pluralize(category.count, 'annonce')}
      </span>
    </Link>
  );
}
