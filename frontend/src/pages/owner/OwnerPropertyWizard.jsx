import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  CircleDollarSign,
  FileText,
  ImageIcon,
  Info,
  MapPin,
  Phone,
  Save,
  Send,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { FormInput, FormSelect, FormTextarea } from '../../components/forms/FormFields';
import ImageUploader from '../../components/forms/ImageUploader';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { AMENITIES, CATEGORIES, CITIES } from '../../utils/constants';
import { formatNumber } from '../../utils/format';

const CURRENT_YEAR = new Date().getFullYear();

const schema = z.object({
  title: z.string().min(10, 'Le titre doit contenir au moins 10 caractères.').max(120, '120 caractères maximum.'),
  description: z.string().min(50, 'La description doit contenir au moins 50 caractères.').max(3000, '3 000 caractères maximum.'),
  transaction: z.enum(['sale', 'rent'], { message: 'Choisissez le type de transaction.' }),
  category: z.string().min(1, 'Choisissez une catégorie.'),
  city: z.string().min(1, 'Choisissez une ville.'),
  district: z.string().min(2, 'Indiquez le quartier.'),
  address: z.string().min(5, 'Indiquez une adresse précise.'),
  price: z.coerce.number({ message: 'Indiquez un prix valide.' }).min(1000, 'Le prix doit être supérieur à 1 000 MAD.'),
  surface: z.coerce.number({ message: 'Indiquez une surface valide.' }).min(5, 'La surface doit être supérieure à 5 m².'),
  bedrooms: z.coerce.number({ message: 'Indiquez un nombre valide.' }).min(0, 'Nombre invalide.').max(30, 'Nombre invalide.'),
  bathrooms: z.coerce.number({ message: 'Indiquez un nombre valide.' }).min(0, 'Nombre invalide.').max(30, 'Nombre invalide.'),
  floorNumber: z.coerce.number({ message: 'Indiquez un étage valide.' }).min(0, 'Étage invalide.').max(120, 'Étage invalide.'),
  totalFloors: z.coerce.number({ message: 'Indiquez un nombre valide.' }).min(0, 'Nombre invalide.').max(120, 'Nombre invalide.'),
  yearBuilt: z.coerce.number({ message: 'Indiquez une année valide.' }).min(1900, 'Année invalide.').max(CURRENT_YEAR + 2, 'Année invalide.'),
  condition: z.string().min(1, 'Choisissez l’état du bien.'),
  furnished: z.boolean(),
  titleDeed: z.boolean(),
  amenities: z.array(z.string()).min(1, 'Sélectionnez au moins un équipement.'),
  images: z.array(z.string()).min(1, 'Ajoutez au moins une photo.').max(10, '10 photos maximum.'),
  contactName: z.string().min(2, 'Votre nom est requis.'),
  contactPhone: z.string().min(8, 'Un numéro de téléphone est requis.'),
  contactEmail: z.string().email('Adresse email invalide.'),
});

const STEPS = [
  { id: 1, key: 'infos', label: 'Infos', icon: Info, fields: ['title', 'description'] },
  { id: 2, key: 'transaction', label: 'Type', icon: CircleDollarSign, fields: ['transaction', 'category'] },
  { id: 3, key: 'location', label: 'Lieu', icon: MapPin, fields: ['city', 'district', 'address'] },
  { id: 4, key: 'details', label: 'Détails', icon: Building2, fields: ['price', 'surface', 'bedrooms', 'bathrooms', 'floorNumber', 'totalFloors', 'yearBuilt', 'condition', 'furnished', 'titleDeed'] },
  { id: 5, key: 'amenities', label: 'Atouts', icon: Sparkles, fields: ['amenities'] },
  { id: 6, key: 'photos', label: 'Photos', icon: ImageIcon, fields: ['images'] },
  { id: 7, key: 'contact', label: 'Contact', icon: UserRound, fields: ['contactName', 'contactPhone', 'contactEmail'] },
  { id: 8, key: 'preview', label: 'Aperçu', icon: FileText, fields: [] },
];

const CONDITIONS = ['Neuf', 'Excellent état', 'Rénové avec soin', 'Bon état', 'À rénover', 'Prêt à construire'];

function buildDefaults(user) {
  return {
    title: '',
    description: '',
    transaction: 'sale',
    category: 'appartement',
    city: user?.city && CITIES.some((city) => city.name === user.city) ? user.city : 'Casablanca',
    district: '',
    address: '',
    price: '',
    surface: '',
    bedrooms: 2,
    bathrooms: 1,
    floorNumber: 0,
    totalFloors: 0,
    yearBuilt: CURRENT_YEAR,
    condition: 'Bon état',
    furnished: false,
    titleDeed: true,
    amenities: [],
    images: [],
    contactName: user?.name || '',
    contactPhone: user?.phone || '',
    contactEmail: user?.email || '',
  };
}

function fromProperty(property) {
  return {
    title: property.title || '',
    description: property.description || '',
    transaction: property.transaction || 'sale',
    category: property.category || 'appartement',
    city: property.city || 'Casablanca',
    district: property.district || '',
    address: property.address || '',
    price: property.price ?? '',
    surface: property.surface ?? '',
    bedrooms: property.bedrooms ?? 0,
    bathrooms: property.bathrooms ?? 0,
    floorNumber: property.floorNumber ?? 0,
    totalFloors: property.totalFloors ?? 0,
    yearBuilt: property.yearBuilt ?? CURRENT_YEAR,
    condition: property.condition || 'Bon état',
    furnished: Boolean(property.furnished),
    titleDeed: Boolean(property.titleDeed),
    amenities: property.amenities || [],
    images: property.images || [],
    contactName: property.contactName || '',
    contactPhone: property.contactPhone || '',
    contactEmail: property.contactEmail || '',
  };
}

export default function OwnerPropertyWizard() {
  const { id } = useParams();
  const { user } = useAuth();
  const { properties, loading, createProperty, updateProperty, submitProperty } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const existing = id ? properties.find((property) => property.id === id) : null;
  const isEdit = Boolean(id);
  const [step, setStep] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);
  const [savedId, setSavedId] = useState(id || null);
  const [savingDraft, setSavingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: buildDefaults(user),
    mode: 'onBlur',
  });

  useEffect(() => {
    if (existing && existing.ownerId === user?.id) {
      reset(fromProperty(existing));
      setSavedId(existing.id);
    }
  }, [existing?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isEdit) {
      reset(buildDefaults(user));
    }
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const values = watch();
  const city = CITIES.find((item) => item.name === values.city) || CITIES[0];
  const selectedCategory = CATEGORIES.find((item) => item.id === values.category);
  const currentStep = STEPS[step];
  const CurrentStepIcon = currentStep.icon;
  const canAccess = (index) => index <= maxVisited;

  const goTo = (index) => {
    if (!canAccess(index)) return;
    setStep(index);
  };

  const validateStep = async () => {
    setFormError('');
    const valid = await trigger(currentStep.fields, { shouldFocus: true });
    if (!valid) {
      setFormError('Veuillez corriger les champs signalés avant de continuer.');
      return false;
    }
    return true;
  };

  const next = async (event) => {
    // The footer swaps this button for the submit button on the final step.
    // React reuses the DOM node, so without preventDefault the browser submits
    // the form as the default action of the same click.
    event?.preventDefault();
    if (step === STEPS.length - 1) return;
    if (!(await validateStep())) return;
    const nextIndex = Math.min(step + 1, STEPS.length - 1);
    setStep(nextIndex);
    setMaxVisited((current) => Math.max(current, nextIndex));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const previous = () => {
    setFormError('');
    setStep((current) => Math.max(0, current - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toPayload = (data) => ({
    ...data,
    cityId: (CITIES.find((item) => item.name === data.city) || CITIES[0]).id,
    price: Number(data.price),
    surface: Number(data.surface),
    bedrooms: Number(data.bedrooms),
    bathrooms: Number(data.bathrooms),
    floorNumber: Number(data.floorNumber),
    totalFloors: Number(data.totalFloors),
    yearBuilt: Number(data.yearBuilt),
    floor: Number(data.totalFloors) > 0 ? `${data.floorNumber === 0 ? 'RDC' : `${data.floorNumber}e`} / ${data.totalFloors} étages` : data.floorNumber === 0 ? 'Rez-de-chaussée' : `${data.floorNumber}e étage`,
    verified: existing?.verified ?? false,
    rejectionReason: null,
    adminMessage: null,
  });

  const saveDraft = async () => {
    setSavingDraft(true);
    setFormError('');
    try {
      const payload = toPayload(getValues());
      if (!payload.title.trim()) {
        toast('Ajoutez au moins un titre pour enregistrer le brouillon.', 'warning');
        setStep(0);
        return;
      }
      if (savedId) {
        const updated = await updateProperty(savedId, { ...payload, status: existing?.status === 'published' ? 'published' : 'draft' });
        setSavedId(updated.id);
      } else {
        const created = await createProperty(payload, 'draft');
        setSavedId(created.id);
        navigate(`/owner/properties/${created.id}/edit`, { replace: true });
      }
      toast('Annonce enregistrée en brouillon. Vous pourrez la compléter plus tard.', 'success');
    } catch (error) {
      toast(error.message || 'Impossible d’enregistrer le brouillon.', 'error');
    } finally {
      setSavingDraft(false);
    }
  };

  const submitAll = async () => {
    setFormError('');
    const valid = await trigger();
    if (!valid) {
      const firstInvalid = STEPS.findIndex((item) => item.fields.some((field) => errors[field]));
      const target = firstInvalid === -1 ? 0 : firstInvalid;
      setStep(target);
      setMaxVisited((current) => Math.max(current, target));
      setFormError('Certains champs sont incomplets. Vérifiez les étapes en rouge.');
      toast('Le dossier est incomplet. Consultez les champs signalés.', 'error');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSubmitting(true);
    try {
      const payload = toPayload(getValues());
      let targetId = savedId;
      let reference = existing?.reference;
      if (targetId) {
        const updated = await updateProperty(targetId, { ...payload, status: existing?.status === 'published' ? 'published' : 'pending', submittedAt: new Date().toISOString().slice(0, 10) });
        reference = updated.reference;
      } else {
        const created = await createProperty(payload, 'pending');
        targetId = created.id;
        reference = created.reference;
      }
      await submitProperty(targetId).catch(() => {});
      setSuccess({ id: targetId, reference: reference || 'REF-EN-ATTENTE' });
      toast('Votre annonce a été envoyée pour validation.', 'success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      toast(error.message || 'Impossible de soumettre l’annonce.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleAmenity = (amenity) => {
    const current = getValues('amenities') || [];
    const nextValue = current.includes(amenity) ? current.filter((item) => item !== amenity) : [...current, amenity];
    setValue('amenities', nextValue, { shouldValidate: true, shouldDirty: true });
  };

  const progress = success ? 100 : Math.round(((step + 1) / STEPS.length) * 100);

  if (isEdit && loading && !existing) {
    return <div className="h-72 animate-pulse rounded-md bg-surface-container" />;
  }

  if (isEdit && !existing) {
    return (
      <div className="rounded-md border border-outline-variant bg-surface p-8 text-center">
        <h2 className="font-headline text-headline-sm text-on-surface">Annonce introuvable</h2>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">Cette annonce n’existe plus ou ne vous appartient pas.</p>
        <Link to="/owner/properties" className="btn-primary mt-4">Retour à mes annonces</Link>
      </div>
    );
  }

  if (existing && existing.ownerId !== user?.id) {
    return (
      <div className="rounded-md border border-error/40 bg-error-container/40 p-8 text-center">
        <h2 className="font-headline text-headline-sm text-on-error-container">Accès refusé</h2>
        <p className="mt-1 font-body text-body-md text-on-error-container">Cette annonce appartient à un autre propriétaire.</p>
        <Link to="/owner/properties" className="btn-primary mt-4">Retour à mes annonces</Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-md border border-success/40 bg-surface p-8 text-center shadow-sm">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success-container text-on-success-container">
          <CheckCircle2 size={30} aria-hidden="true" />
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">Votre annonce a été envoyée pour validation.</h2>
        <p className="max-w-md font-body text-body-lg text-on-surface-variant">
          Conformément à notre charte qualité, votre bien sera visible publiquement sur MAROC IMMO uniquement après
          vérification et approbation par un administrateur.
        </p>
        <span className="rounded-full bg-warning-container px-3 py-1 font-mono text-mono-sm text-on-warning-container">
          Référence : {success.reference} • En attente
        </span>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link to="/owner/properties" className="btn-primary">Voir mes annonces</Link>
          <Link to="/owner" className="btn-outline">Retour au tableau de bord</Link>
        </div>
        <p className="mt-2 font-body text-label-md text-on-surface-variant">
          Délai de validation habituel : moins de 24 h.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/owner/properties" className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> Retour à mes annonces
        </Link>
        {existing && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-mono-sm text-on-surface-variant">{existing.reference}</span>
            <StatusBadge status={existing.status} />
          </div>
        )}
      </div>

      {existing?.rejectionReason && (
        <div className="rounded-md border border-error/40 bg-error-container/50 p-4">
          <p className="font-label text-label-md text-on-error-container">Motif du rejet par la modération :</p>
          <p className="mt-1 font-body text-body-md text-on-surface">{existing.rejectionReason}</p>
        </div>
      )}
      {existing?.adminMessage && (
        <div className="rounded-md border border-warning/40 bg-warning-container p-4">
          <p className="font-label text-label-md text-on-warning-container">Modifications demandées :</p>
          <p className="mt-1 font-body text-body-md text-on-surface">{existing.adminMessage}</p>
        </div>
      )}

      <nav className="overflow-x-auto rounded-md border border-outline-variant bg-surface p-4" aria-label="Étapes de publication">
        <ol className="flex w-full items-center justify-between gap-0 sm:min-w-max sm:gap-1">
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            const done = index < step || (index <= maxVisited && index !== step);
            const active = index === step;
            const hasError = item.fields.some((field) => errors[field]);
            return (
              <li key={item.id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  disabled={!canAccess(index)}
                  aria-current={active ? 'step' : undefined}
                  className={`flex items-center gap-2 rounded px-0.5 py-1 transition-colors sm:px-1.5 ${canAccess(index) ? 'hover:bg-surface-container-low' : 'cursor-not-allowed opacity-60'}`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-label text-label-md tabular-nums ${
                      active
                        ? 'bg-primary text-on-primary'
                        : hasError
                          ? 'bg-error-container text-on-error-container'
                          : done
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-primary-container text-on-primary-container'
                    }`}
                  >
                    {done && !active ? <Check size={14} aria-hidden="true" /> : item.id}
                  </span>
                  <span className={`hidden font-label text-label-md sm:inline ${active ? 'text-primary' : hasError ? 'text-error' : 'text-on-surface-variant'}`}>
                    {item.label}
                  </span>
                </button>
                {index < STEPS.length - 1 && <span className="hidden h-px w-2 shrink-0 bg-outline-variant sm:block" aria-hidden="true" />}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="h-1.5 overflow-hidden rounded-full bg-surface-container">
        <div className="h-full rounded-full bg-secondary transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <form onSubmit={handleSubmit(submitAll)} noValidate className="flex flex-col gap-6 rounded-md border border-outline-variant bg-surface p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-4">
          <div>
            <p className="font-label text-label-md uppercase tracking-wider text-secondary">
              Étape {step + 1} sur {STEPS.length}
            </p>
            <h2 className="mt-0.5 font-headline text-headline-md text-on-surface">{currentStep.label}</h2>
          </div>
          {CurrentStepIcon && <CurrentStepIcon size={24} className="text-primary" aria-hidden="true" />}
        </div>

        {formError && (
          <p className="rounded border border-error/30 bg-error-container px-4 py-2.5 font-body text-body-md text-on-error-container" role="alert">
            {formError}
          </p>
        )}

        {step === 0 && (
          <section className="flex flex-col gap-5">
            <p className="font-body text-body-md text-on-surface-variant">
              Un titre clair et une description détaillée augmentent vos chances de recevoir des contacts qualifiés.
            </p>
            <FormInput
              id="wizard-title"
              label="Titre de l’annonce"
              required
              placeholder="Ex. Appartement lumineux avec terrasse — Racine"
              error={errors.title?.message}
              hint={`${values.title?.length || 0}/120 caractères`}
              {...register('title')}
            />
            <FormTextarea
              id="wizard-description"
              label="Description détaillée"
              required
              rows={7}
              placeholder="Décrivez le bien, ses atouts, l’environnement et les commodités…"
              error={errors.description?.message}
              hint={`${values.description?.length || 0}/3 000 caractères — minimum 50`}
              {...register('description')}
            />
          </section>
        )}

        {step === 1 && (
          <section className="flex flex-col gap-5">
            <p className="font-body text-body-md text-on-surface-variant">Indiquez la nature de l’opération et le type de bien.</p>
            <fieldset className="flex flex-col gap-2">
              <legend className="field-label mb-1">Type de transaction <span className="text-error">*</span></legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { value: 'sale', title: 'Achat / Vente', text: 'Le bien est proposé à la vente.' },
                  { value: 'rent', title: 'Location', text: 'Le bien est proposé à la location.' },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded border-2 p-4 transition-colors ${
                      values.transaction === option.value ? 'border-primary bg-primary-container/40' : 'border-outline hover:border-primary/50'
                    }`}
                  >
                    <input type="radio" value={option.value} className="mt-1 h-4 w-4 text-primary focus:ring-primary" {...register('transaction')} />
                    <span>
                      <span className="block font-title text-title-md text-on-surface">{option.title}</span>
                      <span className="block font-body text-label-md text-on-surface-variant">{option.text}</span>
                    </span>
                  </label>
                ))}
              </div>
              {errors.transaction?.message && <p className="field-error">{errors.transaction.message}</p>}
            </fieldset>

            <FormSelect id="wizard-category" label="Catégorie de bien" required error={errors.category?.message} {...register('category')}>
              {CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>{category.label}</option>
              ))}
            </FormSelect>
            <p className="rounded bg-surface-container-low p-3 font-body text-label-md text-on-surface-variant">
              {selectedCategory?.description} — vous pourrez préciser les caractéristiques à l’étape suivante.
            </p>
          </section>
        )}

        {step === 2 && (
          <section className="flex flex-col gap-5">
            <p className="font-body text-body-md text-on-surface-variant">Où se situe le bien ? La localisation est essentielle pour les recherches.</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormSelect id="wizard-city" label="Ville" required error={errors.city?.message} {...register('city')}>
                {CITIES.map((item) => (
                  <option key={item.id} value={item.name}>{item.name}</option>
                ))}
              </FormSelect>
              <FormSelect id="wizard-district" label="Quartier" required error={errors.district?.message} {...register('district')}>
                <option value="">Sélectionnez un quartier</option>
                {city.districts.map((district) => (
                  <option key={district} value={district}>{district}</option>
                ))}
                <option value="Autre quartier">Autre quartier</option>
              </FormSelect>
            </div>
            <FormInput id="wizard-address" label="Adresse précise" required placeholder="Ex. Boulevard Massira Al Khadra, Racine" error={errors.address?.message} {...register('address')} />
            <div className="flex items-start gap-3 rounded border border-outline-variant bg-surface-container-low p-4">
              <MapPin size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <p className="font-body text-body-md text-on-surface-variant">
                L’adresse exacte n’est jamais affichée publiquement : seule la zone (ville et quartier) est visible par les clients.
              </p>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="flex flex-col gap-5">
            <p className="font-body text-body-md text-on-surface-variant">Renseignez le prix et les caractéristiques principales du bien.</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput id="wizard-price" type="number" label="Prix (MAD)" required placeholder="Ex. 2450000" error={errors.price?.message} inputClassName="tabular-nums" {...register('price')} />
              <FormInput id="wizard-surface" type="number" label="Surface (m²)" required placeholder="Ex. 145" error={errors.surface?.message} inputClassName="tabular-nums" {...register('surface')} />
              <FormInput id="wizard-bedrooms" type="number" label="Chambres" required error={errors.bedrooms?.message} inputClassName="tabular-nums" {...register('bedrooms')} />
              <FormInput id="wizard-bathrooms" type="number" label="Salles de bain" required error={errors.bathrooms?.message} inputClassName="tabular-nums" {...register('bathrooms')} />
              <FormInput id="wizard-floor" type="number" label="Étage du bien" required error={errors.floorNumber?.message} inputClassName="tabular-nums" {...register('floorNumber')} />
              <FormInput id="wizard-total-floors" type="number" label="Nombre d’étages de l’immeuble" required error={errors.totalFloors?.message} inputClassName="tabular-nums" {...register('totalFloors')} />
              <FormInput id="wizard-year" type="number" label="Année de construction" required error={errors.yearBuilt?.message} inputClassName="tabular-nums" {...register('yearBuilt')} />
              <FormSelect id="wizard-condition" label="État du bien" required error={errors.condition?.message} {...register('condition')}>
                {CONDITIONS.map((condition) => (
                  <option key={condition} value={condition}>{condition}</option>
                ))}
              </FormSelect>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-2 rounded border border-outline-variant bg-surface-container-low p-3 font-body text-body-md text-on-surface">
                <input type="checkbox" className="h-4 w-4 rounded border-outline text-primary focus:ring-primary" {...register('furnished')} />
                Bien meublé
              </label>
              <label className="flex items-center gap-2 rounded border border-outline-variant bg-surface-container-low p-3 font-body text-body-md text-on-surface">
                <input type="checkbox" className="h-4 w-4 rounded border-outline text-primary focus:ring-primary" {...register('titleDeed')} />
                Titre foncier disponible
              </label>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="flex flex-col gap-5">
            <p className="font-body text-body-md text-on-surface-variant">Sélectionnez les équipements et atouts du bien.</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {AMENITIES.map((amenity) => {
                const selected = (values.amenities || []).includes(amenity.id);
                return (
                  <label
                    key={amenity.id}
                    className={`flex cursor-pointer items-center gap-2 rounded border p-3 font-body text-body-md transition-colors ${
                      selected ? 'border-primary bg-primary-container text-on-primary-container' : 'border-outline bg-surface text-on-surface hover:border-primary/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleAmenity(amenity.id)}
                      className="h-4 w-4 rounded border-outline text-primary focus:ring-primary"
                    />
                    <span>{amenity.label}</span>
                  </label>
                );
              })}
            </div>
            {errors.amenities?.message && <p className="field-error">{errors.amenities.message}</p>}
          </section>
        )}

        {step === 5 && (
          <section className="flex flex-col gap-5">
            <p className="font-body text-body-md text-on-surface-variant">
              Ajoutez jusqu’à 10 photos de qualité. La première sera utilisée comme photo de couverture.
            </p>
            <ImageUploader
              value={values.images || []}
              onChange={(images) => setValue('images', images, { shouldValidate: true, shouldDirty: true })}
              max={10}
              error={errors.images?.message}
            />
            <div className="flex items-start gap-3 rounded border border-outline-variant bg-surface-container-low p-4">
              <Info size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <p className="font-body text-body-md text-on-surface-variant">
                Conseils : privilégiez la lumière naturelle, évitez les photos floues et ajoutez au moins une photo de la façade ou de la terrasse.
              </p>
            </div>
          </section>
        )}

        {step === 6 && (
          <section className="flex flex-col gap-5">
            <p className="font-body text-body-md text-on-surface-variant">Ces coordonnées seront utilisées par les clients pour vous contacter.</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput id="wizard-contact-name" label="Nom du contact" required error={errors.contactName?.message} {...register('contactName')} />
              <FormInput id="wizard-contact-phone" type="tel" label="Téléphone" required error={errors.contactPhone?.message} inputClassName="tabular-nums" {...register('contactPhone')} />
            </div>
            <FormInput id="wizard-contact-email" type="email" label="Email de contact" required error={errors.contactEmail?.message} {...register('contactEmail')} />
            <div className="flex items-start gap-3 rounded border border-outline-variant bg-surface-container-low p-4">
              <Phone size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              <p className="font-body text-body-md text-on-surface-variant">
                Votre numéro n’est affiché qu’aux clients connectés ayant cliqué sur « Afficher le numéro ».
              </p>
            </div>
          </section>
        )}

        {step === 7 && (
          <section className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-body text-body-md text-on-surface-variant">
                Vérifiez l’aperçu de votre annonce avant de la soumettre à la modération.
              </p>
              <span className="rounded-full bg-warning-container px-3 py-1 font-label text-label-md text-on-warning-container">
                En attente d’approbation après envoi
              </span>
            </div>

            <div className="overflow-hidden rounded-md border border-outline-variant">
              <div className="relative aspect-[16/7] bg-surface-container">
                {values.images?.[0] ? (
                  <img src={values.images[0]} alt="Photo de couverture" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center font-body text-body-md text-on-surface-variant">Aucune photo sélectionnée</div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-secondary px-2.5 py-1 font-label text-label-md text-on-secondary">
                  {selectedCategory?.label} • {values.transaction === 'rent' ? 'Location' : 'Achat'}
                </span>
              </div>
              <div className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-headline text-headline-sm text-on-surface">{values.title || 'Titre de l’annonce'}</h3>
                    <p className="mt-1 flex items-center gap-1.5 font-body text-body-md text-on-surface-variant">
                      <MapPin size={15} aria-hidden="true" /> {values.district || 'Quartier'}, {values.city}
                    </p>
                  </div>
                  <p className="font-headline text-headline-sm tabular-nums text-primary">
                    {formatNumber(values.price || 0)} MAD{values.transaction === 'rent' ? ' / mois' : ''}
                  </p>
                </div>
                <p className="mt-3 line-clamp-3 font-body text-body-md text-on-surface-variant">{values.description || 'Description du bien…'}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-outline-variant pt-3 sm:grid-cols-4">
                  <p className="font-body text-label-md text-on-surface-variant">Surface<br /><span className="font-title text-title-md tabular-nums text-on-surface">{formatNumber(values.surface || 0)} m²</span></p>
                  <p className="font-body text-label-md text-on-surface-variant">Chambres<br /><span className="font-title text-title-md tabular-nums text-on-surface">{values.bedrooms}</span></p>
                  <p className="font-body text-label-md text-on-surface-variant">Salles de bain<br /><span className="font-title text-title-md tabular-nums text-on-surface">{values.bathrooms}</span></p>
                  <p className="font-body text-label-md text-on-surface-variant">État<br /><span className="font-title text-title-md text-on-surface">{values.condition}</span></p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded border border-outline-variant p-4">
                <h4 className="font-title text-title-md text-on-surface">Équipements ({values.amenities?.length || 0})</h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(values.amenities || []).map((amenity) => (
                    <span key={amenity} className="rounded-full bg-primary-container px-2.5 py-1 font-label text-label-md text-on-primary-container">
                      {AMENITIES.find((item) => item.id === amenity)?.label || amenity}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded border border-outline-variant p-4">
                <h4 className="font-title text-title-md text-on-surface">Contact</h4>
                <p className="mt-2 font-body text-body-md text-on-surface">{values.contactName}</p>
                <p className="font-body text-body-md tabular-nums text-on-surface-variant">{values.contactPhone}</p>
                <p className="font-body text-body-md text-on-surface-variant">{values.contactEmail}</p>
              </div>
            </div>

            <p className="rounded bg-primary-container p-3 font-body text-label-md text-on-primary-container">
              En soumettant, vous certifiez que les informations sont exactes et que vous êtes autorisé à publier ce bien.
            </p>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant pt-5">
          <div className="flex flex-wrap items-center gap-2">
            {step > 0 && (
              <button type="button" onClick={previous} className="btn-outline">
                <ChevronLeft size={17} aria-hidden="true" /> Précédent
              </button>
            )}
            <button type="button" onClick={saveDraft} disabled={savingDraft} className="inline-flex items-center gap-1.5 rounded px-2.5 py-2 font-label text-label-md text-on-surface-variant transition-colors hover:bg-surface-container-low disabled:opacity-50">
              <Save size={15} aria-hidden="true" /> {savingDraft ? 'Enregistrement…' : 'Enregistrer en brouillon'}
            </button>
            {isDirty && <span className="hidden font-body text-label-md text-warning sm:inline">Modifications non enregistrées</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {step < STEPS.length - 1 ? (
              <button key="wizard-next" type="button" onClick={next} className="btn-primary">
                Continuer <ArrowRight size={17} aria-hidden="true" />
              </button>
            ) : (
              <button key="wizard-submit" type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
                <Send size={16} aria-hidden="true" /> {submitting ? 'Envoi…' : 'Soumettre pour validation'}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
