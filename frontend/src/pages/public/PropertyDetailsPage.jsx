import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  CheckCircle2,
  Heart,
  Layers,
  Mail,
  Map,
  MapPin,
  Phone,
  Ruler,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import PropertyGallery from '../../components/properties/PropertyGallery';
import PropertyGrid from '../../components/properties/PropertyGrid';
import StatusBadge from '../../components/common/StatusBadge';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import { PageSkeleton } from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import { FormInput, FormTextarea } from '../../components/forms/FormFields';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { propertyService } from '../../services/propertyService';
import { AMENITIES, CATEGORIES, TRANSACTIONS } from '../../utils/constants';
import { formatDate, formatMAD, formatNumber, formatPrice } from '../../utils/format';

const contactSchema = z.object({
  name: z.string().min(2, 'Votre nom complet est requis.'),
  email: z.string().email('Adresse email invalide.'),
  phone: z.string().min(8, 'Numéro de téléphone requis.'),
  message: z.string().min(10, 'Votre message doit contenir au moins 10 caractères.'),
});

const visitSchema = z.object({
  date: z.string().min(1, 'Choisissez une date.'),
  time: z.string().min(1, 'Choisissez un horaire.'),
  note: z.string().max(500, '500 caractères maximum.').optional(),
});

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const {
    properties,
    loading,
    getUser,
    favoriteIds,
    toggleFavorite,
    recordView,
    createInquiry,
    createVisit,
  } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const property = properties.find((item) => item.id === id);
  const owner = property ? getUser(property.ownerId) : null;
  const [phoneVisible, setPhoneVisible] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const recorded = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: user?.role === 'client' ? user.name : '',
      email: user?.role === 'client' ? user.email : '',
      phone: user?.role === 'client' ? user.phone || '' : '',
      message: property
        ? `Bonjour, je suis intéressé(e) par ${property.title} (${property.reference}). Est-il toujours disponible ?`
        : '',
    },
  });

  const visitForm = useForm({
    resolver: zodResolver(visitSchema),
    defaultValues: { date: '', time: '', note: '' },
  });

  useEffect(() => {
    recorded.current = false;
  }, [id]);

  useEffect(() => {
    if (!property || recorded.current) return;
    recorded.current = true;
    recordView(property.id);
    propertyService.incrementViews(property.id).catch(() => {});
  }, [property, recordView]);

  useEffect(() => {
    if (!property) return;
    reset((current) => ({
      ...current,
      name: user?.role === 'client' ? user.name : current.name,
      email: user?.role === 'client' ? user.email : current.email,
      phone: user?.role === 'client' ? user.phone || '' : current.phone,
      message: `Bonjour, je suis intéressé(e) par ${property.title} (${property.reference}). Est-il toujours disponible ?`,
    }));
  }, [property?.id, user?.id, reset]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading && !property) return <PageSkeleton />;

  const canPreview =
    user?.role === 'admin' || (user?.role === 'owner' && property?.ownerId === user.id);

  if (!property || (property.status !== 'published' && !canPreview)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={Building2}
          title="Ce bien n’est plus disponible"
          description="L’annonce a peut-être été retirée ou son identifiant est incorrect."
          action={<Link to="/recherche" className="btn-primary">Voir toutes les annonces</Link>}
        />
      </div>
    );
  }

  const isFavorite = favoriteIds.includes(property.id);
  const category = CATEGORIES.find((item) => item.id === property.category);
  const transaction = TRANSACTIONS.find((item) => item.value === property.transaction);
  const similar = properties
    .filter(
      (item) =>
        item.id !== property.id &&
        item.status === 'published' &&
        (item.cityId === property.cityId || item.category === property.category),
    )
    .slice(0, 3);

  const requireClient = () => {
    if (!user) {
      toast('Connectez-vous pour contacter le propriétaire.', 'info');
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return false;
    }
    if (user.role !== 'client') {
      toast('Utilisez un compte client pour contacter un propriétaire.', 'warning');
      return false;
    }
    return true;
  };

  const handleFavorite = async () => {
    if (!user) {
      toast('Connectez-vous pour sauvegarder ce bien.', 'info');
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    const result = await toggleFavorite(property.id);
    toast(result.favorited ? 'Bien sauvegardé dans vos favoris.' : 'Bien retiré de vos favoris.', result.favorited ? 'success' : 'info');
  };

  const onSubmitContact = async (values) => {
    if (!requireClient()) return;
    await createInquiry({
      propertyId: property.id,
      ownerId: property.ownerId,
      clientId: user.id,
      clientName: values.name,
      clientEmail: values.email,
      clientPhone: values.phone,
      message: values.message,
    });
    toast('Votre message a été envoyé au propriétaire.', 'success');
    reset({ ...values, message: '' });
  };

  const onSubmitVisit = async (values) => {
    if (!requireClient()) return;
    await createVisit({
      propertyId: property.id,
      ownerId: property.ownerId,
      clientId: user.id,
      clientName: user.name,
      clientPhone: user.phone || '',
      date: values.date,
      time: values.time,
      note: values.note || '',
    });
    toast('Votre demande de visite a été envoyée. Le propriétaire vous répondra rapidement.', 'success');
    setVisitOpen(false);
    visitForm.reset();
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: property.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast('Lien de l’annonce copié dans le presse-papiers.', 'info');
      }
    } catch {
      toast('Impossible de partager cette annonce.', 'error');
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link to="/recherche" className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline">
          <ArrowLeft size={18} aria-hidden="true" />
          Retour aux résultats
        </Link>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleFavorite}
            className={`inline-flex items-center gap-1.5 rounded border bg-surface px-3.5 py-2 font-label text-label-md transition-colors hover:bg-surface-container-low ${
              isFavorite ? 'border-error/40 text-error' : 'border-outline text-on-surface'
            }`}
          >
            <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} className={isFavorite ? 'text-error' : ''} aria-hidden="true" />
            <span>{isFavorite ? 'Sauvegardé' : 'Sauvegarder'}</span>
          </button>
          <button
            type="button"
            onClick={share}
            className="inline-flex items-center gap-1.5 rounded border border-outline bg-surface px-3.5 py-2 font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-low"
          >
            <Share2 size={16} aria-hidden="true" />
            <span>Partager</span>
          </button>
        </div>
      </div>

      <PropertyGallery images={property.images} title={property.title} />

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-8 lg:col-span-2">
          <section className="rounded-md border border-outline-variant bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary-container px-3 py-1 font-label text-label-md text-on-primary-container">
                  {category?.label} • {transaction?.label}
                </span>
                {property.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-3 py-1 font-label text-label-md text-on-success-container">
                    <ShieldCheck size={13} aria-hidden="true" />
                    Annonce vérifiée
                  </span>
                )}
                {property.status !== 'published' && <StatusBadge status={property.status} />}
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant">Réf : {property.reference}</span>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
              <div className="min-w-0">
                <h1 className="font-headline text-headline-lg text-on-surface">{property.title}</h1>
                <p className="mt-1 flex items-center gap-1.5 font-body text-body-lg text-on-surface-variant">
                  <MapPin size={18} className="shrink-0 text-primary" aria-hidden="true" />
                  <span>{property.address}, {property.district} — {property.city}</span>
                </p>
              </div>
              <div className="text-left lg:text-right">
                <p className="font-headline text-headline-lg tabular-nums text-primary">{formatPrice(property)}</p>
                <p className="font-body text-label-md text-on-surface-variant">
                  {property.titleDeed ? 'Titre foncier disponible' : 'Titre en cours'} •{' '}
                  {formatNumber(Math.round(property.price / Math.max(property.surface, 1)))} MAD / m²
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-outline-variant pt-4 sm:grid-cols-4">
              <div className="flex items-center gap-3">
                <Ruler size={22} className="text-primary" aria-hidden="true" />
                <div>
                  <p className="font-label text-label-md text-on-surface-variant">Surface</p>
                  <p className="font-title text-title-md tabular-nums text-on-surface">{formatNumber(property.surface)} m²</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <BedDouble size={22} className="text-primary" aria-hidden="true" />
                <div>
                  <p className="font-label text-label-md text-on-surface-variant">Chambres</p>
                  <p className="font-title text-title-md tabular-nums text-on-surface">{property.bedrooms} chambres</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Bath size={22} className="text-primary" aria-hidden="true" />
                <div>
                  <p className="font-label text-label-md text-on-surface-variant">Salles de bain</p>
                  <p className="font-title text-title-md tabular-nums text-on-surface">{property.bathrooms} salles de bain</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Layers size={22} className="text-primary" aria-hidden="true" />
                <div>
                  <p className="font-label text-label-md text-on-surface-variant">Étage</p>
                  <p className="font-title text-title-md tabular-nums text-on-surface">{property.floor || 'Rez-de-chaussée'}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-md border border-outline-variant bg-surface p-6">
            <h2 className="font-headline text-headline-md text-on-surface">Description du bien</h2>
            <p className="mt-3 max-w-prose text-pretty font-body text-body-lg text-on-surface-variant">
              {property.description}
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-outline-variant pt-4 sm:grid-cols-4">
              <div>
                <dt className="font-label text-label-md text-on-surface-variant">Année de construction</dt>
                <dd className="font-title text-title-md text-on-surface tabular-nums">{property.yearBuilt || '—'}</dd>
              </div>
              <div>
                <dt className="font-label text-label-md text-on-surface-variant">État</dt>
                <dd className="font-title text-title-md text-on-surface">{property.condition || '—'}</dd>
              </div>
              <div>
                <dt className="font-label text-label-md text-on-surface-variant">Meublé</dt>
                <dd className="font-title text-title-md text-on-surface">{property.furnished ? 'Oui' : 'Non'}</dd>
              </div>
              <div>
                <dt className="font-label text-label-md text-on-surface-variant">Publié le</dt>
                <dd className="font-title text-title-md text-on-surface">{formatDate(property.publishedAt || property.createdAt)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-md border border-outline-variant bg-surface p-6">
            <h2 className="font-headline text-headline-md text-on-surface">Équipements et commodités</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {property.amenities?.map((amenity) => (
                <div key={amenity} className="flex items-center gap-2 font-body text-body-md text-on-surface">
                  <CheckCircle2 size={18} className="shrink-0 text-success" aria-hidden="true" />
                  <span>{AMENITIES.find((item) => item.id === amenity)?.label || amenity}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-md border border-outline-variant bg-surface p-6">
            <h2 className="font-headline text-headline-md text-on-surface">Localisation</h2>
            <div className="mt-4 flex h-56 flex-col items-center justify-center gap-2 rounded-md border border-outline-variant bg-primary-container text-primary">
              <Map size={30} aria-hidden="true" />
              <span className="font-title text-title-md">{property.district}, {property.city}</span>
              <span className="font-body text-body-md text-on-surface-variant">{property.address}</span>
              <span className="font-body text-label-md text-on-surface-variant">
                Quartier desservi par les commerces, écoles et transports
              </span>
            </div>
          </section>
        </div>

        <aside className="sticky top-24 flex flex-col gap-5 rounded-md border border-outline-variant bg-surface p-6 shadow-sm">
          <div className="flex items-center gap-3 border-b border-outline-variant pb-4">
            <Avatar src={owner?.avatar} name={owner?.name || property.contactName} size="lg" />
            <div className="min-w-0">
              <p className="font-title text-title-md text-on-surface">{owner?.name || property.contactName}</p>
              <p className="font-body text-label-md text-on-surface-variant">
                {owner?.verified ? 'Propriétaire vérifié' : 'Propriétaire'} • Membre depuis {owner?.memberSince || '2023'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPhoneVisible((current) => !current)}
            className="flex w-full items-center justify-center gap-2 rounded border border-primary bg-primary-container px-4 py-2.5 font-label text-label-lg text-on-primary-container transition-opacity hover:opacity-90"
          >
            <Phone size={16} aria-hidden="true" />
            <span className="tabular-nums">{phoneVisible ? property.contactPhone || owner?.phone : 'Afficher le numéro'}</span>
          </button>

          <div id="contact" className="scroll-mt-24">
            <form onSubmit={handleSubmit(onSubmitContact)} className="flex flex-col gap-3">
              <h3 className="font-title text-title-md text-on-surface">Contacter le propriétaire</h3>
              {!user && (
                <p className="rounded bg-primary-container px-3 py-2 font-body text-label-md text-on-primary-container">
                  <Link to={`/login?redirect=${encodeURIComponent(location.pathname)}`} className="underline">Connectez-vous</Link>{' '}
                  pour envoyer votre demande.
                </p>
              )}
              <FormInput
                id="contact-name"
                placeholder="Votre nom complet"
                error={errors.name?.message}
                inputClassName="py-2"
                {...register('name')}
              />
              <FormInput
                id="contact-email"
                type="email"
                placeholder="Votre email"
                error={errors.email?.message}
                inputClassName="py-2"
                {...register('email')}
              />
              <FormInput
                id="contact-phone"
                type="tel"
                placeholder="+212 6 XX XX XX XX"
                error={errors.phone?.message}
                inputClassName="py-2 tabular-nums"
                {...register('phone')}
              />
              <FormTextarea
                id="contact-message"
                rows={3}
                placeholder="Votre message"
                error={errors.message?.message}
                inputClassName="py-2"
                {...register('message')}
              />
              <button type="submit" disabled={isSubmitting} className="w-full rounded bg-primary py-2.5 font-label text-label-lg text-on-primary transition-opacity hover:opacity-95 disabled:opacity-60">
                {isSubmitting ? 'Envoi…' : 'Envoyer un message'}
              </button>
            </form>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!requireClient()) return;
              setVisitOpen(true);
            }}
            className="flex w-full items-center justify-center gap-2 rounded bg-secondary py-2.5 font-label text-label-lg text-on-secondary transition-opacity hover:opacity-95"
          >
            <CalendarDays size={17} aria-hidden="true" />
            Demander une visite
          </button>

          <div className="flex items-center gap-2 border-t border-outline-variant pt-3 font-body text-label-md text-on-surface-variant">
            <ShieldCheck size={15} className="text-success" aria-hidden="true" />
            Annonce contrôlée par la modération MAROC IMMO
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Biens similaires</h2>
              <p className="mt-1 font-body text-body-md text-on-surface-variant">
                D’autres opportunités à {property.city} et alentours.
              </p>
            </div>
            <Link to={`/villes/${property.cityId}`} className="font-label text-label-lg text-primary hover:underline">
              Voir tous les biens à {property.city}
            </Link>
          </div>
          <PropertyGrid properties={similar} />
        </section>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface p-4">
        <p className="flex items-center gap-2 font-body text-body-md text-on-surface-variant">
          <Mail size={16} aria-hidden="true" />
          Une question sur cette annonce ? Écrivez à contact@marocimmo.ma
        </p>
        <Link to="/recherche" className="font-label text-label-md text-primary hover:underline">
          Rechercher un autre bien
        </Link>
      </div>

      <Modal
        open={visitOpen}
        onClose={() => setVisitOpen(false)}
        title="Demander une visite"
        description={`${property.title} — ${property.city}, ${property.district}`}
        footer={
          <>
            <button type="button" onClick={() => setVisitOpen(false)} className="btn-outline">
              Annuler
            </button>
            <button type="submit" form="visit-form" disabled={visitForm.formState.isSubmitting} className="btn-primary disabled:opacity-60">
              {visitForm.formState.isSubmitting ? 'Envoi…' : 'Envoyer la demande'}
            </button>
          </>
        }
      >
        <form id="visit-form" onSubmit={visitForm.handleSubmit(onSubmitVisit)} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              id="visit-date"
              type="date"
              label="Date souhaitée"
              min={new Date().toISOString().slice(0, 10)}
              error={visitForm.formState.errors.date?.message}
              {...visitForm.register('date')}
            />
            <FormInput
              id="visit-time"
              type="time"
              label="Horaire souhaité"
              error={visitForm.formState.errors.time?.message}
              {...visitForm.register('time')}
            />
          </div>
          <FormTextarea
            id="visit-note"
            label="Message (facultatif)"
            rows={3}
            placeholder="Précisez vos disponibilités ou vos questions…"
            error={visitForm.formState.errors.note?.message}
            {...visitForm.register('note')}
          />
          <div className="rounded bg-surface-container-low p-3 font-body text-label-md text-on-surface-variant">
            Propriétaire : {owner?.name || property.contactName} • {property.city}
          </div>
        </form>
      </Modal>
    </div>
  );
}
