import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const homeByRole = { admin: '/admin', owner: '/owner', client: '/client' };

export default function UnauthorizedPage() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-error-container text-error">
        <ShieldAlert size={30} aria-hidden="true" />
      </span>
      <p className="font-mono text-mono-sm uppercase tracking-widest text-error">Accès restreint</p>
      <h1 className="mt-2 font-headline text-headline-lg text-on-surface">Vous n’avez pas les droits nécessaires</h1>
      <p className="mt-2 max-w-md font-body text-body-md text-on-surface-variant">
        {from ? `La page ${from} est réservée à un autre profil.` : 'Cette section est réservée à un autre profil.'}{' '}
        Connectez-vous avec le compte approprié pour continuer.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to={homeByRole[user?.role] || '/'} className="btn-primary">Retour à mon espace</Link>
        <button type="button" onClick={() => navigate('/login')} className="btn-outline">Changer de compte</button>
      </div>
    </div>
  );
}
