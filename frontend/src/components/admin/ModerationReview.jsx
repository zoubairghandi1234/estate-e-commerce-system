import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Edit3, ExternalLink, MapPin, ShieldCheck, XCircle } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { AMENITIES, CATEGORIES } from '../../utils/constants';
import { formatDate, formatNumber, formatPrice } from '../../utils/format';

export default function ModerationReview({ property, onFinished }) {
  const { getUser, approveProperty, rejectProperty, requestPropertyChanges } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const owner = property ? getUser(property.ownerId) : null;
  const category = property ? CATEGORIES.find((item) => item.id === property.category) : null;

  useEffect(() => {
    setReason('');
    setDialog(null);
  }, [property?.id]);

  if (!property) {
    return (
      <div className="rounded-md border border-outline-variant bg-surface p-8 text-center">
        <h2 className="font-headline text-headline-sm text-on-surface">Annonce introuvable</h2>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">Cette annonce a peut-être été supprimée.</p>
        <Link to="/admin/properties/pending" className="btn-primary mt-4">Retour à la file de modération</Link>
      </div>
    );
  }

  const finish = (message, variant = 'success') => {
    toast(message, variant);
    setDialog(null);
    setReason('');
    if (onFinished) onFinished(property);
    else navigate('/admin/properties/pending');
  };

  const confirmApprove = async () => {
    setBusy(true);
    try {
      await approveProperty(property.id);
      finish('Annonce approuvée et publiée sur le site public.');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const confirmReject = async () => {
    if (reason.trim().length < 10) {
      toast('Le motif du rejet doit contenir au moins 10 caractères.', 'warning');
      return;
    }
    setBusy(true);
    try {
      await rejectProperty(property.id, reason.trim());
      finish('Annonce rejetée. Le propriétaire a été notifié du motif.', 'info');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const confirmChanges = async () => {
    if (reason.trim().length < 10) {
      toast('Précisez les modifications demandées (10 caractères minimum).', 'warning');
      return;
    }
    setBusy(true);
    try {
      await requestPropertyChanges(property.id, reason.trim());
      finish('Demande de modifications envoyée au propriétaire.', 'success');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="flex flex-col gap-6 rounded-md border border-outline-variant bg-surface p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-outline-variant pb-4">
        <div className="min-w-0">
          <span className="font-mono text-mono-sm text-on-surface-variant">
            Dossier d’inspection • {property.reference} • Soumis le {formatDate(property.submittedAt || property.createdAt)}
          </span>
          <h2 className="mt-1 font-headline text-headline-md text-on-surface">{property.title}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 font-body text-body-md text-on-surface-variant">
            <MapPin size={15} aria-hidden="true" /> {property.district}, {property.city}
            <StatusBadge status={property.status} />
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setDialog('approve')} className="inline-flex items-center gap-1.5 rounded bg-success px-4 py-2 font-label text-label-md text-on-success hover:opacity-95">
            <CheckCircle2 size={16} aria-hidden="true" /> Approuver et publier
          </button>
          <button type="button" onClick={() => setDialog('changes')} className="inline-flex items-center gap-1.5 rounded bg-warning-container px-4 py-2 font-label text-label-md text-on-warning-container hover:opacity-90">
            <Edit3 size={16} aria-hidden="true" /> Demander des modifications
          </button>
          <button type="button" onClick={() => setDialog('reject')} className="inline-flex items-center gap-1.5 rounded bg-error-container px-4 py-2 font-label text-label-md text-on-error-container hover:opacity-90">
            <XCircle size={16} aria-hidden="true" /> Rejeter
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="grid grid-cols-2 gap-3">
            {(property.images || []).slice(0, 4).map((image, index) => (
              <img key={index} src={image} alt={`Photo ${index + 1} du bien`} className="h-44 w-full rounded object-cover" />
            ))}
          </div>
          <p className="font-body text-body-md text-on-surface-variant">{property.description}</p>
          <div className="grid grid-cols-2 gap-3 border-t border-outline-variant pt-4 sm:grid-cols-4">
            <div>
              <p className="font-label text-label-md text-on-surface-variant">Prix</p>
              <p className="font-title text-title-md tabular-nums text-on-surface">{formatPrice(property)}</p>
            </div>
            <div>
              <p className="font-label text-label-md text-on-surface-variant">Surface</p>
              <p className="font-title text-title-md tabular-nums text-on-surface">{formatNumber(property.surface)} m²</p>
            </div>
            <div>
              <p className="font-label text-label-md text-on-surface-variant">Pièces</p>
              <p className="font-title text-title-md text-on-surface">{property.bedrooms} ch • {property.bathrooms} sdb</p>
            </div>
            <div>
              <p className="font-label text-label-md text-on-surface-variant">Catégorie</p>
              <p className="font-title text-title-md text-on-surface">{category?.label}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 border-t border-outline-variant pt-3">
            {(property.amenities || []).map((amenity) => (
              <span key={amenity} className="rounded-full bg-surface-container px-2.5 py-1 font-label text-label-md text-on-surface-variant">
                {AMENITIES.find((item) => item.id === amenity)?.label || amenity}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 border-t border-outline-variant pt-3 font-body text-label-md text-on-surface-variant">
            <span>Titre foncier : <strong className="text-on-surface">{property.titleDeed ? 'Disponible' : 'À vérifier'}</strong></span>
            <span>État : <strong className="text-on-surface">{property.condition}</strong></span>
            <span>Meublé : <strong className="text-on-surface">{property.furnished ? 'Oui' : 'Non'}</strong></span>
            <span>Année : <strong className="tabular-nums text-on-surface">{property.yearBuilt || '—'}</strong></span>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="rounded bg-surface-container-low p-4">
            <h3 className="font-title text-title-md text-on-surface">Informations propriétaire</h3>
            <div className="mt-3 flex items-center gap-3">
              <Avatar src={owner?.avatar} name={owner?.name} size="md" />
              <div className="min-w-0">
                <p className="truncate font-label text-label-md text-on-surface">{owner?.name || property.contactName}</p>
                <p className="font-body text-label-md text-on-surface-variant">
                  {owner?.verified ? 'Propriétaire vérifié' : 'Vérification en attente'} • {owner?.memberSince || '2024'}
                </p>
              </div>
            </div>
            <dl className="mt-3 flex flex-col gap-1.5 border-t border-outline-variant pt-3 font-body text-body-md">
              <div className="flex justify-between gap-2"><dt className="text-on-surface-variant">Email</dt><dd className="truncate text-on-surface">{property.contactEmail}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-on-surface-variant">Téléphone</dt><dd className="tabular-nums text-on-surface">{property.contactPhone}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-on-surface-variant">Référence</dt><dd className="font-mono text-mono-sm text-on-surface">{property.reference}</dd></div>
            </dl>
          </div>

          <div className="rounded border border-outline-variant p-4">
            <h3 className="font-title text-title-md text-on-surface">Contrôles qualité</h3>
            <ul className="mt-2 flex flex-col gap-2 font-body text-body-md text-on-surface-variant">
              {[
                { label: 'Photos fournies (min. 3)', ok: (property.images || []).length >= 3 },
                { label: 'Description complète', ok: (property.description || '').length >= 80 },
                { label: 'Prix et surface renseignés', ok: property.price > 0 && property.surface > 0 },
                { label: 'Titre foncier déclaré', ok: property.titleDeed },
              ].map((check) => (
                <li key={check.label} className="flex items-center gap-2">
                  <ShieldCheck size={15} className={check.ok ? 'text-success' : 'text-warning'} aria-hidden="true" />
                  <span>{check.label}</span>
                  <span className={`ml-auto font-label text-label-md ${check.ok ? 'text-success' : 'text-warning'}`}>{check.ok ? 'OK' : 'À vérifier'}</span>
                </li>
              ))}
            </ul>
          </div>

          {property.status === 'published' && (
            <Link to={`/properties/${property.id}`} className="inline-flex items-center justify-center gap-1.5 rounded border border-outline px-4 py-2 font-label text-label-md text-primary hover:bg-primary-container">
              <ExternalLink size={15} aria-hidden="true" /> Voir l’annonce publique
            </Link>
          )}
        </aside>
      </div>

      <Modal
        open={dialog === 'approve'}
        onClose={() => setDialog(null)}
        title="Confirmer la publication"
        description="Cette annonce sera publiée et visible par tous les utilisateurs du site."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setDialog(null)} className="btn-outline">Annuler</button>
            <button type="button" onClick={confirmApprove} disabled={busy} className="inline-flex items-center gap-1.5 rounded bg-success px-4 py-2 font-label text-label-lg text-on-success hover:opacity-95 disabled:opacity-60">
              <CheckCircle2 size={16} aria-hidden="true" /> {busy ? 'Publication…' : 'Confirmer et publier'}
            </button>
          </>
        }
      >
        <p className="font-body text-body-md text-on-surface">
          « {property.title} » sera immédiatement visible dans les résultats de recherche et sur la page d’accueil si elle est mise en avant.
        </p>
      </Modal>

      <Modal
        open={dialog === 'reject'}
        onClose={() => setDialog(null)}
        title="Rejeter l’annonce"
        description="Le propriétaire recevra le motif et pourra corriger puis resoumettre son annonce."
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDialog(null)} className="btn-outline">Annuler</button>
            <button type="button" onClick={confirmReject} disabled={busy} className="rounded bg-error-container px-4 py-2 font-label text-label-lg text-on-error-container hover:opacity-90 disabled:opacity-60">
              {busy ? 'Rejet…' : 'Confirmer le rejet'}
            </button>
          </>
        }
      >
        <label className="flex flex-col gap-1.5">
          <span className="field-label">Motif du rejet (obligatoire)</span>
          <textarea
            rows={4}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Ex. Photos non conformes, informations incomplètes, prix incohérent…"
            className="field-input resize-y"
          />
          <span className="font-body text-label-md text-on-surface-variant">{reason.length}/500 • 10 caractères minimum</span>
        </label>
      </Modal>

      <Modal
        open={dialog === 'changes'}
        onClose={() => setDialog(null)}
        title="Demander des modifications"
        description="Un message sera envoyé au propriétaire avec les corrections à apporter."
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDialog(null)} className="btn-outline">Annuler</button>
            <button type="button" onClick={confirmChanges} disabled={busy} className="btn-primary disabled:opacity-60">
              {busy ? 'Envoi…' : 'Envoyer la demande'}
            </button>
          </>
        }
      >
        <label className="flex flex-col gap-1.5">
          <span className="field-label">Message destiné au propriétaire</span>
          <textarea
            rows={4}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Précisez les corrections à apporter avant validation…"
            className="field-input resize-y"
          />
          <span className="font-body text-label-md text-on-surface-variant">{reason.length}/500 • 10 caractères minimum</span>
        </label>
      </Modal>
    </section>
  );
}
