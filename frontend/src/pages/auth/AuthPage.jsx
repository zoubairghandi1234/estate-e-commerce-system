import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import Logo from '../../components/common/Logo';
import { FormInput, FormSelect } from '../../components/forms/FormFields';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { CITIES, DEMO_ACCOUNTS, DEMO_PASSWORD } from '../../utils/constants';

const loginSchema = z.object({
  email: z.string().email('Adresse email invalide.'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères.'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Votre nom complet est requis.'),
  email: z.string().email('Adresse email invalide.'),
  phone: z.string().min(8, 'Numéro de téléphone requis.'),
  city: z.string().min(1, 'Sélectionnez votre ville.'),
  password: z.string().min(8, 'Minimum 8 caractères.'),
  confirmPassword: z.string().min(8, 'Confirmez votre mot de passe.'),
}).refine((values) => values.password === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Les mots de passe ne correspondent pas.',
});

const forgotSchema = z.object({
  email: z.string().email('Adresse email invalide.'),
});

const TABS = [
  { id: 'login', label: 'Connexion', path: '/login' },
  { id: 'register', label: 'Créer un compte', path: '/register' },
  { id: 'forgot', label: 'Mot de passe', path: '/forgot-password' },
];

const HOME_BY_ROLE = { admin: '/admin', owner: '/owner', client: '/client' };

export default function AuthPage({ mode = 'login' }) {
  const { login, register: registerUser, user, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';
  const [role, setRole] = useState('client');
  const [forgotSent, setForgotSent] = useState(false);

  const loginForm = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const registerForm = useForm({ resolver: zodResolver(registerSchema), defaultValues: { name: '', email: '', phone: '', city: 'Casablanca', password: '', confirmPassword: '' } });
  const forgotForm = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } });

  useEffect(() => {
    if (user) {
      const target = redirect || HOME_BY_ROLE[user.role] || '/';
      navigate(target, { replace: true });
    }
  }, [user, redirect, navigate]);

  useEffect(() => {
    setForgotSent(false);
    loginForm.clearErrors();
    registerForm.clearErrors();
    forgotForm.clearErrors();
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const finishLogin = (authenticated) => {
    toast(`Bienvenue ${authenticated.name.split(' ')[0]} !`, 'success');
    const target = redirect || HOME_BY_ROLE[authenticated.role] || '/';
    navigate(target, { replace: true });
  };

  const onLogin = async (values) => {
    try {
      const authenticated = await login(values.email, values.password);
      finishLogin(authenticated);
    } catch (error) {
      loginForm.setError('password', { message: error.message });
      toast(error.message, 'error');
    }
  };

  const onRegister = async (values) => {
    try {
      const registered = await registerUser({ ...values, role });
      toast('Votre compte a été créé avec succès.', 'success');
      finishLogin(registered);
    } catch (error) {
      registerForm.setError('email', { message: error.message });
      toast(error.message, 'error');
    }
  };

  const onForgot = async () => {
    setForgotSent(true);
    toast('Un lien de réinitialisation a été simulé. Utilisez le mot de passe de démonstration.', 'info');
  };

  const fillDemo = (account) => {
    loginForm.setValue('email', account.email);
    loginForm.setValue('password', DEMO_PASSWORD);
    if (mode !== 'login') navigate(`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`);
    toast(`Compte ${account.label} pré-rempli. Cliquez sur « Se connecter ».`, 'info');
  };

  const currentTab = TABS.find((tab) => tab.id === mode) || TABS[0];

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-on-primary lg:flex lg:flex-col lg:justify-between">
        <img
          src="/images/properties/villa-anfa.jpg"
          alt="Villa contemporaine marocaine"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/75 to-primary/50" />
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded bg-secondary text-on-secondary">
            <ShieldCheck size={20} aria-hidden="true" />
          </div>
          <span className="font-headline text-headline-sm">MAROC <span className="text-secondary">IMMO</span></span>
        </div>
        <div className="relative z-10 flex max-w-md flex-col gap-4">
          <h2 className="text-balance font-headline text-headline-lg text-on-primary">
            L’immobilier marocain en toute confiance.
          </h2>
          <p className="text-pretty font-body text-body-lg text-primary-container">
            Sauvegardez vos biens favoris, suivez vos demandes de visite ou gérez la publication de vos propriétés
            depuis un espace dédié.
          </p>
          <ul className="mt-2 flex flex-col gap-2.5 font-body text-body-md text-primary-container">
            {[
              'Annonces vérifiées par notre équipe de modération',
              'Suivi en temps réel de vos demandes et visites',
              'Tableau de bord dédié clients et propriétaires',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative z-10 font-body text-label-md text-primary-container/80">
          © 2026 MAROC IMMO — Casablanca, Maroc
        </div>
      </aside>

      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Logo />
            <Link to="/" className="font-label text-label-md text-primary hover:underline">Accueil</Link>
          </div>

          <div className="flex flex-col gap-6 rounded-lg border border-outline-variant bg-surface p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center gap-1.5 border-b border-outline-variant pb-4" role="tablist" aria-label="Authentification">
              {TABS.map((tab) => (
                <Link
                  key={tab.id}
                  to={`${tab.path}${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
                  role="tab"
                  aria-selected={currentTab.id === tab.id}
                  className={`rounded px-3 py-1.5 font-label text-label-md transition-colors ${
                    currentTab.id === tab.id
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>

            {mode === 'login' && (
              <form onSubmit={loginForm.handleSubmit(onLogin)} className="flex flex-col gap-4" noValidate>
                <div>
                  <h1 className="font-headline text-headline-md text-on-surface">Bienvenue sur MAROC IMMO</h1>
                  <p className="mt-1 font-body text-body-md text-on-surface-variant">
                    Connectez-vous pour accéder à votre tableau de bord.
                  </p>
                </div>
                <FormInput
                  id="login-email"
                  type="email"
                  label="Adresse email"
                  placeholder="salma.bennani@email.ma"
                  autoComplete="email"
                  error={loginForm.formState.errors.email?.message}
                  {...loginForm.register('email')}
                />
                <FormInput
                  id="login-password"
                  type="password"
                  label="Mot de passe"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  error={loginForm.formState.errors.password?.message}
                  {...loginForm.register('password')}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-2 font-body text-body-md text-on-surface-variant">
                    <input type="checkbox" className="h-4 w-4 rounded border-outline text-primary focus:ring-primary" />
                    <span>Se souvenir de moi</span>
                  </label>
                  <Link to="/forgot-password" className="font-label text-label-md text-primary hover:underline">
                    Mot de passe oublié ?
                  </Link>
                </div>
                <button type="submit" disabled={loading} className="w-full rounded bg-primary py-2.5 font-label text-label-lg text-on-primary transition-opacity hover:opacity-95 disabled:opacity-60">
                  {loading ? 'Connexion…' : 'Se connecter'}
                </button>
                <p className="text-center font-body text-body-md text-on-surface-variant">
                  Pas encore de compte ?{' '}
                  <Link to="/register" className="font-label text-label-md text-primary hover:underline">
                    Créer un compte
                  </Link>
                </p>
              </form>
            )}

            {mode === 'register' && (
              <form onSubmit={registerForm.handleSubmit(onRegister)} className="flex flex-col gap-4" noValidate>
                <div>
                  <h1 className="font-headline text-headline-md text-on-surface">Créer un compte</h1>
                  <p className="mt-1 font-body text-body-md text-on-surface-variant">Choisissez votre profil pour commencer.</p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Type de compte">
                  {[
                    { value: 'client', title: 'Je cherche un bien', subtitle: 'Client / Acheteur' },
                    { value: 'owner', title: 'Je publie des biens', subtitle: 'Propriétaire' },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-start gap-2 rounded border-2 p-3 transition-colors ${
                        role === option.value ? 'border-primary bg-primary-container/40' : 'border-outline bg-surface hover:border-primary/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={option.value}
                        checked={role === option.value}
                        onChange={() => setRole(option.value)}
                        className="mt-1 h-4 w-4 text-primary focus:ring-primary"
                      />
                      <span>
                        <span className="block font-label text-label-md text-on-surface">{option.title}</span>
                        <span className="block font-body text-label-md text-on-surface-variant">{option.subtitle}</span>
                      </span>
                    </label>
                  ))}
                </div>
                <FormInput
                  id="register-name"
                  label="Nom complet"
                  placeholder="Karim El Mansouri"
                  autoComplete="name"
                  error={registerForm.formState.errors.name?.message}
                  {...registerForm.register('name')}
                />
                <FormInput
                  id="register-email"
                  type="email"
                  label="Email"
                  placeholder="karim@email.ma"
                  autoComplete="email"
                  error={registerForm.formState.errors.email?.message}
                  {...registerForm.register('email')}
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormInput
                    id="register-phone"
                    type="tel"
                    label="Téléphone"
                    placeholder="+212 6 XX XX XX XX"
                    autoComplete="tel"
                    error={registerForm.formState.errors.phone?.message}
                    {...registerForm.register('phone')}
                  />
                  <FormSelect
                    id="register-city"
                    label="Ville"
                    error={registerForm.formState.errors.city?.message}
                    {...registerForm.register('city')}
                  >
                    {CITIES.map((city) => (
                      <option key={city.id} value={city.name}>{city.name}</option>
                    ))}
                  </FormSelect>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormInput
                    id="register-password"
                    type="password"
                    label="Mot de passe"
                    placeholder="Minimum 8 caractères"
                    autoComplete="new-password"
                    error={registerForm.formState.errors.password?.message}
                    {...registerForm.register('password')}
                  />
                  <FormInput
                    id="register-confirm"
                    type="password"
                    label="Confirmation"
                    placeholder="Répétez le mot de passe"
                    autoComplete="new-password"
                    error={registerForm.formState.errors.confirmPassword?.message}
                    {...registerForm.register('confirmPassword')}
                  />
                </div>
                <button type="submit" disabled={loading} className="w-full rounded bg-secondary py-2.5 font-label text-label-lg text-on-secondary transition-opacity hover:opacity-95 disabled:opacity-60">
                  {loading ? 'Création…' : 'Créer mon compte'}
                </button>
                <p className="text-center font-body text-body-md text-on-surface-variant">
                  Déjà membre ?{' '}
                  <Link to="/login" className="font-label text-label-md text-primary hover:underline">Se connecter</Link>
                </p>
              </form>
            )}

            {mode === 'forgot' && (
              <form onSubmit={forgotForm.handleSubmit(onForgot)} className="flex flex-col gap-4" noValidate>
                <div>
                  <h1 className="font-headline text-headline-md text-on-surface">Réinitialiser le mot de passe</h1>
                  <p className="mt-1 font-body text-body-md text-on-surface-variant">
                    Saisissez votre email pour recevoir un lien sécurisé.
                  </p>
                </div>
                {forgotSent ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start gap-3 rounded border border-success/30 bg-success-container p-4 text-on-success-container">
                      <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
                      <div>
                        <p className="font-label text-label-lg">Lien envoyé à {forgotForm.getValues('email')}</p>
                        <p className="mt-1 font-body text-body-md">
                          Dans cette démonstration, aucun email n’est réellement envoyé. Reconnectez-vous avec le mot de
                          passe <span className="font-mono text-mono-sm">{DEMO_PASSWORD}</span>.
                        </p>
                      </div>
                    </div>
                    <Link to="/login" className="w-full rounded bg-primary py-2.5 text-center font-label text-label-lg text-on-primary transition-opacity hover:opacity-95">
                      Retour à la connexion
                    </Link>
                  </div>
                ) : (
                  <>
                    <FormInput
                      id="forgot-email"
                      type="email"
                      label="Email du compte"
                      placeholder="votre@email.ma"
                      autoComplete="email"
                      error={forgotForm.formState.errors.email?.message}
                      {...forgotForm.register('email')}
                    />
                    <button type="submit" className="flex w-full items-center justify-center gap-2 rounded bg-primary py-2.5 font-label text-label-lg text-on-primary transition-opacity hover:opacity-95">
                      <Mail size={17} aria-hidden="true" />
                      Envoyer le lien de réinitialisation
                    </button>
                    <Link to="/login" className="inline-flex items-center justify-center gap-1.5 font-label text-label-md text-primary hover:underline">
                      <ArrowLeft size={14} aria-hidden="true" /> Retour à la connexion
                    </Link>
                  </>
                )}
              </form>
            )}
          </div>

          <section className="mt-5 rounded-lg border border-secondary/40 bg-secondary-container/50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-1.5 font-label text-label-md uppercase tracking-wider text-on-secondary-container">
                <Sparkles size={14} aria-hidden="true" /> Comptes de démonstration
              </h2>
              <span className="font-mono text-mono-sm text-on-secondary-container/80">{DEMO_PASSWORD}</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => fillDemo(account)}
                  className="flex flex-col gap-0.5 rounded border border-secondary/50 bg-surface px-2 py-2 text-left transition-colors hover:border-secondary hover:bg-secondary/10"
                >
                  <span className="flex items-center justify-between font-label text-label-md text-on-surface">
                    {account.label}
                    <ArrowRight size={12} aria-hidden="true" />
                  </span>
                  <span className="break-all font-body text-[10px] leading-tight text-on-surface-variant">{account.email}</span>
                </button>
              ))}
            </div>
          </section>

          <p className="mt-5 text-center font-body text-label-md text-on-surface-variant">
            <Link to="/" className="hover:text-primary hover:underline">← Retour au site public</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
