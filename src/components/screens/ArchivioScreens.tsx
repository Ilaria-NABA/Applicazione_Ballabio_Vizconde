import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  FileText,
  Film,
  Lock,
  Mail,
  MessageSquare,
  Mic,
  Music,
  Plus,
} from 'lucide-react';
import { NavHelpers, ScreenId } from '../../types/wireframe';
import {
  useWireframeToast,
  WireframeBottomToast,
  WireframeButton,
  WireframeConfirmationPopup,
  WireframeImagePlaceholder,
  WireframeInput,
  WireframeRow,
  WireframeTextLines,
} from '../WireframePrimitives';

interface Props {
  screen: ScreenId;
  nav: NavHelpers;
}

const ARCHIVIO_ITEMS: { id: string; label: string; screen: ScreenId }[] = [
  { id: 'recap', label: 'Recap', screen: 'archivio_recap' },
  { id: 'ricordi', label: 'Ricordi', screen: 'archivio_vecchie_foto' },
  { id: 'ricettario', label: 'Ricettario', screen: 'archivio_ricettario' },
  { id: 'capsula', label: 'Capsula del tempo', screen: 'archivio_capsula' },
];

const RICORDI_MONTHS = ['2016 - Novembre', '2016 - Dicembre', '2017 - Febbraio'];
const RICORDI_CELLS = Array.from({ length: 90 }, (_, i) => i);
const RICORDI_CAROUSEL_SLOTS = 5;

const ITALIAN_MONTHS = [
  'gennaio',
  'febbraio',
  'marzo',
  'aprile',
  'maggio',
  'giugno',
  'luglio',
  'agosto',
  'settembre',
  'ottobre',
  'novembre',
  'dicembre',
];

const RICORDI_BASE_DATES: { year: number; monthIndex: number; day: number }[] = [
  { year: 2016, monthIndex: 10, day: 15 },
  { year: 2016, monthIndex: 11, day: 15 },
  { year: 2017, monthIndex: 1, day: 15 },
];

const MEMORY_DAY_DELTAS = [1, 2, 2, 1, 3];

function getStepDayOffset(step: number): number {
  if (step === 0) return 0;
  let total = 0;
  const count = Math.abs(step);
  for (let i = 0; i < count; i++) {
    total += MEMORY_DAY_DELTAS[i % MEMORY_DAY_DELTAS.length];
  }
  return step > 0 ? total : -total;
}

function getMemoryDateForStep(baseMonthIdx: number, step: number) {
  const base = RICORDI_BASE_DATES[baseMonthIdx] ?? RICORDI_BASE_DATES[0];
  const date = new Date(base.year, base.monthIndex, base.day + getStepDayOffset(step));
  const day = date.getDate();
  const monthName = ITALIAN_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return {
    label: `${day} ${monthName} ${year}`,
    year,
  };
}

interface CapsuleCardItem {
  id: string;
  icon: 'check' | 'empty' | 'lock' | 'mail';
  title: string;
  subtitle?: string;
  target: 'archivio_capsula_apri' | 'archivio_capsula_scrivi';
}

const CAPSULE_CARDS: CapsuleCardItem[] = [
  {
    id: 'cap-1',
    icon: 'check',
    title: 'Ricordi come ci sentivamo oggi?',
    subtitle: 'Aprire il maggio del 2018',
    target: 'archivio_capsula_apri',
  },
  {
    id: 'cap-2',
    icon: 'check',
    title: 'Una voce del passato',
    subtitle: 'Aprire agosto del 2024',
    target: 'archivio_capsula_apri',
  },
  {
    id: 'cap-3',
    icon: 'empty',
    title: 'Promesse fatte a me stessa',
    subtitle: 'Aprire ottobre del 2026',
    target: 'archivio_capsula_apri',
  },
  {
    id: 'cap-4',
    icon: 'lock',
    title: 'Il nostro modo di dire ciao',
    subtitle: 'Aprire marzo del 2027',
    target: 'archivio_capsula_apri',
  },
  {
    id: 'cap-5',
    icon: 'mail',
    title: 'Messaggio per futuro',
    target: 'archivio_capsula_scrivi',
  },
];

interface RecipeItem {
  id: string;
  title: string;
  notes?: string;
}

const INITIAL_RECIPES: RecipeItem[] = [
  { id: 'rec-1', title: 'Casoncelli alla bergamasca' },
  { id: 'rec-2', title: 'Sagne e fagioli' },
  { id: 'rec-3', title: 'Cassoeula' },
  { id: 'rec-4', title: 'Struffoli' },
  { id: 'rec-5', title: "Olive all'ascolana" },
];

export function ArchivioScreens({ screen, nav }: Props) {
  const [wheelPos, setWheelPos] = useState(1); // Centra su "Ricordi" all'avvio
  const [isDraggingWheel, setIsDraggingWheel] = useState(false);
  const wheelRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef(0);
  const dragStartPos = useRef(1);
  const dragDistance = useRef(0);
  const isPointerActive = useRef(false);
  const wheelSettleTimer = useRef<number | null>(null);
  const wheelPosRef = useRef(wheelPos);
  wheelPosRef.current = wheelPos;

  const [monthWheelPos, setMonthWheelPos] = useState(0); // Centra su "2016 - Novembre" all'avvio
  const [isDraggingMonthWheel, setIsDraggingMonthWheel] = useState(false);
  const monthWheelRef = useRef<HTMLDivElement>(null);
  const monthDragStartY = useRef(0);
  const monthDragStartPos = useRef(0);
  const monthDragDist = useRef(0);
  const isMonthPointerActive = useRef(false);
  const monthWheelSettleTimer = useRef<number | null>(null);
  const monthWheelPosRef = useRef(monthWheelPos);
  monthWheelPosRef.current = monthWheelPos;

  const [ricordoBaseMonthIndex, setRicordoBaseMonthIndex] = useState(0);
  const [ricordoPhotoStep, setRicordoPhotoStep] = useState(0);
  const [ricordoPhotoDragX, setRicordoPhotoDragX] = useState(0);
  const [isDraggingRicordoPhoto, setIsDraggingRicordoPhoto] = useState(false);
  const ricordoPhotoStart = useRef<{ x: number; time: number } | null>(null);
  const ricordoPhotoDragDist = useRef(0);

  const [selectedTrack, setSelectedTrack] = useState(1);
  const [commentText, setCommentText] = useState('');
  const [selectedReaction, setSelectedReaction] = useState<string | null>(null);
  const [capsuleMsg, setCapsuleMsg] = useState('');
  const [capsuleAudio, setCapsuleAudio] = useState(false);
  const [capsuleDay, setCapsuleDay] = useState<number | null>(null);
  const [capsuleMonth, setCapsuleMonth] = useState<number | null>(null);
  const [capsuleYear, setCapsuleYear] = useState<number | null>(null);
  const [capsuleMode, setCapsuleMode] = useState<'text' | 'voice'>('voice');
  const [capsuleModeDragX, setCapsuleModeDragX] = useState(0);
  const [isDraggingCapsuleMode, setIsDraggingCapsuleMode] = useState(false);
  const [showCapsuleTextModal, setShowCapsuleTextModal] = useState(false);
  const capsuleModeStartX = useRef<number | null>(null);
  const capsuleModeDragDist = useRef(0);
  const [capsuleDate, setCapsuleDate] = useState('');
  const [selectedCapsule, setSelectedCapsule] = useState<CapsuleCardItem>(CAPSULE_CARDS[0]);
  const [recipes, setRecipes] = useState<RecipeItem[]>(INITIAL_RECIPES);
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeItem>(INITIAL_RECIPES[0]);
  const [recipeTitle, setRecipeTitle] = useState('');
  const [recipeNotes, setRecipeNotes] = useState('');
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [detailReturnScreen, setDetailReturnScreen] = useState<
    'archivio_vecchie_foto' | 'archivio_ricordo_dettaglio'
  >('archivio_vecchie_foto');
  const [confermaTarget, setConfermaTarget] = useState<
    | 'archivio_home'
    | 'archivio_capsula'
    | 'archivio_vecchie_foto'
    | 'archivio_ricordo_dettaglio'
    | 'archivio_ricettario'
  >('archivio_home');
  const [showSavedPopup, setShowSavedPopup] = useState(false);
  const [showReadPopup, setShowReadPopup] = useState(false);
  const toast = useWireframeToast();

  useEffect(() => {
    toast.hideToast();
  }, [screen, toast.hideToast]);

  const clampWheelPos = (val: number) => Math.max(0, Math.min(ARCHIVIO_ITEMS.length - 1, val));
  const clampMonthPos = (val: number) => Math.max(0, Math.min(RICORDI_MONTHS.length - 1, val));

  useEffect(() => {
    if (screen !== 'archivio_home') return;
    const el = wheelRef.current;
    if (!el) return;

    const onWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      setIsDraggingWheel(true);
      const nextPos = clampWheelPos(wheelPosRef.current + e.deltaY / 90);
      setWheelPos(nextPos);

      if (wheelSettleTimer.current) window.clearTimeout(wheelSettleTimer.current);
      wheelSettleTimer.current = window.setTimeout(() => {
        setIsDraggingWheel(false);
        setWheelPos((p) => clampWheelPos(Math.round(p)));
      }, 140);
    };

    el.addEventListener('wheel', onWheelNative, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheelNative);
      if (wheelSettleTimer.current) window.clearTimeout(wheelSettleTimer.current);
    };
  }, [screen]);

  useEffect(() => {
    if (screen !== 'archivio_vecchie_foto') return;
    const el = monthWheelRef.current;
    if (!el) return;

    const onWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      setIsDraggingMonthWheel(true);
      const nextPos = clampMonthPos(monthWheelPosRef.current + e.deltaY / 80);
      setMonthWheelPos(nextPos);

      if (monthWheelSettleTimer.current) window.clearTimeout(monthWheelSettleTimer.current);
      monthWheelSettleTimer.current = window.setTimeout(() => {
        setIsDraggingMonthWheel(false);
        setMonthWheelPos((p) => clampMonthPos(Math.round(p)));
      }, 140);
    };

    el.addEventListener('wheel', onWheelNative, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheelNative);
      if (monthWheelSettleTimer.current) window.clearTimeout(monthWheelSettleTimer.current);
    };
  }, [screen]);

  if (screen === 'archivio_home') {
    const centerIndex = Math.round(wheelPos);

    const handleWheelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      isPointerActive.current = true;
      dragStartY.current = e.clientY;
      dragStartPos.current = wheelPos;
      dragDistance.current = 0;
      setIsDraggingWheel(true);
    };

    const handleWheelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isPointerActive.current) return;
      const dy = e.clientY - dragStartY.current;
      dragDistance.current = Math.max(dragDistance.current, Math.abs(dy));
      if (dragDistance.current >= 6) {
        try {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        } catch {
          // Ignore if pointer capture unavailable
        }
        setWheelPos(clampWheelPos(dragStartPos.current - dy / 58));
      }
    };

    const handleWheelPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isPointerActive.current) return;
      isPointerActive.current = false;
      setIsDraggingWheel(false);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture already released
      }
      setWheelPos((p) => clampWheelPos(Math.round(p)));
    };

    return (
      <div className="h-full w-full flex items-center justify-center">
        <div
          ref={wheelRef}
          onPointerDown={handleWheelPointerDown}
          onPointerMove={handleWheelPointerMove}
          onPointerUp={handleWheelPointerUp}
          onPointerCancel={handleWheelPointerUp}
          role="listbox"
          aria-label="Seleziona sezione archivio"
          className="relative w-full h-[340px] flex items-center justify-center overflow-hidden select-none touch-none"
          style={{ perspective: '700px' }}
        >
          {/* Due linee orizzontali sottili per la voce selezionata al centro */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-[62px] border-y border-black"
          />

          {ARCHIVIO_ITEMS.map((item, idx) => {
            const rel = idx - wheelPos;
            const absRel = Math.abs(rel);
            const isCenter = idx === centerIndex && absRel < 0.35;

            const angleDeg = rel * 28;
            const rad = (angleDeg * Math.PI) / 180;
            const translateY = Math.sin(rad) * 136;
            const scale = Math.max(0.55, 1 - absRel * 0.22);
            const opacity =
              absRel >= 2.5
                ? 0
                : Math.max(0.28, 1 - Math.pow(absRel / 2.35, 0.9) * 0.72);

            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={isCenter}
                onClick={() => {
                  if (dragDistance.current >= 6) return;
                  if (isCenter) {
                    if (item.id === 'recap') {
                      toast.showToast('Qui potrai vedere e scaricare il recap.');
                    } else {
                      nav.push(item.screen);
                    }
                  } else {
                    setIsDraggingWheel(false);
                    setWheelPos(idx);
                  }
                }}
                style={{
                  transform: `translate3d(0, ${translateY}px, 0) rotateX(${-angleDeg}deg) scale(${scale})`,
                  opacity,
                  transition: isDraggingWheel
                    ? 'none'
                    : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out',
                }}
                className={`absolute left-1/2 -translate-x-1/2 w-3/4 h-[62px] flex items-center justify-center rounded-none bg-transparent text-black focus-visible:outline-2 focus-visible:outline-black cursor-pointer ${
                  isCenter
                    ? 'text-2xl font-semibold tracking-tight'
                    : 'text-xl font-normal'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <WireframeBottomToast
          mounted={toast.mounted}
          visible={toast.visible}
          message={toast.message}
        />
      </div>
    );
  }

  // 1. Ricordi - scelta del mese e griglia 9x10 foto
  if (screen === 'archivio_vecchie_foto') {
    const activeMonthIndex = clampMonthPos(Math.round(monthWheelPos));

    const handleMonthPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      isMonthPointerActive.current = true;
      monthDragStartY.current = e.clientY;
      monthDragStartPos.current = monthWheelPos;
      monthDragDist.current = 0;
      setIsDraggingMonthWheel(true);
    };

    const handleMonthPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isMonthPointerActive.current) return;
      const dy = e.clientY - monthDragStartY.current;
      monthDragDist.current = Math.max(monthDragDist.current, Math.abs(dy));
      if (monthDragDist.current >= 6) {
        try {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        } catch {
          // Ignore if pointer capture unavailable
        }
        setMonthWheelPos(clampMonthPos(monthDragStartPos.current - dy / 48));
      }
    };

    const handleMonthPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isMonthPointerActive.current) return;
      isMonthPointerActive.current = false;
      setIsDraggingMonthWheel(false);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture already released
      }
      setMonthWheelPos((p) => clampMonthPos(Math.round(p)));
    };

    const openMemoryDetail = () => {
      setRicordoBaseMonthIndex(activeMonthIndex);
      setRicordoPhotoStep(0);
      setRicordoPhotoDragX(0);
      nav.push('archivio_ricordo_dettaglio');
    };

    return (
      <div className="w-full flex flex-col">
        {/* Selettore a rotella dei mesi */}
        <div
          ref={monthWheelRef}
          onPointerDown={handleMonthPointerDown}
          onPointerMove={handleMonthPointerMove}
          onPointerUp={handleMonthPointerUp}
          onPointerCancel={handleMonthPointerUp}
          role="listbox"
          aria-label="Seleziona mese dei ricordi"
          className="relative -mt-2 w-full h-[150px] flex items-center justify-center overflow-hidden select-none touch-none"
          style={{ perspective: '700px' }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-[40px] border-y border-black"
          />

          {RICORDI_MONTHS.map((label, idx) => {
            const rel = idx - monthWheelPos;
            const absRel = Math.abs(rel);
            const isCenter = idx === activeMonthIndex && absRel < 0.35;

            const angleDeg = rel * 24;
            const rad = (angleDeg * Math.PI) / 180;
            const translateY = Math.sin(rad) * 82;
            const scale = Math.max(0.62, 1 - absRel * 0.2);
            const opacity = Math.max(0.32, 1 - absRel * 0.36);

            return (
              <button
                key={label}
                type="button"
                role="option"
                aria-selected={isCenter}
                onClick={() => {
                  if (monthDragDist.current >= 6) return;
                  setIsDraggingMonthWheel(false);
                  setMonthWheelPos(idx);
                }}
                style={{
                  transform: `translate3d(0, ${translateY}px, 0) rotateX(${-angleDeg}deg) scale(${scale})`,
                  opacity,
                  transition: isDraggingMonthWheel
                    ? 'none'
                    : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out',
                }}
                className={`absolute left-1/2 -translate-x-1/2 w-3/4 h-[40px] flex items-center justify-center rounded-none bg-transparent text-black focus-visible:outline-2 focus-visible:outline-black cursor-pointer ${
                  isCenter
                    ? 'text-lg font-semibold tracking-tight'
                    : 'text-base font-normal'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Griglia fitta 9 colonne x 10 righe a tutta larghezza */}
        <div className="-mx-4 w-[calc(100%+2rem)] mt-1 grid grid-cols-9 gap-[2px]">
          {RICORDI_CELLS.map((cellIndex) => {
            const key = `${activeMonthIndex}-${cellIndex}`;

            return (
              <button
                key={key}
                type="button"
                aria-label={`Apri ricordo ${cellIndex + 1} di ${RICORDI_MONTHS[activeMonthIndex]}`}
                onClick={openMemoryDetail}
                className="relative aspect-square w-full rounded-none border border-black bg-white hover:bg-neutral-50 active:bg-neutral-100 overflow-hidden select-none focus-visible:outline-2 focus-visible:outline-black focus-visible:z-10 cursor-pointer"
              >
                <svg
                  className="absolute inset-0 h-full w-full pointer-events-none"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="100"
                    y2="100"
                    stroke="#000000"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                  <line
                    x1="100"
                    y1="0"
                    x2="0"
                    y2="100"
                    stroke="#000000"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 1b. Ricordo con data dinamica allo scorrimento
  if (screen === 'archivio_ricordo_dettaglio') {
    const slots = [ricordoPhotoStep - 1, ricordoPhotoStep, ricordoPhotoStep + 1];
    const stride = 280; // 264px riquadro + 16px distanza
    const currentMemoryDate = getMemoryDateForStep(ricordoBaseMonthIndex, ricordoPhotoStep);

    const handleRicordoPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      ricordoPhotoStart.current = { x: e.clientX, time: Date.now() };
      ricordoPhotoDragDist.current = 0;
      setIsDraggingRicordoPhoto(true);
    };

    const handleRicordoPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!ricordoPhotoStart.current) return;
      const dx = e.clientX - ricordoPhotoStart.current.x;
      ricordoPhotoDragDist.current = Math.max(ricordoPhotoDragDist.current, Math.abs(dx));

      if (ricordoPhotoDragDist.current >= 8) {
        try {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        } catch {
          // Ignore if pointer capture unavailable
        }
        setRicordoPhotoDragX(dx);
      }
    };

    const handleRicordoPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!ricordoPhotoStart.current) return;
      const elapsed = Math.max(16, Date.now() - ricordoPhotoStart.current.time);
      ricordoPhotoStart.current = null;
      setIsDraggingRicordoPhoto(false);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture already released
      }

      const moved = Math.abs(ricordoPhotoDragX);
      const velocity = moved / elapsed;
      const shouldSwitch = moved >= 44 || (moved >= 18 && velocity >= 0.35);

      if (shouldSwitch) {
        const direction = ricordoPhotoDragX < 0 ? 1 : -1;
        setRicordoPhotoStep((prev) => prev + direction);
      }
      setRicordoPhotoDragX(0);
    };

    return (
      <div className="w-full flex flex-col items-center">
        <h2 className="w-full text-center text-base font-semibold text-black mb-4">
          {currentMemoryDate.label}
        </h2>

        {/* Carosello orizzontale delle foto con anteprime laterali tagliate dal bordo */}
        <div
          onPointerDown={handleRicordoPointerDown}
          onPointerMove={handleRicordoPointerMove}
          onPointerUp={handleRicordoPointerUp}
          onPointerCancel={handleRicordoPointerUp}
          className="relative -mx-4 w-[calc(100%+2rem)] h-[240px] flex items-center justify-center overflow-hidden select-none touch-none mb-6"
        >
          {slots.map((slot) => {
            const itemIndex = ((slot % RICORDI_CAROUSEL_SLOTS) + RICORDI_CAROUSEL_SLOTS) % RICORDI_CAROUSEL_SLOTS;
            const slotDate = getMemoryDateForStep(ricordoBaseMonthIndex, slot);
            const rel = slot - ricordoPhotoStep + ricordoPhotoDragX / stride;
            const x = rel * stride;
            const isCenter = slot === ricordoPhotoStep;

            return (
              <button
                key={slot}
                type="button"
                aria-label={`Fotografia ${itemIndex + 1} del ${slotDate.label}`}
                onClick={() => {
                  if (ricordoPhotoDragDist.current >= 8) return;
                  if (!isCenter) {
                    setRicordoPhotoStep(slot);
                  }
                }}
                style={{
                  transform: `translate3d(${x}px, 0, 0)`,
                  transition: isDraggingRicordoPhoto
                    ? 'none'
                    : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`absolute w-[264px] h-[240px] rounded-none border border-black bg-white p-0 overflow-hidden focus-visible:outline-2 focus-visible:outline-black cursor-pointer ${
                  isCenter ? 'z-20' : 'z-10'
                }`}
              >
                <WireframeImagePlaceholder
                  aspect="none"
                  className="w-full h-full !border-0"
                />
              </button>
            );
          })}
        </div>

        {/* Pulsanti colonna sonora e commenti */}
        <div className="w-full space-y-3">
          <button
            type="button"
            onClick={() => toast.showToast('Qui potrai scegliere la colonna sonora.')}
            className="w-full min-h-[64px] rounded-none border border-black bg-white px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Music className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] leading-tight text-neutral-600">
                  Colonna sonora {currentMemoryDate.year}
                </span>
                <span className="text-sm font-normal text-black leading-snug">
                  Scegli la colonna sonora
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => toast.showToast('Qui potrai vedere e aggiungere commenti.')}
            className="w-full min-h-[64px] rounded-none border border-black bg-white px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
          >
            <div className="flex items-center gap-3 min-w-0">
              <MessageSquare
                className="w-5 h-5 text-black shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="text-sm font-normal text-black leading-snug">
                Vedi tutti i commenti del {currentMemoryDate.year}
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <WireframeBottomToast
          mounted={toast.mounted}
          visible={toast.visible}
          message={toast.message}
        />
      </div>
    );
  }

  if (screen === 'archivio_colonna_sonora') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Colonna sonora
        </h2>

        <div className="space-y-3">
          {[1, 2, 3].map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => setSelectedTrack(track)}
              className={`w-full min-h-[56px] rounded-none border border-black px-4 py-3.5 flex items-center justify-between text-sm transition-colors ${
                selectedTrack === track
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-neutral-100'
              }`}
            >
              <span>Brano {track}</span>
              <Music className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton
            onClick={() => {
              setConfermaTarget(detailReturnScreen);
              setShowSavedPopup(true);
            }}
            className="w-3/4"
          >
            Confermare
          </WireframeButton>
        </div>

        <WireframeConfirmationPopup
          open={showSavedPopup}
          message="Salvataggio riuscito"
          onComplete={() => {
            setShowSavedPopup(false);
            nav.popTo(detailReturnScreen);
          }}
        />
      </div>
    );
  }

  if (screen === 'archivio_commenti') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Commenti e reazione
        </h2>

        <div className="grid grid-cols-3 gap-2.5 mb-3">
          {['Reazione 1', 'Reazione 2', 'Reazione 3'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setSelectedReaction(r)}
              className={`min-h-[48px] rounded-none border border-black text-xs px-2 transition-colors ${
                selectedReaction === r
                  ? 'bg-black text-white'
                  : 'bg-white text-black hover:bg-neutral-100'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <WireframeInput
          multiline
          value={commentText}
          onChange={setCommentText}
          placeholder="Aggiungi commento"
        />

        <div className="w-full flex justify-center mt-8">
          <WireframeButton
            onClick={() => {
              setConfermaTarget(detailReturnScreen);
              setShowSavedPopup(true);
            }}
            className="w-3/4"
          >
            Confermare
          </WireframeButton>
        </div>

        <WireframeConfirmationPopup
          open={showSavedPopup}
          message="Salvataggio riuscito"
          onComplete={() => {
            setShowSavedPopup(false);
            nav.popTo(detailReturnScreen);
          }}
        />
      </div>
    );
  }

  // 2. Capsula del tempo
  if (screen === 'archivio_capsula') {
    return (
      <div className="w-full pb-6">
        <div className="grid grid-cols-2 gap-3">
          {CAPSULE_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                if (card.target === 'archivio_capsula_apri') {
                  toast.showToast('Qui potrai aprire e leggere o ascoltare il messaggio.');
                } else {
                  setSelectedCapsule(card);
                  nav.push(card.target);
                }
              }}
              className="relative w-full h-[168px] rounded-[20px] border border-black bg-white px-3 pt-4 pb-3 flex flex-col items-center justify-start text-center transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
            >
              <ChevronRight
                className="absolute top-3 right-3 w-4 h-4 text-black shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />

              <div className="w-11 h-11 rounded-full border border-black bg-white flex items-center justify-center shrink-0 mb-2.5">
                {card.icon === 'check' && (
                  <Check className="w-5 h-5 text-black" strokeWidth={1.5} aria-hidden="true" />
                )}
                {card.icon === 'lock' && (
                  <Lock className="w-5 h-5 text-black" strokeWidth={1.5} aria-hidden="true" />
                )}
                {card.icon === 'mail' && (
                  <Mail className="w-5 h-5 text-black" strokeWidth={1.5} aria-hidden="true" />
                )}
              </div>

              <span className="text-xs font-semibold text-black leading-snug">{card.title}</span>

              {card.subtitle && (
                <span className="text-[11px] font-normal text-neutral-600 leading-tight mt-1">
                  {card.subtitle}
                </span>
              )}
            </button>
          ))}
        </div>

        <WireframeBottomToast
          mounted={toast.mounted}
          visible={toast.visible}
          message={toast.message}
        />
      </div>
    );
  }

  if (screen === 'archivio_capsula_apri') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-1">
          {selectedCapsule.title}
        </h2>
        {selectedCapsule.subtitle && (
          <p className="w-full text-left text-xs text-neutral-600 mb-3">
            {selectedCapsule.subtitle}
          </p>
        )}

        <WireframeImagePlaceholder className="w-full h-52 mb-3" />

        <div className="w-full border border-black bg-white p-4">
          <WireframeTextLines lines={3} />
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={() => setShowReadPopup(true)} className="w-3/4">
            Conferma di lettura
          </WireframeButton>
        </div>

        <WireframeConfirmationPopup
          open={showReadPopup}
          message="Lettura confermata"
          onComplete={() => {
            setShowReadPopup(false);
            nav.popTo('archivio_capsula');
          }}
        />
      </div>
    );
  }

  if (screen === 'archivio_capsula_conferma_lettura') {
    return (
      <WireframeConfirmationPopup
        open
        message="Lettura confermata"
        onComplete={() => nav.popTo('archivio_capsula')}
      />
    );
  }

  if (screen === 'archivio_capsula_scrivi') {
    const stepValue = (
      current: number | null,
      min: number,
      max: number,
      delta: number,
      defaultVal: number,
    ) => {
      if (current === null) return defaultVal;
      const range = max - min + 1;
      return min + (((current - min + delta) % range) + range) % range;
    };

    const formatTwoDigits = (val: number | null, placeholder: string) =>
      val === null ? placeholder : String(val).padStart(2, '0');

    const dateColumns: {
      key: 'day' | 'month' | 'year';
      label: string;
      display: string;
      onInc: () => void;
      onDec: () => void;
    }[] = [
      {
        key: 'day',
        label: 'Giorno',
        display: formatTwoDigits(capsuleDay, 'gg'),
        onInc: () => setCapsuleDay((v) => stepValue(v, 1, 31, 1, 1)),
        onDec: () => setCapsuleDay((v) => stepValue(v, 1, 31, -1, 31)),
      },
      {
        key: 'month',
        label: 'Mese',
        display: formatTwoDigits(capsuleMonth, 'mm'),
        onInc: () => setCapsuleMonth((v) => stepValue(v, 1, 12, 1, 1)),
        onDec: () => setCapsuleMonth((v) => stepValue(v, 1, 12, -1, 12)),
      },
      {
        key: 'year',
        label: 'Anno',
        display: formatTwoDigits(capsuleYear, 'aa'),
        onInc: () => setCapsuleYear((v) => stepValue(v, 26, 99, 1, 27)),
        onDec: () => setCapsuleYear((v) => stepValue(v, 26, 99, -1, 26)),
      },
    ];

    const modeOffset = (capsuleMode === 'text' ? 1 : 0) * 96 + capsuleModeDragX;

    const handleModePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      capsuleModeStartX.current = e.clientX;
      capsuleModeDragDist.current = 0;
      setIsDraggingCapsuleMode(true);
    };

    const handleModePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (capsuleModeStartX.current === null) return;
      const dx = e.clientX - capsuleModeStartX.current;
      capsuleModeDragDist.current = Math.max(capsuleModeDragDist.current, Math.abs(dx));
      if (capsuleModeDragDist.current >= 6) {
        try {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        } catch {
          // Ignore if pointer capture unavailable
        }
        const clamped = Math.max(-110, Math.min(110, dx));
        setCapsuleModeDragX(clamped);
      }
    };

    const handleModePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (capsuleModeStartX.current === null) return;
      capsuleModeStartX.current = null;
      setIsDraggingCapsuleMode(false);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture already released
      }

      if (capsuleMode === 'voice' && capsuleModeDragX > 28) {
        setCapsuleMode('text');
      } else if (capsuleMode === 'text' && capsuleModeDragX < -28) {
        setCapsuleMode('voice');
      }
      setCapsuleModeDragX(0);
    };

    return (
      <div className="w-full flex flex-col">
        {/* Testi superiori allineati a sinistra */}
        <h2 className="w-full text-left text-base font-semibold text-black leading-snug">
          Una scommessa con me stessa
        </h2>
        <p className="w-full text-left text-xs font-normal text-neutral-600 mt-0.5">
          Registrato a ottobre 2026
        </p>

        <p className="w-full text-left text-sm font-medium text-black mt-5 mb-3">
          Imposta data di apertura
        </p>

        {/* Selettore della data: gg / mm / aa con chevron sopra e sotto */}
        <div className="w-full flex items-center justify-center gap-2 mb-7">
          {dateColumns.map((col, idx) => (
            <React.Fragment key={col.key}>
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={col.onInc}
                  aria-label={`Aumenta ${col.label}`}
                  className="min-w-[44px] min-h-[36px] flex items-center justify-center text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
                >
                  <ChevronUp className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                </button>

                <div
                  aria-label={`${col.label}: ${col.display}`}
                  className="w-14 h-11 rounded-none border border-black bg-white flex items-center justify-center text-sm font-medium text-black select-none"
                >
                  {col.display}
                </div>

                <button
                  type="button"
                  onClick={col.onDec}
                  aria-label={`Diminuisci ${col.label}`}
                  className="min-w-[44px] min-h-[36px] flex items-center justify-center text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
                >
                  <ChevronDown className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>

              {idx < dateColumns.length - 1 && (
                <span
                  aria-hidden="true"
                  className="text-xl font-normal text-black px-0.5 select-none"
                >
                  /
                </span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Scelta del messaggio */}
        <p className="w-full text-center text-sm font-medium text-black mb-4">
          Scrivi il messaggio o registrarlo
        </p>

        <div
          onPointerDown={handleModePointerDown}
          onPointerMove={handleModePointerMove}
          onPointerUp={handleModePointerUp}
          onPointerCancel={handleModePointerUp}
          role="radiogroup"
          aria-label="Modalità messaggio"
          className="relative w-full h-[84px] flex items-center justify-center overflow-hidden select-none touch-none mb-7"
        >
          {/* Cerchio "I" in corsivo (a sinistra quando voice è al centro) */}
          <button
            type="button"
            role="radio"
            aria-checked={capsuleMode === 'text'}
            aria-label="Scrivi messaggio di testo"
            onClick={() => {
              if (capsuleModeDragDist.current >= 6) return;
              if (capsuleMode !== 'text') {
                setCapsuleMode('text');
              } else {
                setShowCapsuleTextModal(true);
              }
            }}
            style={{
              transform: `translate3d(${-96 + modeOffset}px, 0, 0)`,
              transition: isDraggingCapsuleMode
                ? 'none'
                : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`absolute rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-black ${
              capsuleMode === 'text'
                ? 'w-16 h-16 bg-black text-white border border-black'
                : 'w-11 h-11 bg-white text-black border border-black hover:bg-neutral-100'
            }`}
          >
            <span
              className={`italic font-serif leading-none ${
                capsuleMode === 'text' ? 'text-2xl' : 'text-lg'
              }`}
            >
              I
            </span>
          </button>

          {/* Cerchio microfono (al centro di default) */}
          <button
            type="button"
            role="radio"
            aria-checked={capsuleMode === 'voice'}
            aria-label="Registra messaggio vocale"
            onClick={() => {
              if (capsuleModeDragDist.current >= 6) return;
              if (capsuleMode !== 'voice') {
                setCapsuleMode('voice');
              } else {
                setCapsuleAudio((v) => !v);
              }
            }}
            style={{
              transform: `translate3d(${modeOffset}px, 0, 0)`,
              transition: isDraggingCapsuleMode
                ? 'none'
                : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`absolute rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-black ${
              capsuleMode === 'voice'
                ? `w-16 h-16 bg-black text-white border border-black ${
                    capsuleAudio ? 'ring-2 ring-black ring-offset-2' : ''
                  }`
                : 'w-11 h-11 bg-white text-black border border-black hover:bg-neutral-100'
            }`}
          >
            <Mic
              className={capsuleMode === 'voice' ? 'w-7 h-7' : 'w-5 h-5'}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Pulsante "Conferma e attiva" */}
        <div className="w-full flex justify-center">
          <WireframeButton
            onClick={() => {
              setConfermaTarget('archivio_capsula');
              setShowSavedPopup(true);
            }}
            className="w-3/4"
          >
            Conferma e attiva
          </WireframeButton>
        </div>

        <WireframeConfirmationPopup
          open={showSavedPopup}
          message="Salvataggio riuscito"
          onComplete={() => {
            setShowSavedPopup(false);
            nav.popTo('archivio_capsula');
          }}
        />

        {/* Modale scrittura testo opzionale al tocco sul cerchio "I" attivo */}
        {showCapsuleTextModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Scrivi messaggio per il futuro"
            onClick={() => setShowCapsuleTextModal(false)}
            className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-5"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[320px] rounded-none border border-black bg-white p-4 space-y-3"
            >
              <p className="text-sm font-semibold text-black">Scrivi messaggio</p>
              <WireframeInput
                multiline
                value={capsuleMsg}
                onChange={setCapsuleMsg}
                placeholder="Scrivi il tuo messaggio..."
              />
              <WireframeButton
                onClick={() => setShowCapsuleTextModal(false)}
                className="w-full"
              >
                Salva
              </WireframeButton>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (screen === 'archivio_capsula_data') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Impostare data
        </h2>

        <WireframeInput
          type="date"
          value={capsuleDate}
          onChange={setCapsuleDate}
          placeholder="Seleziona data"
          ariaLabel="Data di apertura"
        />

        <div className="w-full flex justify-center mt-8">
          <WireframeButton
            onClick={() => {
              setConfermaTarget('archivio_capsula');
              setShowSavedPopup(true);
            }}
            className="w-3/4"
          >
            Confermare
          </WireframeButton>
        </div>

        <WireframeConfirmationPopup
          open={showSavedPopup}
          message="Salvataggio riuscito"
          onComplete={() => {
            setShowSavedPopup(false);
            nav.popTo('archivio_capsula');
          }}
        />
      </div>
    );
  }

  // 3. Ricettario
  if (screen === 'archivio_ricettario') {
    return (
      <div className="w-full pb-6">
        <div className="grid grid-cols-2 gap-3">
          {recipes.map((recipe) => (
            <button
              key={recipe.id}
              type="button"
              onClick={() => toast.showToast('Qui potrai aprire e leggere la ricetta.')}
              className="w-full h-[158px] rounded-[20px] border border-black bg-white p-2.5 flex flex-col justify-between gap-2 text-left transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
            >
              <WireframeImagePlaceholder
                aspect="none"
                roundedClassName="rounded-xl"
                className="w-full flex-1 min-h-0"
              />
              <div className="w-full flex items-center justify-between gap-1 px-0.5 shrink-0">
                <span className="text-xs font-medium text-black leading-tight line-clamp-2">
                  {recipe.title}
                </span>
                <ChevronRight
                  className="w-4 h-4 text-black shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}

          <button
            type="button"
            onClick={() => toast.showToast('Qui potrai aggiungere una nuova ricetta.')}
            aria-label="Aggiungi una nuova ricetta"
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
  }

  if (screen === 'archivio_ricetta_aggiungere') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Nuova ricetta
        </h2>

        <WireframeImagePlaceholder className="w-full h-44 mb-3" />

        <div className="space-y-3">
          <WireframeInput
            value={recipeTitle}
            onChange={setRecipeTitle}
            placeholder="Nome ricetta"
          />
          <WireframeInput
            multiline
            value={recipeNotes}
            onChange={setRecipeNotes}
            placeholder="Aggiungi ingredienti e preparazione"
          />
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton
            onClick={() => {
              if (recipeTitle.trim()) {
                setRecipes((prev) => [
                  ...prev,
                  {
                    id: `rec-${Date.now()}`,
                    title: recipeTitle.trim(),
                    notes: recipeNotes.trim() || undefined,
                  },
                ]);
              }
              setConfermaTarget('archivio_ricettario');
              setShowSavedPopup(true);
            }}
            className="w-3/4"
          >
            Confermare
          </WireframeButton>
        </div>

        <WireframeConfirmationPopup
          open={showSavedPopup}
          message="Salvataggio riuscito"
          onComplete={() => {
            setShowSavedPopup(false);
            nav.popTo('archivio_ricettario');
          }}
        />
      </div>
    );
  }

  if (screen === 'archivio_ricetta_rivedere') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          {selectedRecipe.title}
        </h2>

        <WireframeImagePlaceholder className="w-full h-52 mb-3" />

        <div className="w-full border border-black bg-white p-4">
          {selectedRecipe.notes ? (
            <p className="text-sm text-black whitespace-pre-line">{selectedRecipe.notes}</p>
          ) : (
            <WireframeTextLines lines={4} />
          )}
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton variant="secondary" onClick={nav.pop} className="w-3/4">
            Torna indietro
          </WireframeButton>
        </div>
      </div>
    );
  }

  // 4. Recap
  if (screen === 'archivio_recap') {
    return (
      <div className="w-full space-y-3">
        <WireframeRow
          title="Video"
          icon={<Film className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />}
          onClick={() => nav.push('archivio_recap_video')}
        />
        <WireframeRow
          title="PDF"
          icon={<FileText className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />}
          onClick={() => nav.push('archivio_recap_pdf')}
        />
      </div>
    );
  }

  if (screen === 'archivio_recap_video') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">Video</h2>

        <WireframeImagePlaceholder aspect="video" className="mb-3" />

        <div className="w-full h-2.5 border border-black bg-white mb-8">
          <div className={`h-full bg-black transition-all ${videoPlaying ? 'w-2/3' : 'w-1/4'}`} />
        </div>

        <div className="w-full flex justify-center gap-3">
          <WireframeButton
            variant="secondary"
            onClick={() => setVideoPlaying(false)}
            className="w-1/3"
          >
            Stoppa
          </WireframeButton>
          <WireframeButton onClick={() => setVideoPlaying(true)} className="w-1/3">
            Rivedi
          </WireframeButton>
        </div>
      </div>
    );
  }

  if (screen === 'archivio_recap_pdf') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">PDF</h2>

        <div className="w-full border border-black bg-white p-4 space-y-3 mb-8">
          <WireframeImagePlaceholder className="h-32" />
          <WireframeTextLines lines={4} />
        </div>

        <div className="w-full flex justify-center gap-3">
          <WireframeButton
            variant="secondary"
            onClick={() => {
              setConfermaTarget('archivio_home');
              setShowSavedPopup(true);
            }}
            className="w-2/5"
          >
            Condividere
          </WireframeButton>
          <WireframeButton
            onClick={() => {
              setConfermaTarget('archivio_home');
              setShowSavedPopup(true);
            }}
            className="w-2/5"
          >
            Scaricare
          </WireframeButton>
        </div>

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

  // archivio_conferma
  return (
    <WireframeConfirmationPopup
      open
      message="Salvataggio riuscito"
      onComplete={
        confermaTarget === 'archivio_capsula'
          ? () => nav.popTo('archivio_capsula')
          : confermaTarget === 'archivio_vecchie_foto'
            ? () => nav.popTo('archivio_vecchie_foto')
            : confermaTarget === 'archivio_ricordo_dettaglio'
              ? () => nav.popTo('archivio_ricordo_dettaglio')
              : confermaTarget === 'archivio_ricettario'
                ? () => nav.popTo('archivio_ricettario')
                : nav.resetToRoot
      }
    />
  );
}
