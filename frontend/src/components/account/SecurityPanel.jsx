import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BellRing, KeyRound, Lock, Mail, ShieldCheck, Trash2 } from 'lucide-react';
import { FormInput } from '../forms/FormFields';
import ConfirmationDialog from '../common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const schema = z.object({
  currentPassword: z.string().min(1, 'Mot de passe actuel requis.'),
  nextPassword: z.string().min(8, 'Minimum 8 caractères.'),
  confirmPassword: z.string().min(8, 'Confirmez le nouveau mot de passe.'),
}).refine((values) => values.nextPassword === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Les mots de passe ne correspondent pas.',
});

const DEFAULT_NOTIFICATIONS = {
  emailInquiries: true,
  visitReminders: true,
  newListings: true,
  newsletter: false,
};

export default function SecurityPanel({ role = 'client' }) {
  const { changePassword } = useAuth();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', nextPassword: '', confirmPassword: '' },
  });

  const onSubmit = async (values) => {
    try {
      await changePassword(values.currentPassword, values.nextPassword);
      reset();
      toast('Votre mot de passe a été mis à jour.', 'success');
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  const toggle = (key) => setNotifications((current) => ({ ...current, [key]: !current[key] }));

  const notificationRows = [
    { key: 'emailInquiries', icon: Mail, title: 'Nouvelles demandes', text: role === 'owner' ? 'Recevoir un email à chaque demande client.' : 'Recevoir un email à chaque réponse de propriétaire.' },
    { key: 'visitReminders', icon: BellRing, title: 'Rappels de visite', text: 'Être averti 24 h avant chaque visite planifiée.' },
    { key: 'newListings', icon: ShieldCheck, title: 'Nouvelles annonces', text: 'Alertes sur les biens correspondant à vos critères.' },
    { key: 'newsletter', icon: Mail, title: 'Newsletter MAROC IMMO', text: 'Conseils et tendances du marché, une fois par mois.' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-md border border-outline-variant bg-surface p-6">
        <div className="mb-5 flex items-center gap-3 border-b border-outline-variant pb-4">
          <span className="flex h-10 w-10 items-center justify-center rounded bg-primary-container text-primary">
            <KeyRound size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Sécurité du compte</h2>
            <p className="font-body text-body-md text-on-surface-variant">Modifiez votre mot de passe de connexion.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="flex max-w-xl flex-col gap-4" noValidate>
          <FormInput id="security-current" type="password" label="Mot de passe actuel" autoComplete="current-password" error={errors.currentPassword?.message} {...register('currentPassword')} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput id="security-next" type="password" label="Nouveau mot de passe" autoComplete="new-password" error={errors.nextPassword?.message} {...register('nextPassword')} />
            <FormInput id="security-confirm" type="password" label="Confirmation" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
          </div>
          <div>
            <button type="submit" disabled={isSubmitting} className="btn-primary disabled:opacity-60">
              <Lock size={16} aria-hidden="true" />
              {isSubmitting ? 'Mise à jour…' : 'Mettre à jour le mot de passe'}
            </button>
            <p className="mt-2 font-body text-label-md text-on-surface-variant">
              Démonstration : le mot de passe initial est <span className="font-mono text-mono-sm">demo1234</span>.
            </p>
          </div>
        </form>
      </section>

      <section className="rounded-md border border-outline-variant bg-surface p-6">
        <div className="mb-4 border-b border-outline-variant pb-4">
          <h2 className="font-headline text-headline-sm text-on-surface">Notifications</h2>
          <p className="font-body text-body-md text-on-surface-variant">Choisissez les alertes que vous souhaitez recevoir.</p>
        </div>
        <ul className="divide-y divide-outline-variant">
          {notificationRows.map((row) => {
            const Icon = row.icon;
            const checked = notifications[row.key];
            return (
              <li key={row.key} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div className="flex items-start gap-3">
                  <Icon size={18} className="mt-0.5 shrink-0 text-on-surface-variant" aria-hidden="true" />
                  <div>
                    <p className="font-label text-label-lg text-on-surface">{row.title}</p>
                    <p className="font-body text-body-md text-on-surface-variant">{row.text}</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={`Activer ${row.title}`}
                  onClick={() => toggle(row.key)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-surface-container-high'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={() => toast('Vos préférences de notification ont été enregistrées.', 'success')} className="btn-primary">
            Enregistrer les préférences
          </button>
        </div>
      </section>

      <section className="rounded-md border border-error/30 bg-error-container/40 p-6">
        <h2 className="font-headline text-headline-sm text-on-error-container">Zone sensible</h2>
        <p className="mt-1 font-body text-body-md text-on-error-container/80">
          La suppression du compte est définitive dans un environnement de production. Dans cette démonstration, l’action est simulée.
        </p>
        <button type="button" onClick={() => setDialogOpen(true)} className="mt-4 inline-flex items-center gap-2 rounded border border-error px-4 py-2 font-label text-label-md text-error transition-colors hover:bg-error hover:text-on-error">
          <Trash2 size={16} aria-hidden="true" />
          Supprimer mon compte
        </button>
      </section>

      <ConfirmationDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onConfirm={() => {
          setDialogOpen(false);
          toast('La suppression de compte est désactivée dans cette démonstration.', 'info');
        }}
        title="Supprimer votre compte ?"
        description="Cette action supprimerait définitivement vos données, favoris et demandes."
        confirmLabel="Supprimer définitivement"
        tone="danger"
      />
    </div>
  );
}
