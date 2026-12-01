import { Link } from 'react-router-dom';
import { Compass, Home, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary-container text-primary">
        <Compass size={30} aria-hidden="true" />
      </span>
      <p className="font-mono text-mono-sm uppercase tracking-widest text-secondary">Erreur 404</p>
      <h1 className="mt-2 font-headline text-headline-lg text-on-surface">Cette page n’existe pas</h1>
      <p className="mt-2 max-w-md font-body text-body-md text-on-surface-variant">
        Le lien est peut-être obsolète ou le bien a été retiré. Retournez à l’accueil ou lancez une nouvelle recherche.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary"><Home size={17} aria-hidden="true" /> Retour à l’accueil</Link>
        <Link to="/recherche" className="btn-outline"><Search size={17} aria-hidden="true" /> Rechercher un bien</Link>
      </div>
    </div>
  );
}
