import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BadgeCheck, Save, ShieldCheck } from 'lucide-react';
import { FormInput, FormSelect } from '../forms/FormFields';
import Avatar from '../common/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { CITIES } from '../../utils/constants';
import { formatDate } from '../../utils/format';

const schema = z.object({
  name: z.string().min(2, 'Votre nom complet est requis.'),
  email: z.string().email('Adresse email invalide.'),
  phone: z.string().min(8, 'Numéro de téléphone requis.'),
  city: z.string().min(1, 'Sélectionnez une ville.'),
  preferredCity: z.string().optional(),
  bio: z.string().max(400, '400 caractères maximum.').optional(),
});

export default function ProfilePanel({ role = 'client' }) {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const isOwner = role === 'owner';
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      city: user?.city || 'Casablanca',
      preferredCity: user?.preferredCity || user?.city || 'Casablanca',
      bio: user?.bio || '',
    },
  });

  const onSubmit = async (values) => {
    try {
      const updated = await updateProfile(values);
      reset({
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        city: updated.city,
        preferredCity: updated.preferredCity || updated.city,
        bio: updated.bio || '',
      });
      toast('Votre profil a été mis à jour.', 'success');
    } catch (error) {
      toast(error.message || 'Impossible de mettre à jour le profil.', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <section className="flex flex-col items-center gap-3 rounded-md border border-outline-variant bg-surface p-6 text-center">
        <Avatar src={user?.avatar} name={user?.name} size="xl" />
        <div>
          <h2 className="font-headline text-headline-sm text-on-surface">{user?.name}</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {isOwner ? user?.jobTitle || 'Propriétaire' : 'Client'} • {user?.city}
          </p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-label-md ${user?.verified ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container'}`}>
          {user?.verified ? <BadgeCheck size={14} aria-hidden="true" /> : <ShieldCheck size={14} aria-hidden="true" />}
          {user?.verified ? 'Compte vérifié' : 'Vérification en attente'}
        </span>
        <dl className="mt-2 w-full space-y-2 border-t border-outline-variant pt-4 text-left">
          <div className="flex items-center justify-between gap-2">
            <dt className="font-body text-label-md text-on-surface-variant">Membre depuis</dt>
            <dd className="font-label text-label-md text-on-surface">{user?.memberSince || '2024'}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="font-body text-label-md text-on-surface-variant">Rôle</dt>
            <dd className="font-label text-label-md text-on-surface">{isOwner ? 'Propriétaire' : 'Client'}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="font-body text-label-md text-on-surface-variant">Dernière connexion</dt>
            <dd className="font-label text-label-md text-on-surface">{formatDate(new Date())}</dd>
          </div>
        </dl>
        {isOwner && (
          <p className="mt-1 rounded bg-primary-container px-3 py-2 font-body text-label-md text-on-primary-container">
            Vos annonces sont vérifiées individuellement par l’équipe de modération avant publication.
          </p>
        )}
      </section>

      <section className="rounded-md border border-outline-variant bg-surface p-6 lg:col-span-2">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-4">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Informations personnelles</h2>
            <p className="mt-0.5 font-body text-body-md text-on-surface-variant">
              Ces coordonnées sont utilisées pour vos demandes et vos annonces.
            </p>
          </div>
          <span className="font-label text-label-md text-on-surface-variant">Modifiables à tout moment</span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput id="profile-name" label="Nom complet" error={errors.name?.message} {...register('name')} />
            <FormInput id="profile-email" type="email" label="Adresse email" error={errors.email?.message} {...register('email')} />
            <FormInput id="profile-phone" type="tel" label="Téléphone" inputClassName="tabular-nums" error={errors.phone?.message} {...register('phone')} />
            <FormSelect id="profile-city" label="Ville" error={errors.city?.message} {...register('city')}>
              {CITIES.map((city) => (
                <option key={city.id} value={city.name}>{city.name}</option>
              ))}
            </FormSelect>
            {!isOwner && (
              <FormSelect id="profile-preferred" label="Ville préférée" error={errors.preferredCity?.message} {...register('preferredCity')}>
                {CITIES.map((city) => (
                  <option key={city.id} value={city.name}>{city.name}</option>
                ))}
              </FormSelect>
            )}
          </div>
          {isOwner && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="profile-bio" className="field-label">Présentation (facultatif)</label>
              <textarea id="profile-bio" rows={3} className="field-input resize-y" placeholder="Présentez votre activité immobilière…" {...register('bio')} />
              {errors.bio?.message && <p className="field-error">{errors.bio.message}</p>}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-outline-variant pt-4">
            {isDirty && <span className="font-body text-label-md text-warning">Modifications non enregistrées</span>}
            <button type="submit" disabled={isSubmitting || !isDirty} className="btn-primary disabled:opacity-50">
              <Save size={16} aria-hidden="true" />
              {isSubmitting ? 'Enregistrement…' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
