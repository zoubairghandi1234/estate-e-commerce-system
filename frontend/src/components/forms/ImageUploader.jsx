import { useRef, useState } from 'react';
import { CloudUpload, ImagePlus, Star, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import { fileToOptimizedDataUrl } from '../../utils/image';

const LIBRARY = [
  '/images/properties/apartment-racine.jpg',
  '/images/properties/apartment-racine-2.jpg',
  '/images/properties/apartment-racine-3.jpg',
  '/images/properties/apartment-racine-4.jpg',
  '/images/properties/villa-souissi.jpg',
  '/images/properties/villa-souissi-2.jpg',
  '/images/properties/villa-anfa.jpg',
  '/images/properties/villa-californie.jpg',
  '/images/properties/riad-marrakech.jpg',
  '/images/properties/duplex-marrakech.jpg',
  '/images/properties/apartment-agdal.jpg',
  '/images/properties/office-cfc.jpg',
  '/images/properties/maison-fes.jpg',
  '/images/properties/apartment-corniche.jpg',
];

export default function ImageUploader({ value = [], onChange, max = 10, error }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState('');

  const addImages = (images) => {
    const merged = [...value, ...images].slice(0, max);
    onChange(merged);
  };

  const handleFiles = async (files) => {
    const fileList = Array.from(files || []).slice(0, max - value.length);
    if (!fileList.length) return;
    setBusy(true);
    setLocalError('');
    try {
      const urls = [];
      for (const file of fileList) {
        // Compress to keep the mock database lightweight while preserving quality.
        urls.push(await fileToOptimizedDataUrl(file));
      }
      addImages(urls);
    } catch (nextError) {
      setLocalError(nextError.message);
    } finally {
      setBusy(false);
    }
  };

  const removeAt = (index) => {
    onChange(value.filter((_, itemIndex) => itemIndex !== index));
  };

  const setCover = (index) => {
    if (index === 0) return;
    const next = [...value];
    const [image] = next.splice(index, 1);
    onChange([image, ...next]);
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click();
        }}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed p-6 text-center transition-colors ${
          dragging ? 'border-primary bg-primary-container/50' : 'border-outline bg-surface-container-low hover:border-primary'
        }`}
      >
        <CloudUpload size={30} className="text-primary" aria-hidden="true" />
        <p className="font-title text-title-md text-on-surface">
          {busy ? 'Préparation des photos…' : 'Glissez vos photos ici ou cliquez pour importer'}
        </p>
        <p className="font-body text-body-md text-on-surface-variant">
          Format JPG ou PNG • {value.length}/{max} photos • La première photo est la couverture
        </p>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            setLibraryOpen(true);
          }}
          className="mt-2 inline-flex items-center gap-1.5 rounded border border-outline bg-surface px-3 py-1.5 font-label text-label-md text-primary transition-colors hover:bg-primary-container"
        >
          <ImagePlus size={16} aria-hidden="true" />
          Choisir dans la bibliothèque
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="hidden"
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = '';
          }}
        />
      </div>

      {(error || localError) && <p className="field-error">{error || localError}</p>}

      {value.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {value.map((image, index) => (
            <div
              key={`${image.slice(0, 40)}-${index}`}
              className={`group relative overflow-hidden rounded border-2 ${
                index === 0 ? 'border-secondary' : 'border-outline-variant'
              }`}
            >
              <img src={image} alt={`Photo ${index + 1}`} className="h-24 w-full object-cover sm:h-28" />
              {index === 0 && (
                <span className="absolute bottom-1 left-1 rounded bg-secondary px-2 py-0.5 font-label text-label-md text-on-secondary">
                  Couverture
                </span>
              )}
              <div className="absolute right-1 top-1 flex gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                {index !== 0 && (
                  <button
                    type="button"
                    onClick={() => setCover(index)}
                    aria-label="Définir comme photo de couverture"
                    className="rounded bg-surface/95 p-1.5 text-primary shadow-sm transition-colors hover:bg-primary-container"
                    title="Définir en couverture"
                  >
                    <Star size={14} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeAt(index)}
                  aria-label="Supprimer cette photo"
                  className="rounded bg-surface/95 p-1.5 text-error shadow-sm transition-colors hover:bg-error-container"
                  title="Supprimer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        title="Bibliothèque de photos"
        description="Choisissez des visuels professionnels pour votre annonce de démonstration."
        size="xl"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {LIBRARY.map((image) => {
            const selected = value.includes(image);
            return (
              <button
                type="button"
                key={image}
                onClick={() => {
                  if (selected) {
                    onChange(value.filter((item) => item !== image));
                  } else if (value.length < max) {
                    addImages([image]);
                  }
                }}
                className={`relative overflow-hidden rounded-md border-2 transition-all ${
                  selected ? 'border-secondary ring-2 ring-secondary/30' : 'border-transparent hover:border-primary'
                }`}
              >
                <img src={image} alt="Visuel de la bibliothèque" className="h-28 w-full object-cover" />
                {selected && (
                  <span className="absolute inset-0 flex items-center justify-center bg-primary/30 font-label text-label-md text-on-primary">
                    Sélectionnée
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-5 flex justify-end">
          <button type="button" onClick={() => setLibraryOpen(false)} className="btn-primary">
            Terminer ({value.length}/{max})
          </button>
        </div>
      </Modal>
    </div>
  );
}
