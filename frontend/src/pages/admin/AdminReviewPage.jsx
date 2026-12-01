import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ModerationReview from '../../components/admin/ModerationReview';
import { useData } from '../../context/DataContext';

export default function AdminReviewPage() {
  const { id } = useParams();
  const { properties, loading } = useData();
  const property = properties.find((item) => item.id === id);

  if (loading && !property) return <div className="h-72 animate-pulse rounded-md bg-surface-container" />;

  return (
    <div className="flex flex-col gap-5">
      <Link to="/admin/properties/pending" className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Retour à la file de modération
      </Link>
      <ModerationReview property={property} />
    </div>
  );
}
