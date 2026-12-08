import React, { useEffect, useRef, useState } from 'react';
import { Plus, ChevronRight } from 'lucide-react';
import { NavHelpers, ScreenId } from '../../types/wireframe';
import {
  useWireframeToast,
  WireframeBottomToast,
  WireframeBox,
  WireframeButton,
  WireframeConfirmationPopup,
  WireframeImagePlaceholder,
  WireframeTextLines,
} from '../WireframePrimitives';

interface Props {
  screen: ScreenId;
  nav: NavHelpers;
}

interface MemoryItem {
  id: string;
  title: string;
  caption: string;
  photos: (string | null)[];
}

const DEFAULT_CAROUSEL_SLOTS = 5;

const createEmptyPhotos = (): (string | null)[] =>
  Array.from({ length: DEFAULT_CAROUSEL_SLOTS }, () => null);

const INITIAL_MEMORIES: MemoryItem[] = [
  { id: 'mem-1', title: "Notti d'agosto", caption: '', photos: createEmptyPhotos() },
  { id: 'mem-2', title: 'Nonni giovani', caption: '', photos: createEmptyPhotos() },
  { id: 'mem-3', title: 'Scottati ma felici', caption: '', photos: createEmptyPhotos() },
  { id: 'mem-4', title: 'Capodanno', caption: '', photos: createEmptyPhotos() },
  { id: 'mem-5', title: 'Maturità', caption: '', photos: createEmptyPhotos() },
];

export function OggiScreens({ screen, nav }: Props) {
  const [memories, setMemories] = useState<MemoryItem[]>(INITIAL_MEMORIES);
  const [activeMemoryId, setActiveMemoryId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('Estate');
  const [draftCaption, setDraftCaption] = useState('');
  const [draftPhotos, setDraftPhotos] = useState<(string | null)[]>(createEmptyPhotos);

  const [photoStep, setPhotoStep] = useState(1);
  const [photoDragX, setPhotoDragX] = useState(0);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [showSavedPopup, setShowSavedPopup] = useState(false);
  const photoStart = useRef<{ x: number; time: number } | null>(null);
  const photoDragDist = useRef(0);
  const toast = useWireframeToast();

  useEffect(() => {
    toast.hideToast();
  }, [screen, toast.hideToast]);

  const openNewMemory = () => {
    setActiveMemoryId(null);
    setDraftTitle('Estate');
    setDraftCaption('');
    setDraftPhotos(createEmptyPhotos());
    setPhotoStep(1);
    setPhotoDragX(0);
    setShowSavedPopup(false);
    nav.push('oggi_anteprima_1');
  };

  const saveCurrentDraft = () => {
    if (activeMemoryId === null) {
      const hasContent =
        draftCaption.trim().length > 0 || draftPhotos.some((src) => src !== null);
      if (hasContent) {
        setMemories((prev) => [
          ...prev,
          {
            id: `mem-${Date.now()}`,
            title: draftTitle.trim() || 'Estate',
            caption: draftCaption,
            photos: [...draftPhotos],
          },
        ]);
      }
    } else {
      setMemories((prev) =>
        prev.map((m) =>
          m.id === activeMemoryId
            ? { ...m, caption: draftCaption, photos: [...draftPhotos] }
            : m,
        ),
      );
    }
  };

  const renderMemoriesGrid = () => (
    <div className="w-full pb-6">
      <div className="grid grid-cols-2 gap-3">
        {memories.map((memory) => {
          const previewSrc = memory.photos.find((p) => p !== null) ?? null;
          return (
            <button
              key={memory.id}
              type="button"
              onClick={() => toast.showToast('Qui potrai aprire e rivedere questo ricordo.')}
              className="w-full h-[158px] rounded-[20px] border border-black bg-white p-2.5 flex flex-col justify-between gap-2 text-left transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
            >
              {previewSrc ? (
                <div className="w-full flex-1 min-h-0 rounded-xl border border-black bg-white overflow-hidden">
                  <img
                    src={previewSrc}
                    alt={memory.title}
                    className="w-full h-full object-cover grayscale"
                  />
                </div>
              ) : (
                <WireframeImagePlaceholder
                  aspect="none"
                  roundedClassName="rounded-xl"
                  className="w-full flex-1 min-h-0"
                />
              )}
              <div className="w-full flex items-center justify-between gap-1.5 px-0.5 shrink-0">
                <span className="text-xs font-medium text-black truncate">{memory.title}</span>
                <ChevronRight
                  className="w-4 h-4 text-black shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}

        <button
          type="button"
          onClick={openNewMemory}
          aria-label="Aggiungi un nuovo ricordo"
          className="w-full h-[158px] rounded-[20px] border border-black bg-white flex items-center justify-center transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
        >
          <Plus className="w-9 h-9 text-black" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <WireframeBottomToast
        mounted={toast.mounted}
        visible={toast.visible}
        message={toast.message}
      />
    </div>
  );

  if (screen === 'oggi_home' || screen === 'oggi_post_salvataggio') {
    return renderMemoriesGrid();
  }

  if (screen === 'oggi_anteprima_1') {
    const count = draftPhotos.length;
    const centerItemIndex = ((photoStep % count) + count) % count;
    const slots = [photoStep - 1, photoStep, photoStep + 1];
    const stride = 276; // 260px riquadro + 16px distanza

    const handlePhotoPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      photoStart.current = { x: e.clientX, time: Date.now() };
      photoDragDist.current = 0;
      setIsDraggingPhoto(true);
    };

    const handlePhotoPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!photoStart.current) return;
      const dx = e.clientX - photoStart.current.x;
      photoDragDist.current = Math.max(photoDragDist.current, Math.abs(dx));

      if (photoDragDist.current >= 8) {
        try {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        } catch {
          // Ignore if pointer capture unavailable
        }
        setPhotoDragX(dx);
      }
    };

    const handlePhotoPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!photoStart.current) return;
      const elapsed = Math.max(16, Date.now() - photoStart.current.time);
      photoStart.current = null;
      setIsDraggingPhoto(false);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture already released
      }

      const moved = Math.abs(photoDragX);
      const velocity = moved / elapsed;
      const shouldSwitch = moved >= 44 || (moved >= 18 && velocity >= 0.35);

      if (shouldSwitch) {
        const direction = photoDragX < 0 ? 1 : -1;
        setPhotoStep((prev) => prev + direction);
      }
      setPhotoDragX(0);
    };

    const handleConfirmMemory = () => {
      saveCurrentDraft();
      setShowSavedPopup(true);
    };

    return (
      <div className="w-full flex flex-col items-center">
        <h2 className="w-full text-center text-base font-semibold text-black mb-3">
          {draftTitle}
        </h2>

        {/* Carosello orizzontale delle foto con anteprime laterali tagliate dal bordo */}
        <div
          onPointerDown={handlePhotoPointerDown}
          onPointerMove={handlePhotoPointerMove}
          onPointerUp={handlePhotoPointerUp}
          onPointerCancel={handlePhotoPointerUp}
          className="relative -mx-4 w-[calc(100%+2rem)] h-[196px] flex items-center justify-center overflow-hidden select-none touch-none mb-4"
        >
          {slots.map((slot) => {
            const itemIndex = ((slot % count) + count) % count;
            const photoSrc = draftPhotos[itemIndex];
            const rel = slot - photoStep + photoDragX / stride;
            const x = rel * stride;
            const isCenter = slot === photoStep;

            return (
              <button
                key={slot}
                type="button"
                aria-label={
                  isCenter
                    ? 'Seleziona e carica fotografia dalla galleria'
                    : 'Scorri alla fotografia'
                }
                onClick={() => {
                  if (photoDragDist.current >= 8) return;
                  if (isCenter) {
                    toast.showToast('Puoi caricare materiale da galleria/dal dispositivo.');
                  } else {
                    setPhotoStep(slot);
                  }
                }}
                style={{
                  transform: `translate3d(${x}px, 0, 0)`,
                  transition: isDraggingPhoto
                    ? 'none'
                    : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`absolute w-[260px] h-[196px] rounded-none border border-black bg-white p-0 overflow-hidden focus-visible:outline-2 focus-visible:outline-black cursor-pointer ${
                  isCenter ? 'z-20' : 'z-10'
                }`}
              >
                {photoSrc ? (
                  <img
                    src={photoSrc}
                    alt={`Fotografia ${itemIndex + 1}`}
                    className="w-full h-full object-cover grayscale pointer-events-none"
                  />
                ) : (
                  <WireframeImagePlaceholder
                    aspect="none"
                    className="w-full h-full !border-0"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Box "Aggiungi didascalia" */}
        <textarea
          rows={3}
          value={draftCaption}
          onChange={(e) => setDraftCaption(e.target.value)}
          placeholder="Aggiungi didascalia"
          aria-label="Aggiungi didascalia"
          className="w-full min-h-[88px] rounded-none border border-black bg-white px-3.5 py-2.5 text-sm text-black placeholder:text-neutral-600 focus:outline-none focus:ring-1 focus:ring-black resize-none mb-6"
        />

        {/* Pulsante "Conferma e continua" */}
        <div className="w-full flex flex-col items-center">
          <WireframeButton onClick={handleConfirmMemory} className="w-3/4">
            Conferma e continua
          </WireframeButton>
        </div>

        <WireframeBottomToast
          mounted={toast.mounted}
          visible={toast.visible}
          message={toast.message}
        />

        <WireframeConfirmationPopup
          open={showSavedPopup}
          message="Salvataggio riuscito"
          onComplete={() => {
            setShowSavedPopup(false);
            nav.resetToRoot();
          }}
        />
      </div>
    );
  }

  if (screen === 'oggi_anteprima_2') {
    return (
      <div className="space-y-4">
        <WireframeBox className="space-y-3">
          <div className="text-xs font-medium text-neutral-600">Anteprima contenuto (2/2)</div>
          <div className="grid grid-cols-2 gap-3">
            <WireframeImagePlaceholder aspect="square" />
            <WireframeImagePlaceholder aspect="square" />
          </div>
          <div className="text-sm font-semibold text-black">Contenuto esteso</div>
          <WireframeTextLines lines={4} />
        </WireframeBox>

        <WireframeButton onClick={() => setShowSavedPopup(true)} className="w-full">
          Conferma e continua
        </WireframeButton>

        <WireframeConfirmationPopup
          open={showSavedPopup}
          message="Salvataggio riuscito"
          onComplete={() => {
            setShowSavedPopup(false);
            nav.resetToRoot();
          }}
        />
      </div>
    );
  }

  // oggi_conferma
  return (
    <WireframeConfirmationPopup
      open
      message="Salvataggio riuscito"
      onComplete={nav.resetToRoot}
    />
  );
}
