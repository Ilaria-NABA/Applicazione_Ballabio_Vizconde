import React, { useEffect, useRef, useState } from 'react';
import { Award, ChevronRight, CloudUpload, MousePointerClick, User } from 'lucide-react';
import { NavHelpers, ScreenId } from '../../types/wireframe';
import {
  useWireframeToast,
  WireframeBottomToast,
  WireframeButton,
  WireframeConfirmationPopup,
  WireframeImagePlaceholder,
  WireframeInput,
  WireframeRow,
} from '../WireframePrimitives';

interface Props {
  screen: ScreenId;
  nav: NavHelpers;
}

export function ProfiloScreens({ screen, nav }: Props) {
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [origin, setOrigin] = useState('');
  const [autoBackup, setAutoBackup] = useState(true);
  const [backupDone, setBackupDone] = useState(false);
  const [showSavedPopup, setShowSavedPopup] = useState(false);

  const [streakOffset, setStreakOffset] = useState(0);
  const [streakDragX, setStreakDragX] = useState(0);
  const [isDraggingStreak, setIsDraggingStreak] = useState(false);
  const streakStart = useRef<{ x: number } | null>(null);
  const streakDragDist = useRef(0);
  const toast = useWireframeToast();

  useEffect(() => {
    toast.hideToast();
  }, [screen, toast.hideToast]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfilePhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (screen === 'profilo_home') {
    const sectionCards: {
      id: string;
      title: string;
      target: ScreenId;
      icon: React.ReactNode;
    }[] = [
      {
        id: 'dati-personali',
        title: 'Dati Personali',
        target: 'profilo_dati_personali',
        icon: <User className="w-12 h-12 text-black" strokeWidth={1.35} aria-hidden="true" />,
      },
      {
        id: 'dati-interattivita',
        title: 'Dati Interattività',
        target: 'profilo_traguardi',
        icon: (
          <MousePointerClick
            className="w-12 h-12 text-black"
            strokeWidth={1.35}
            aria-hidden="true"
          />
        ),
      },
      {
        id: 'backup',
        title: 'Backup',
        target: 'profilo_backup',
        icon: (
          <CloudUpload className="w-12 h-12 text-black" strokeWidth={1.35} aria-hidden="true" />
        ),
      },
    ];

    return (
      <div className="w-full flex flex-col items-center pb-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          className="hidden"
          aria-label="Cambia foto profilo"
        />

        {/* Foto profilo quadrata cliccabile */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Cambia foto profilo"
          className="w-28 h-28 rounded-none border border-black bg-white p-0 overflow-hidden transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2 cursor-pointer"
        >
          {profilePhoto ? (
            <img
              src={profilePhoto}
              alt="Foto profilo"
              className="w-full h-full object-cover grayscale"
            />
          ) : (
            <WireframeImagePlaceholder aspect="none" className="w-full h-full !border-0" />
          )}
        </button>

        {/* Nome utente centrato */}
        <p className="w-full text-center text-base font-semibold text-black mt-3 mb-5">
          {name.trim() || 'Nome Utente'}
        </p>

        {/* Griglia a due colonne delle sezioni */}
        <div className="w-full grid grid-cols-2 gap-3">
          {sectionCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                if (card.id === 'dati-personali') {
                  toast.showToast('Qui potrai consultare e modificare i tuoi dati personali.');
                } else if (card.id === 'backup') {
                  toast.showToast('Qui potrai gestire ed eseguire il backup.');
                } else {
                  nav.push(card.target);
                }
              }}
              className="relative w-full h-[158px] rounded-[20px] border border-black bg-white px-3 pt-4 pb-3.5 flex flex-col items-center justify-between text-center transition-colors hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-2"
            >
              <ChevronRight
                className="absolute top-3 right-3 w-4 h-4 text-black shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />

              <div className="flex-1 flex items-center justify-center pt-2">{card.icon}</div>

              <span className="text-xs font-medium text-black leading-tight shrink-0">
                {card.title}
              </span>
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

  if (screen === 'profilo_dati_personali') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Dati personali
        </h2>

        <div className="space-y-3">
          {['Nome e cognome', 'Email', 'Data di nascita', 'Luogo di origine'].map((field) => (
            <div key={field} className="w-full border border-black bg-white px-4 py-3 space-y-2">
              <div className="text-xs text-black">{field}</div>
              <div className="w-2/3 h-2 border border-black/40 bg-neutral-100" aria-hidden="true" />
            </div>
          ))}
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={() => nav.push('profilo_modifica')} className="w-3/4">
            Modifica
          </WireframeButton>
        </div>
      </div>
    );
  }

  if (screen === 'profilo_modifica') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Modifica dati
        </h2>

        <div className="space-y-3">
          <WireframeInput value={name} onChange={setName} placeholder="Nome e cognome" />
          <WireframeInput
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="Email"
          />
          <WireframeInput value={origin} onChange={setOrigin} placeholder="Luogo di origine" />
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={() => setShowSavedPopup(true)} className="w-3/4">
            Conferma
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

  if (screen === 'profilo_conferma') {
    return (
      <WireframeConfirmationPopup
        open
        message="Salvataggio riuscito"
        onComplete={nav.resetToRoot}
      />
    );
  }

  if (screen === 'profilo_dati_interattivita') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Dati interattività
        </h2>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="border border-black bg-white p-4 space-y-2">
            <div className="text-xs text-black">Attività</div>
            <div className="w-10 h-5 border border-black bg-neutral-100" aria-hidden="true" />
          </div>
          <div className="border border-black bg-white p-4 space-y-2">
            <div className="text-xs text-black">Costanza</div>
            <div className="w-10 h-5 border border-black bg-neutral-100" aria-hidden="true" />
          </div>
        </div>

        <WireframeRow
          title="Traguardi e streak per la costanza"
          icon={<Award className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />}
          onClick={() => nav.push('profilo_traguardi')}
        />
      </div>
    );
  }

  if (screen === 'profilo_traguardi') {
    const WEEK_LETTERS = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];
    const G_INDEX = 3; // 'G' è alla posizione 3 in WEEK_LETTERS; offset -4..+4 => D,L,M,M,G,V,S,D,L
    const colWidth = 42; // 9 colonne su ~393px (9 * 42 = 378px)
    const renderedSlots = Array.from({ length: 13 }, (_, i) => streakOffset - 6 + i);

    const achievements: { title: string; description: string }[] = [
      { title: '7 giorni', description: 'Streak settimanale' },
      { title: '30 giorni', description: 'Campione della costanza' },
      { title: '5 giorni', description: 'Boost di energie' },
      { title: '50 giorni', description: 'Sfida della vetta' },
      { title: '100 attività', description: 'Obbiettivo epico' },
      { title: '200 attività', description: 'Leggenda del progresso' },
    ];

    const handleStreakPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      streakStart.current = { x: e.clientX };
      streakDragDist.current = 0;
      setIsDraggingStreak(true);
    };

    const handleStreakPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!streakStart.current) return;
      const dx = e.clientX - streakStart.current.x;
      streakDragDist.current = Math.max(streakDragDist.current, Math.abs(dx));
      if (streakDragDist.current >= 6) {
        try {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        } catch {
          // Ignore if pointer capture unavailable
        }
        setStreakDragX(dx);
      }
    };

    const handleStreakPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!streakStart.current) return;
      streakStart.current = null;
      setIsDraggingStreak(false);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture already released
      }

      if (Math.abs(streakDragX) >= 24) {
        const steps = Math.round(-streakDragX / colWidth) || (streakDragX < 0 ? 1 : -1);
        setStreakOffset((prev) => Math.max(-7, Math.min(7, prev + steps)));
      }
      setStreakDragX(0);
    };

    return (
      <div className="w-full flex flex-col">
        {/* Fila orizzontale di 9 giorni a tutta larghezza, scorrevole con swipe */}
        <div
          onPointerDown={handleStreakPointerDown}
          onPointerMove={handleStreakPointerMove}
          onPointerUp={handleStreakPointerUp}
          onPointerCancel={handleStreakPointerUp}
          role="region"
          aria-label="Giorni della streak"
          className="relative -mx-4 w-[calc(100%+2rem)] h-[78px] overflow-hidden select-none touch-none mb-4"
        >
          {renderedSlots.map((slot) => {
            const letterIndex =
              (((G_INDEX + slot) % WEEK_LETTERS.length) + WEEK_LETTERS.length) %
              WEEK_LETTERS.length;
            const letter = WEEK_LETTERS[letterIndex];
            const isCurrentDay = slot === 0;
            const rel = slot - streakOffset + streakDragX / colWidth;
            const x = rel * colWidth;

            return (
              <div
                key={slot}
                style={{
                  width: `${colWidth}px`,
                  left: '50%',
                  transform: `translate3d(calc(-50% + ${x}px), 0, 0)`,
                  transition: isDraggingStreak
                    ? 'none'
                    : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="absolute top-0 h-full flex items-center justify-center"
              >
                <div
                  className={`flex flex-col items-center justify-center ${
                    isCurrentDay
                      ? 'w-[40px] h-[72px] rounded-xl bg-neutral-200 px-1 py-1.5 gap-1'
                      : 'w-[38px] h-[64px] px-1 py-1.5 gap-1.5'
                  }`}
                >
                  <span
                    className={`leading-none text-black ${
                      isCurrentDay ? 'text-sm font-semibold' : 'text-xs font-normal'
                    }`}
                  >
                    {letter}
                  </span>

                  {isCurrentDay ? (
                    <svg
                      viewBox="0 0 24 24"
                      className="w-7 h-7 shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 2.2C12 2.2 18 7.6 18 13.4C18 17.6 15.3 21 12 21C8.7 21 6 17.6 6 13.4C6 10.6 7.4 8.2 9.1 6.5C9.1 6.5 9.3 8.9 10.9 9.7C10.5 7.1 12 2.2 12 2.2Z"
                        fill="#FFFFFF"
                        stroke="#000000"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M12 11.4C12 11.4 14.5 13.8 14.5 15.7C14.5 17.15 13.38 18.3 12 18.3C10.62 18.3 9.5 17.15 9.5 15.7C9.5 13.8 12 11.4 12 11.4Z"
                        fill="#000000"
                      />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      className="w-[18px] h-[18px] shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 2.5C12 2.5 17.5 7.7 17.5 13.3C17.5 17.3 15 20.6 12 20.6C9 20.6 6.5 17.3 6.5 13.3C6.5 10.6 7.8 8.3 9.3 6.7C9.3 6.7 9.5 9 11 9.7C10.6 7.2 12 2.5 12 2.5Z"
                        fill="#FFFFFF"
                        stroke="#000000"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Griglia a due colonne dei traguardi */}
        <div className="w-full grid grid-cols-2 gap-3 pb-2">
          {achievements.map((item) => (
            <div
              key={item.title}
              className="w-full h-[154px] rounded-[20px] border border-black bg-white px-3 pt-4 pb-3.5 flex flex-col items-center justify-between text-center"
            >
              {/* Icona calendario con spunte */}
              <div className="flex-1 flex items-center justify-center">
                <svg
                  viewBox="0 0 32 32"
                  className="w-11 h-11 text-black"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="4"
                    y="6"
                    width="24"
                    height="22"
                    rx="3"
                    stroke="#000000"
                    strokeWidth="1.6"
                  />
                  <line x1="4" y1="12" x2="28" y2="12" stroke="#000000" strokeWidth="1.6" />
                  <line
                    x1="10"
                    y1="3.5"
                    x2="10"
                    y2="8"
                    stroke="#000000"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <line
                    x1="22"
                    y1="3.5"
                    x2="22"
                    y2="8"
                    stroke="#000000"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <polyline
                    points="9,18 11,20 14.5,16"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points="17.5,18 19.5,20 23,16"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points="13.2,23.5 15.2,25.5 18.8,21.5"
                    stroke="#000000"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div className="flex flex-col items-center shrink-0">
                <span className="text-sm font-bold text-black leading-snug">{item.title}</span>
                <span className="text-[11px] font-normal text-neutral-600 leading-tight mt-0.5">
                  {item.description}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // profilo_backup
  return (
    <div className="w-full flex flex-col">
      <h2 className="w-full text-left text-base font-semibold text-black mb-3">Backup</h2>

      <div className="w-full min-h-[56px] border border-black bg-white px-4 py-3.5 flex items-center justify-between mb-6">
        <span className="text-sm font-normal text-black">Backup automatico</span>
        <button
          type="button"
          role="switch"
          aria-checked={autoBackup}
          aria-label="Backup automatico"
          onClick={() => setAutoBackup((v) => !v)}
          className="w-12 h-7 border border-black p-0.5 flex items-center bg-white"
        >
          <span
            className={`w-5 h-5 border border-black transition-transform ${
              autoBackup ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white'
            }`}
          />
        </button>
      </div>

      {backupDone && (
        <div className="w-full border border-black bg-white px-4 py-3 text-xs text-black mb-6 text-center">
          Backup eseguito
        </div>
      )}

      <div className="w-full flex flex-col items-center gap-3">
        <WireframeButton onClick={() => setBackupDone(true)} className="w-3/4">
          Esegui backup ora
        </WireframeButton>
        <WireframeButton
          variant="secondary"
          onClick={() => setBackupDone(false)}
          className="w-3/4"
        >
          Ripristina backup
        </WireframeButton>
      </div>
    </div>
  );
}
