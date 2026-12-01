import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, LogIn, UserPlus, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function DepositPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'owner') navigate('/owner/properties/new', { replace: true });
    if (user?.role === 'admin') navigate('/admin/properties/pending', { replace: true });
  }, [user, navigate]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6">
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
        <Building2 size={30} aria-hidden="true" />
      </span>
      <h1 className="font-headline text-headline-lg text-on-surface">Déposez votre annonce immobilière</h1>
      <p className="mt-3 max-w-xl font-body text-body-lg text-on-surface-variant">
        Publiez votre appartement, villa, riad ou terrain en quelques minutes. Notre équipe vérifie chaque bien avant
        sa mise en ligne pour garantir des contacts de qualité.
      </p>

      <ul className="mt-6 grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-3">
        {[
          { title: 'Publication guidée', text: 'Un assistant en 8 étapes pour un dossier complet.' },
          { title: 'Vérification experte', text: 'Chaque annonce est contrôlée avant publication.' },
          { title: 'Contacts qualifiés', text: 'Recevez des demandes ciblées de clients sérieux.' },
        ].map((item) => (
          <li key={item.title} className="rounded-md border border-outline-variant bg-surface p-4">
            <Sparkles size={18} className="text-secondary" aria-hidden="true" />
            <p className="mt-2 font-title text-title-md text-on-surface">{item.title}</p>
            <p className="mt-1 font-body text-body-md text-on-surface-variant">{item.text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {user?.role === 'client' ? (
          <p className="rounded border border-warning/40 bg-warning-container px-4 py-3 font-body text-body-md text-on-warning-container">
            Votre compte client ne permet pas de publier. Créez un compte propriétaire pour déposer une annonce.
          </p>
        ) : (
          <>
            <Link to={user ? '/owner/properties/new' : '/login?redirect=/owner/properties/new'} className="btn-primary">
              {user ? <Sparkles size={18} aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
              {user ? 'Déposer une annonce' : 'Se connecter pour déposer'}
            </Link>
            {!user && (
              <Link to="/register" className="btn-outline">
                <UserPlus size={17} aria-hidden="true" /> Créer un compte propriétaire
              </Link>
            )}
          </>
        )}
      </div>
      <p className="mt-4 font-body text-label-md text-on-surface-variant">
        Démonstration : utilisez <strong>owner@marocimmo.ma</strong> • mot de passe <strong>demo1234</strong>.
      </p>
    </div>
  );
}
