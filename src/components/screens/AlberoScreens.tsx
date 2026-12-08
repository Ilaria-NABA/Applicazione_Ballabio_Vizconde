import React, { useState } from 'react';
import { Calendar, Check, Mic, Paperclip, Plus } from 'lucide-react';
import { NavHelpers, ScreenId } from '../../types/wireframe';
import {
  WireframeButton,
  WireframeConfirmationPopup,
  WireframeImagePlaceholder,
  WireframeInput,
  WireframeRow,
} from '../WireframePrimitives';
import { FamilyTreeInteractive } from '../FamilyTreeInteractive';

interface Props {
  screen: ScreenId;
  nav: NavHelpers;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

interface MarkedEvent {
  id: string;
  day: number;
  month: number;
  dateIso: string;
  title: string;
}

const MONTH_NAMES = [
  'Gennaio',
  'Febbraio',
  'Marzo',
  'Aprile',
  'Maggio',
  'Giugno',
  'Luglio',
  'Agosto',
  'Settembre',
  'Ottobre',
  'Novembre',
  'Dicembre',
];

const INITIAL_MARKED_EVENTS: MarkedEvent[] = [
  { id: 'ev-1', day: 15, month: 1, dateIso: '2026-01-15', title: 'Compleanno di Giuseppe Rossi' },
  { id: 'ev-2', day: 27, month: 1, dateIso: '2026-01-27', title: 'Compleanno di Sofia Rossi' },
  { id: 'ev-3', day: 5, month: 2, dateIso: '2026-02-05', title: 'Compleanno di Paolo Rossi' },
  { id: 'ev-4', day: 14, month: 3, dateIso: '2026-03-14', title: 'Compleanno di Marco Rossi' },
  { id: 'ev-5', day: 12, month: 4, dateIso: '2026-04-12', title: 'Compleanno di Carlo Rossi' },
  { id: 'ev-6', day: 19, month: 5, dateIso: '2026-05-19', title: 'Compleanno di Chiara Bianchi' },
  { id: 'ev-7', day: 22, month: 7, dateIso: '2026-07-22', title: 'Compleanno di Elena Rossi' },
  { id: 'ev-8', day: 3, month: 9, dateIso: '2026-09-03', title: 'Compleanno di Luca Rossi' },
  { id: 'ev-9', day: 18, month: 10, dateIso: '2026-10-18', title: 'Compleanno di Anna Verdi' },
  { id: 'ev-10', day: 8, month: 11, dateIso: '2026-11-08', title: 'Compleanno di Matteo Rossi' },
  { id: 'ev-11', day: 27, month: 11, dateIso: '2026-11-27', title: 'Anniversario di Paolo e Anna' },
];

export function AlberoScreens({
  screen,
  nav,
  isFullscreen = false,
  onToggleFullscreen = () => {},
}: Props) {
  const [relativeName, setRelativeName] = useState('');
  const [relativeRole, setRelativeRole] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [photoSelected, setPhotoSelected] = useState(false);
  const [attachmentsSelected, setAttachmentsSelected] = useState(false);
  const [showSavedPopup, setShowSavedPopup] = useState(false);
  const [audioSelected, setAudioSelected] = useState(false);

  const [markedEvents, setMarkedEvents] = useState<MarkedEvent[]>(INITIAL_MARKED_EVENTS);
  const [eventTitle, setEventTitle] = useState('Compleanno nonna Maria');
  const [pickerDay, setPickerDay] = useState('15');
  const [pickerMonth, setPickerMonth] = useState('12');
  const [pickerYear, setPickerYear] = useState('2026');
  const [showEventSavedPopup, setShowEventSavedPopup] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [showEditSavedPopup, setShowEditSavedPopup] = useState(false);

  if (screen === 'albero_home') {
    if (isFullscreen) {
      return (
        <div className="w-full h-full">
          <FamilyTreeInteractive
            isFullscreen={true}
            onToggleFullscreen={onToggleFullscreen}
          />
        </div>
      );
    }

    return (
      <div className="w-full h-full flex flex-col gap-3">
        <div className="shrink-0">
          <WireframeRow
            title="Ricorrenze e Compleanni"
            icon={<Calendar className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />}
            onClick={() => nav.push('albero_promemoria')}
          />
        </div>

        <div className="flex-1 min-h-0 w-full">
          <FamilyTreeInteractive
            isFullscreen={false}
            onToggleFullscreen={onToggleFullscreen}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setShowSavedPopup(false);
            nav.push('albero_creare');
          }}
          className="w-full min-h-[56px] shrink-0 rounded-none border border-black bg-white px-4 py-3.5 flex items-center justify-between text-left transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
        >
          <span className="text-sm font-normal text-black">Aggiungi parente</span>
          <Plus className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    );
  }

  if (screen === 'albero_visualizzare') {
    if (isFullscreen) {
      return (
        <div className="w-full h-full">
          <FamilyTreeInteractive
            isFullscreen={true}
            onToggleFullscreen={onToggleFullscreen}
          />
        </div>
      );
    }

    return (
      <div className="w-full h-full flex flex-col gap-3">
        <div className="flex-1 min-h-0 w-full">
          <FamilyTreeInteractive
            isFullscreen={false}
            onToggleFullscreen={onToggleFullscreen}
          />
        </div>

        <button
          type="button"
          onClick={() => nav.push('albero_creare')}
          className="w-full min-h-[56px] shrink-0 rounded-none border border-black bg-white px-4 py-3.5 flex items-center justify-between text-left transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
        >
          <span className="text-sm font-normal text-black">Aggiungi parente</span>
          <Plus className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    );
  }

  if (screen === 'albero_creare') {
    return (
      <div className="w-full flex flex-col">
        <div className="w-full space-y-3">
          <WireframeInput
            value={relativeName}
            onChange={setRelativeName}
            placeholder="Nome e cognome"
          />

          <button
            type="button"
            onClick={() => setPhotoSelected((v) => !v)}
            aria-label="Carica foto"
            className="w-full block text-left focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
          >
            <WireframeImagePlaceholder
              className="w-full h-44"
              label={photoSelected ? 'Foto caricata' : undefined}
            />
          </button>

          <WireframeInput
            value={relativeRole}
            onChange={setRelativeRole}
            placeholder="Grado di parentela"
          />

          <WireframeInput
            value={birthYear}
            onChange={setBirthYear}
            placeholder="Anno di nascita"
          />

          <button
            type="button"
            onClick={() => setAttachmentsSelected((v) => !v)}
            aria-pressed={attachmentsSelected}
            className={`w-full min-h-[56px] rounded-none border border-black px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 ${
              attachmentsSelected ? 'bg-neutral-100' : 'bg-white'
            }`}
          >
            <span className="text-sm font-normal text-black">
              Aggiungi o carica informazioni
            </span>
            <Paperclip className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={() => setShowSavedPopup(true)} className="w-3/4">
            Conferma e continua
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

  if (screen === 'albero_carica_media') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">Parente X</h2>

        <button
          type="button"
          onClick={() => setPhotoSelected((v) => !v)}
          className="w-full text-left mb-3 focus-visible:outline-2 focus-visible:outline-black"
        >
          <WireframeImagePlaceholder
            className="h-52"
            label={photoSelected ? 'Foto caricata' : undefined}
          />
        </button>

        <button
          type="button"
          onClick={() => setAudioSelected((v) => !v)}
          className="w-full min-h-[56px] rounded-none border border-black bg-white px-4 py-3.5 flex items-center justify-between text-left transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
        >
          <div className="flex items-center gap-3">
            <Mic className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-sm font-normal text-black">
              {audioSelected ? 'Audio selezionato' : 'Carica audio di parente X'}
            </span>
          </div>
          {audioSelected ? (
            <Check className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Plus className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={() => nav.push('albero_conferma')} className="w-3/4">
            Confermare
          </WireframeButton>
        </div>
      </div>
    );
  }

  if (screen === 'albero_promemoria') {
    const days = Array.from({ length: 28 }, (_, i) => i + 1);
    const eventsByDay: Record<number, MarkedEvent> = {};
    for (const ev of markedEvents) {
      if (ev.day >= 1 && ev.day <= 28 && !eventsByDay[ev.day]) {
        eventsByDay[ev.day] = ev;
      }
    }
    const selectedEvent = selectedDay !== null ? eventsByDay[selectedDay]?.title : undefined;

    return (
      <div className="w-full flex flex-col pt-5">
        <h2 className="w-full text-center text-2xl font-semibold text-black mb-3">
          Dicembre
        </h2>

        <div className="w-full border border-black bg-white p-4 space-y-3">
          <div className="grid grid-cols-7 gap-x-2 text-center text-xs font-medium text-black">
            {['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d, i) => (
              <div key={i} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-x-2 gap-y-4">
            {days.map((day) => {
              const hasEvent = Boolean(eventsByDay[day]);
              const isSelected = day === selectedDay && hasEvent;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    if (eventsByDay[day]) {
                      setSelectedDay((prev) => (prev === day ? null : day));
                    } else {
                      setSelectedDay(null);
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`aspect-square w-full rounded-none text-xs tabular-nums flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-1 ${
                    isSelected
                      ? 'border-2 border-black bg-black text-white font-semibold'
                      : hasEvent
                        ? 'border border-black bg-neutral-200 text-black font-medium hover:bg-neutral-300'
                        : 'border border-black/40 bg-white text-black hover:border-black'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {selectedEvent && (
          <div className="w-full flex justify-center mt-4">
            <div className="w-3/4 rounded-none border-2 border-black bg-neutral-200 px-4 py-3 text-center text-sm font-semibold text-black">
              {selectedEvent}
            </div>
          </div>
        )}

        <div className="w-3/4 mx-auto space-y-3 mt-5">
          <WireframeRow
            title="Vedi tutte le date segnate"
            trailing="chevron"
            onClick={() => nav.push('albero_calendario')}
          />
          <WireframeRow
            title="Aggiungi date"
            trailing="plus"
            onClick={() => {
              setEventTitle('Compleanno nonna Maria');
              setShowEventSavedPopup(false);
              nav.push('albero_aggiungere');
            }}
          />
        </div>
      </div>
    );
  }

  if (screen === 'albero_aggiungere') {
    const handleAddEvent = () => {
      const trimmedTitle = eventTitle.trim();
      if (trimmedTitle) {
        const dayNum = Math.min(31, Math.max(1, Number(pickerDay) || 1));
        const monthNum = Math.min(12, Math.max(1, Number(pickerMonth) || 1));
        const rawYear = pickerYear.trim() || '2026';
        const fullYear =
          rawYear.length <= 2 ? `20${rawYear.padStart(2, '0')}` : rawYear.padStart(4, '0');
        const dateIso = `${fullYear}-${String(monthNum).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

        setMarkedEvents((prev) => [
          ...prev,
          {
            id: `ev-${Date.now()}`,
            day: dayNum,
            month: monthNum,
            dateIso,
            title: trimmedTitle,
          },
        ]);
      }
      setShowEventSavedPopup(true);
    };

    const stepDay = (delta: number) => {
      const cur = Math.min(31, Math.max(1, Number(pickerDay) || 1));
      const next = ((cur - 1 + delta + 31) % 31) + 1;
      setPickerDay(String(next).padStart(2, '0'));
    };

    const stepMonth = (delta: number) => {
      const cur = Math.min(12, Math.max(1, Number(pickerMonth) || 1));
      const next = ((cur - 1 + delta + 12) % 12) + 1;
      setPickerMonth(String(next).padStart(2, '0'));
    };

    const stepYear = (delta: number) => {
      const cur = Number(pickerYear) || 2026;
      const next = Math.max(1, Math.min(9999, cur + delta));
      setPickerYear(String(next).padStart(4, '0'));
    };

    return (
      <div className="min-h-full w-full flex flex-col items-center justify-center gap-10">
        <div className="w-full flex justify-center">
          <input
            type="text"
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            placeholder="Compleanno nonna Maria"
            aria-label="Titolo evento o compleanno"
            className="w-full bg-transparent border-0 rounded-none px-2 py-1 text-center text-lg font-semibold text-black placeholder:text-neutral-500 focus:outline-none focus:underline focus:underline-offset-4"
          />
        </div>

        <div
          className="w-full flex items-center justify-center gap-2"
          role="group"
          aria-label="Selettore data GG/MM/AA"
        >
          {/* GG */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => stepDay(1)}
              aria-label="Aumenta giorno"
              className="w-[70px] h-9 flex items-center justify-center text-xs text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
            >
              ▲
            </button>
            <label className="w-[70px] h-14 rounded-none border border-black bg-white flex flex-col items-center justify-center cursor-text focus-within:ring-1 focus-within:ring-black">
              <span className="text-[10px] leading-none text-neutral-600 mb-1 select-none">GG</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={pickerDay}
                onChange={(e) => setPickerDay(e.target.value.replace(/\D/g, '').slice(0, 2))}
                onBlur={() => {
                  const n = Math.min(31, Math.max(1, Number(pickerDay) || 1));
                  setPickerDay(String(n).padStart(2, '0'));
                }}
                aria-label="Giorno"
                className="w-full bg-transparent border-0 p-0 text-center text-base font-semibold leading-none text-black tabular-nums focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => stepDay(-1)}
              aria-label="Diminuisci giorno"
              className="w-[70px] h-9 flex items-center justify-center text-xs text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
            >
              ▼
            </button>
          </div>

          <span className="text-lg font-normal text-black select-none" aria-hidden="true">
            /
          </span>

          {/* MM */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => stepMonth(1)}
              aria-label="Aumenta mese"
              className="w-[70px] h-9 flex items-center justify-center text-xs text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
            >
              ▲
            </button>
            <label className="w-[70px] h-14 rounded-none border border-black bg-white flex flex-col items-center justify-center cursor-text focus-within:ring-1 focus-within:ring-black">
              <span className="text-[10px] leading-none text-neutral-600 mb-1 select-none">MM</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={pickerMonth}
                onChange={(e) => setPickerMonth(e.target.value.replace(/\D/g, '').slice(0, 2))}
                onBlur={() => {
                  const n = Math.min(12, Math.max(1, Number(pickerMonth) || 1));
                  setPickerMonth(String(n).padStart(2, '0'));
                }}
                aria-label="Mese"
                className="w-full bg-transparent border-0 p-0 text-center text-base font-semibold leading-none text-black tabular-nums focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              aria-label="Diminuisci mese"
              className="w-[70px] h-9 flex items-center justify-center text-xs text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
            >
              ▼
            </button>
          </div>

          <span className="text-lg font-normal text-black select-none" aria-hidden="true">
            /
          </span>

          {/* AA (4 cifre) */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => stepYear(1)}
              aria-label="Aumenta anno"
              className="w-[86px] h-9 flex items-center justify-center text-xs text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
            >
              ▲
            </button>
            <label className="w-[86px] h-14 rounded-none border border-black bg-white flex flex-col items-center justify-center cursor-text focus-within:ring-1 focus-within:ring-black">
              <span className="text-[10px] leading-none text-neutral-600 mb-1 select-none">AA</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={pickerYear}
                onChange={(e) => setPickerYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
                onBlur={() => {
                  if (!pickerYear.trim()) {
                    setPickerYear('2026');
                  }
                }}
                aria-label="Anno"
                className="w-full bg-transparent border-0 p-0 text-center text-base font-semibold leading-none text-black tabular-nums focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => stepYear(-1)}
              aria-label="Diminuisci anno"
              className="w-[86px] h-9 flex items-center justify-center text-xs text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
            >
              ▼
            </button>
          </div>
        </div>

        <div className="w-full flex justify-center">
          <WireframeButton onClick={handleAddEvent} className="w-3/4">
            Conferma e continua
          </WireframeButton>
        </div>

        <WireframeConfirmationPopup
          open={showEventSavedPopup}
          message="Salvataggio riuscito"
          onComplete={() => {
            setShowEventSavedPopup(false);
            nav.popTo('albero_promemoria');
          }}
        />
      </div>
    );
  }

  if (screen === 'albero_calendario') {
    const sorted = [...markedEvents].sort((a, b) =>
      a.month !== b.month ? a.month - b.month : a.day - b.day,
    );

    const groupedByMonth: { month: number; events: MarkedEvent[] }[] = [];
    for (const ev of sorted) {
      const lastGroup = groupedByMonth[groupedByMonth.length - 1];
      if (lastGroup && lastGroup.month === ev.month) {
        lastGroup.events.push(ev);
      } else {
        groupedByMonth.push({ month: ev.month, events: [ev] });
      }
    }

    return (
      <div className="w-full space-y-6">
        {groupedByMonth.map((group, idx) => (
          <div
            key={group.month}
            className={`w-full space-y-3 ${idx > 0 ? 'pt-6 border-t border-black' : ''}`}
          >
            <h2 className="w-full text-left text-sm font-semibold text-black">
              {MONTH_NAMES[group.month - 1]}
            </h2>
            <div className="w-full space-y-3">
              {group.events.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setEditingEventId(entry.id);
                    setEditTitle(entry.title);
                    setEditDate(entry.dateIso);
                    nav.push('albero_modificare');
                  }}
                  className="w-full py-1 flex items-center gap-3 text-left transition-opacity hover:opacity-70 active:opacity-50 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
                >
                  <span className="w-9 h-9 shrink-0 rounded-md border border-black bg-white flex items-center justify-center text-lg font-bold leading-none text-black tabular-nums">
                    {entry.day}
                  </span>
                  <span className="text-sm font-normal text-black truncate">
                    {entry.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (screen === 'albero_modificare') {
    const handleSaveEdit = () => {
      if (editingEventId) {
        const [, mStr, dStr] = editDate.split('-');
        const nextMonth = Number(mStr);
        const nextDay = Number(dStr);

        setMarkedEvents((prev) =>
          prev.map((ev) => {
            if (ev.id !== editingEventId) return ev;
            return {
              ...ev,
              title: editTitle.trim() || ev.title,
              dateIso: editDate || ev.dateIso,
              month: nextMonth >= 1 && nextMonth <= 12 ? nextMonth : ev.month,
              day: nextDay >= 1 && nextDay <= 31 ? nextDay : ev.day,
            };
          }),
        );
      }
      setShowEditSavedPopup(true);
    };

    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Modifica ricorrenza
        </h2>

        <div className="w-full space-y-3">
          <WireframeInput
            value={editTitle}
            onChange={setEditTitle}
            placeholder="Nome evento o persona"
            ariaLabel="Nome evento o persona"
          />
          <WireframeInput
            type="date"
            value={editDate}
            onChange={setEditDate}
            placeholder="Data"
            ariaLabel="Data ricorrenza"
          />
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={handleSaveEdit} className="w-3/4">
            Conferma e continua
          </WireframeButton>
        </div>

        <WireframeConfirmationPopup
          open={showEditSavedPopup}
          message="Salvataggio riuscito"
          onComplete={() => {
            setShowEditSavedPopup(false);
            nav.resetToRoot();
          }}
        />
      </div>
    );
  }

  // albero_conferma
  return (
    <WireframeConfirmationPopup
      open
      message="Salvataggio riuscito"
      onComplete={nav.resetToRoot}
    />
  );
}
