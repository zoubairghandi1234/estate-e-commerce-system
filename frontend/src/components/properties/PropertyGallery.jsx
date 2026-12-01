import { useState } from 'react';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';
import Modal from '../common/Modal';

const FALLBACK = '/images/properties/apartment-racine.jpg';

export default function PropertyGallery({ images = [], title = 'Galerie photos' }) {
  const gallery = images.length ? images : [FALLBACK];
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const openAt = (index) => {
    setActive(index);
    setOpen(true);
  };

  const move = (direction) => {
    setActive((current) => (current + direction + gallery.length) % gallery.length);
  };

  const secondary = [gallery[1] || gallery[0], gallery[2] || gallery[0]];

  return (
    <>
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3" aria-label="Photos du bien">
        <button
          type="button"
          onClick={() => openAt(0)}
          className="relative aspect-[16/10] overflow-hidden rounded-md bg-surface-container lg:col-span-2"
          aria-label="Ouvrir la galerie"
        >
          <img src={gallery[0]} alt={title} className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.01]" />
        </button>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          {secondary.map((image, index) => (
            <button
              type="button"
              key={`${image.slice(0, 30)}-${index}`}
              onClick={() => openAt(index + 1)}
              className="relative aspect-[16/9] overflow-hidden rounded-md bg-surface-container lg:aspect-auto lg:h-full"
              aria-label={`Ouvrir la photo ${index + 2}`}
            >
              <img src={image} alt={`${title} ${index + 2}`} className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.01]" />
              {index === 1 && (
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded bg-primary/90 px-3 py-1.5 font-label text-label-md text-on-primary">
                  <Images size={14} aria-hidden="true" />
                  {gallery.length} photos
                </span>
              )}
            </button>
          ))}
        </div>
      </section>

      <Modal open={open} onClose={() => setOpen(false)} title={title} size="xl">
        <div className="relative flex items-center justify-center bg-primary-container/40">
          <img
            src={gallery[active]}
            alt={`${title} — photo ${active + 1}`}
            className="max-h-[62vh] w-full rounded object-contain"
          />
          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Photo précédente"
                className="absolute left-2 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-primary shadow-sm hover:bg-surface"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Photo suivante"
                className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-primary shadow-sm hover:bg-surface"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
          {gallery.map((image, index) => (
            <button
              key={`${image.slice(0, 30)}-thumb-${index}`}
              type="button"
              onClick={() => setActive(index)}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded border-2 ${
                index === active ? 'border-secondary' : 'border-transparent hover:border-outline'
              }`}
              aria-label={`Voir la photo ${index + 1}`}
            >
              <img src={image} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </Modal>
    </>
  );
}
