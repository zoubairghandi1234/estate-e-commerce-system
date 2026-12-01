import { useEffect, useState } from 'react';
import { Building2, Check, Mail, MapPin, Save, ShieldCheck } from 'lucide-react';
import { FormInput, FormSelect } from '../../components/forms/FormFields';
import LoadingState from '../../components/common/LoadingState';
import { settingsService } from '../../services/settingsService';
import { useToast } from '../../context/ToastContext';
import { CITIES } from '../../utils/constants';

const TOGGLES = [
  { key: 'autoApprove', title: 'Approbation automatique', text: 'Publier les annonces sans validation manuelle (non recommandé).', icon: ShieldCheck },
  { key: 'emailNotifications', title: 'Notifications par email', text: 'Envoyer les emails transactionnels aux utilisateurs.', icon: Mail },
  { key: 'inquiryAlerts', title: 'Alertes de demandes', text: 'Notifier les propriétaires à chaque nouvelle demande.', icon: Mail },
  { key: 'moderationAlerts', title: 'Alertes de modération', text: 'Alerter les administrateurs lorsqu’une annonce est soumise.', icon: Building2 },
];

export default function AdminSettings() {
  const { toast } = useToast();
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsService.get().then(setSettings);
  }, []);

  const update = (key, value) => setSettings((current) => ({ ...current, [key]: value }));

  const save = async () => {
    setSaving(true);
    try {
      const updated = await settingsService.update(settings);
      setSettings(updated);
      toast('Paramètres de la plateforme enregistrés.', 'success');
    } catch (error) {
      toast(error.message || 'Impossible d’enregistrer les paramètres.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <LoadingState label="Chargement des paramètres…" />;

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-md border border-outline-variant bg-surface p-6">
        <div className="mb-5 flex items-center gap-3 border-b border-outline-variant pb-4">
          <span className="flex h-10 w-10 items-center justify-center rounded bg-primary-container text-primary">
            <Building2 size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Informations de la plateforme</h2>
            <p className="font-body text-body-md text-on-surface-variant">Ces informations apparaissent sur le site public et dans les emails.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput id="settings-name" label="Nom de la plateforme" value={settings.siteName} onChange={(event) => update('siteName', event.target.value)} />
          <FormInput id="settings-email" type="email" label="Email de support" value={settings.supportEmail} onChange={(event) => update('supportEmail', event.target.value)} />
          <FormInput id="settings-phone" type="tel" label="Téléphone de support" inputClassName="tabular-nums" value={settings.supportPhone} onChange={(event) => update('supportPhone', event.target.value)} />
          <FormSelect id="settings-city" label="Ville par défaut" value={settings.defaultCity} onChange={(event) => update('defaultCity', event.target.value)}>
            {CITIES.map((city) => (
              <option key={city.id} value={city.name}>{city.name}</option>
            ))}
          </FormSelect>
        </div>
      </section>

      <section className="rounded-md border border-outline-variant bg-surface p-6">
        <div className="mb-4 border-b border-outline-variant pb-4">
          <h2 className="font-headline text-headline-sm text-on-surface">Automatisation & notifications</h2>
          <p className="font-body text-body-md text-on-surface-variant">Activez ou désactivez les fonctionnalités de la plateforme.</p>
        </div>
        <ul className="divide-y divide-outline-variant">
          {TOGGLES.map((toggle) => {
            const Icon = toggle.icon;
            const checked = Boolean(settings[toggle.key]);
            return (
              <li key={toggle.key} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div className="flex items-start gap-3">
                  <Icon size={18} className="mt-0.5 shrink-0 text-on-surface-variant" aria-hidden="true" />
                  <div>
                    <p className="font-label text-label-lg text-on-surface">{toggle.title}</p>
                    <p className="font-body text-body-md text-on-surface-variant">{toggle.text}</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={`Activer ${toggle.title}`}
                  onClick={() => update(toggle.key, !checked)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-surface-container-high'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
                </button>
              </li>
            );
          })}
        </ul>
        {settings.autoApprove && (
          <p className="mt-3 rounded border border-warning/40 bg-warning-container px-4 py-2.5 font-body text-body-md text-on-warning-container">
            Attention : l’approbation automatique contourne la vérification qualité. Les annonces seront publiées immédiatement.
          </p>
        )}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface p-5">
        <p className="inline-flex items-center gap-2 font-body text-body-md text-on-surface-variant">
          <MapPin size={16} aria-hidden="true" /> Les paramètres sont enregistrés localement pour cette démonstration.
        </p>
        <div className="flex items-center gap-3">
          {settings.autoApprove ? (
            <span className="inline-flex items-center gap-1 font-label text-label-md text-warning">Mode automatique actif</span>
          ) : (
            <span className="inline-flex items-center gap-1 font-label text-label-md text-success"><Check size={14} aria-hidden="true" /> Modération manuelle active</span>
          )}
          <button type="button" onClick={save} disabled={saving} className="btn-primary disabled:opacity-60">
            <Save size={16} aria-hidden="true" /> {saving ? 'Enregistrement…' : 'Enregistrer les paramètres'}
          </button>
        </div>
      </section>
    </div>
  );
}
