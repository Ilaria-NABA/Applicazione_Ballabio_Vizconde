import React, { useEffect, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  CalendarDays,
  GitFork,
  Puzzle,
  User,
} from 'lucide-react';
import { NavHelpers, ScreenId, TabId } from './types/wireframe';
import { OggiScreens } from './components/screens/OggiScreens';
import { AlberoScreens } from './components/screens/AlberoScreens';
import { ArchivioScreens } from './components/screens/ArchivioScreens';
import { InterattivitaScreens } from './components/screens/InterattivitaScreens';
import { ProfiloScreens } from './components/screens/ProfiloScreens';

const INITIAL_STACKS: Record<TabId, ScreenId[]> = {
  oggi: ['oggi_home'],
  albero: ['albero_home'],
  archivio: ['archivio_home'],
  interattivita: ['interattivita_home'],
  profilo: ['profilo_home'],
};

const TAB_ITEMS: {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'oggi', label: 'Oggi', icon: CalendarDays },
  { id: 'albero', label: 'Albero genealogico', icon: GitFork },
  { id: 'archivio', label: 'Archivio', icon: Archive },
  { id: 'interattivita', label: 'Interattività', icon: Puzzle },
  { id: 'profilo', label: 'Profilo', icon: User },
];

const SCREEN_TITLES: Record<ScreenId, string> = {
  // Oggi
  oggi_home: 'Oggi',
  oggi_anteprima_1: 'Oggi',
  oggi_anteprima_2: 'Anteprima contenuto',
  oggi_conferma: 'Conferma',
  oggi_post_salvataggio: 'Oggi',
  // Albero genealogico
  albero_home: 'Albero genealogico',
  albero_visualizzare: 'Visualizzare',
  albero_creare: 'Aggiungi parente',
  albero_carica_media: 'Foto e audio parente X',
  albero_promemoria: 'Ricorrenze e compleanni',
  albero_aggiungere: 'Aggiungi date',
  albero_calendario: 'Date segnate',
  albero_modificare: 'Modificare',
  albero_conferma: 'Conferma',
  // Interattività
  interattivita_home: 'Interattività',
  interattivita_giochi: 'Giochi',
  interattivita_quiz_svolgere: 'Quiz',
  interattivita_sfide_svolgere: 'Sfide giornaliere',
  interattivita_vocabolario: 'Vocabolario',
  interattivita_dizionario: 'Dizionario dialetto',
  interattivita_nuova_parola: 'Parole nuove',
  interattivita_proverbi: 'Proverbi / modi di dire',
  interattivita_nuovo_proverbio: 'Nuovi proverbi',
  interattivita_completamento: 'Completamento',
  interattivita_interviste: 'Interviste',
  interattivita_avvio_intervista: 'Avvio intervista',
  interattivita_stop_intervista: 'Fine intervista',
  interattivita_riascolta: 'Riascolta interviste',
  interattivita_aggiornamenti: 'Scrivere aggiornamenti',
  interattivita_conferma: 'Conferma',
  // Archivio
  archivio_home: 'Archivio',
  archivio_vecchie_foto: 'Ricordi',
  archivio_ricordo_dettaglio: 'Ricordi',
  archivio_colonna_sonora: 'Colonna sonora',
  archivio_commenti: 'Commenti e reazioni',
  archivio_capsula: 'Capsula del Tempo',
  archivio_capsula_apri: 'Lettura capsula',
  archivio_capsula_conferma_lettura: 'Conferma di lettura',
  archivio_capsula_scrivi: 'Messaggio per Futuro',
  archivio_capsula_data: 'Impostare data',
  archivio_ricettario: 'Ricettario',
  archivio_ricetta_aggiungere: 'Aggiungere ricetta',
  archivio_ricetta_rivedere: 'Rivedere ricette',
  archivio_recap: 'Recap',
  archivio_recap_video: 'Video',
  archivio_recap_pdf: 'PDF',
  archivio_conferma: '',
  // Profilo
  profilo_home: 'Profilo',
  profilo_dati_personali: 'Dati personali',
  profilo_modifica: 'Modifica',
  profilo_conferma: 'Conferma',
  profilo_dati_interattivita: 'Dati interattività',
  profilo_traguardi: 'Traguardi e Streak',
  profilo_backup: 'Backup',
};

const IPHONE14_PRO_WIDTH = 393;
const IPHONE14_PRO_HEIGHT = 852;

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('oggi');
  const [stacks, setStacks] = useState<Record<TabId, ScreenId[]>>(INITIAL_STACKS);
  const [isTreeFullscreen, setIsTreeFullscreen] = useState(false);
  const [viewport, setViewport] = useState<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 960,
  });

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const isMobileDevice = viewport.width < 500;
  const frameScale = isMobileDevice
    ? 1
    : Math.min(
        1,
        (viewport.width - 32) / IPHONE14_PRO_WIDTH,
        (viewport.height - 32) / IPHONE14_PRO_HEIGHT,
      );

  const currentStack = stacks[activeTab];
  const currentScreen = currentStack[currentStack.length - 1];
  const canGoBack = currentStack.length > 1;
  const showTreeFullscreen =
    isTreeFullscreen &&
    activeTab === 'albero' &&
    (currentScreen === 'albero_home' || currentScreen === 'albero_visualizzare');

  const nav: NavHelpers = {
    push: (screen: ScreenId) => {
      setIsTreeFullscreen(false);
      setStacks((prev) => ({
        ...prev,
        [activeTab]: [...prev[activeTab], screen],
      }));
    },
    pop: () => {
      setIsTreeFullscreen(false);
      setStacks((prev) => {
        const stack = prev[activeTab];
        if (stack.length <= 1) return prev;
        return {
          ...prev,
          [activeTab]: stack.slice(0, -1),
        };
      });
    },
    popTo: (targetScreen: ScreenId) => {
      setIsTreeFullscreen(false);
      setStacks((prev) => {
        const stack = prev[activeTab];
        const idx = stack.lastIndexOf(targetScreen);
        if (idx !== -1) {
          return {
            ...prev,
            [activeTab]: stack.slice(0, idx + 1),
          };
        }
        const root = INITIAL_STACKS[activeTab][0];
        return {
          ...prev,
          [activeTab]: root === targetScreen ? [root] : [root, targetScreen],
        };
      });
    },
    resetToRoot: () => {
      setIsTreeFullscreen(false);
      setStacks((prev) => ({
        ...prev,
        [activeTab]: [INITIAL_STACKS[activeTab][0]],
      }));
    },
    replaceRoot: (screen: ScreenId) => {
      setIsTreeFullscreen(false);
      setStacks((prev) => ({
        ...prev,
        [activeTab]: [screen],
      }));
    },
  };

  const handleTabClick = (tabId: TabId) => {
    setIsTreeFullscreen(false);
    if (tabId === activeTab) {
      setStacks((prev) => ({
        ...prev,
        [tabId]: [INITIAL_STACKS[tabId][0]],
      }));
    } else {
      setActiveTab(tabId);
    }
  };

  return (
    <div
      className={
        isMobileDevice
          ? 'h-dvh w-full bg-white flex flex-col overflow-hidden'
          : 'h-dvh w-full wireframe-canvas flex items-center justify-center overflow-hidden'
      }
    >
      <div
        style={
          isMobileDevice
            ? undefined
            : {
                width: `${IPHONE14_PRO_WIDTH * frameScale}px`,
                height: `${IPHONE14_PRO_HEIGHT * frameScale}px`,
              }
        }
        className={isMobileDevice ? 'flex-1 flex flex-col overflow-hidden' : 'relative shrink-0'}
      >
        {/* iPhone 14 Pro Exact Logical Canvas: 393 × 852 pt (19.5:9) */}
        <div
          style={
            isMobileDevice
              ? undefined
              : {
                  width: `${IPHONE14_PRO_WIDTH}px`,
                  height: `${IPHONE14_PRO_HEIGHT}px`,
                  transform: `scale(${frameScale})`,
                  transformOrigin: 'top left',
                }
          }
          className={
            isMobileDevice
              ? 'w-full h-full bg-white flex flex-col overflow-hidden pt-[env(safe-area-inset-top)]'
              : 'bg-white border-[1.5px] border-black rounded-[52px] flex flex-col overflow-hidden relative'
          }
        >
          {/* iPhone 14 Pro Top Safe-Area & Dynamic Island Wireframe (desktop preview frame only) */}
          {!isMobileDevice && (
            <div
              className="h-[50px] shrink-0 bg-white flex items-start justify-center pt-[11px]"
              aria-hidden="true"
            >
              <div className="w-[122px] h-[32px] border-[1.5px] border-black rounded-full bg-white flex items-center justify-end pr-2.5">
                <span className="w-2.5 h-2.5 border border-black rounded-full" />
              </div>
            </div>
          )}

          {/* iOS Navigation Bar Header (hidden in fullscreen tree mode) */}
          {!showTreeFullscreen && (
            <header className="h-[46px] shrink-0 border-b border-black bg-white px-2 flex items-center justify-between">
              <div className="w-11 flex items-center justify-start">
                {canGoBack && currentScreen !== 'archivio_conferma' && (
                  <button
                    type="button"
                    onClick={nav.pop}
                    aria-label="Torna indietro"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
                  >
                    <ArrowLeft className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                )}
              </div>

              <h1 className="text-[16px] font-semibold text-black tracking-tight truncate text-center px-2">
                {SCREEN_TITLES[currentScreen]}
              </h1>

              <div className="w-11" aria-hidden="true" />
            </header>
          )}

          {/* Scrollable iPhone 14 Pro Content Area */}
          <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
            <main
              className={`flex-1 min-h-0 bg-white ${
                showTreeFullscreen
                  ? 'overflow-hidden p-0'
                  : 'overflow-y-auto overscroll-y-contain wireframe-scroll px-4 py-4'
              }`}
            >
              {activeTab === 'oggi' && <OggiScreens screen={currentScreen} nav={nav} />}
              {activeTab === 'albero' && (
                <AlberoScreens
                  screen={currentScreen}
                  nav={nav}
                  isFullscreen={showTreeFullscreen}
                  onToggleFullscreen={() => setIsTreeFullscreen((v) => !v)}
                />
              )}
              {activeTab === 'archivio' && <ArchivioScreens screen={currentScreen} nav={nav} />}
              {activeTab === 'interattivita' && (
                <InterattivitaScreens screen={currentScreen} nav={nav} />
              )}
              {activeTab === 'profilo' && <ProfiloScreens screen={currentScreen} nav={nav} />}
            </main>
          </div>

          {/* iPhone 14 Pro Bottom Tab Bar (hidden when tree is fullscreen) */}
          {!showTreeFullscreen && (
            <nav
              aria-label="Navigazione principale"
              className={`shrink-0 border-t border-black bg-white ${
                isMobileDevice ? 'pb-[env(safe-area-inset-bottom)]' : ''
              }`}
            >
              <div className="grid grid-cols-5 items-stretch">
                {TAB_ITEMS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleTabClick(tab.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`relative min-h-[54px] px-0.5 pt-2 pb-1.5 flex flex-col items-center justify-start gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-black focus-visible:outline-offset-[-2px] ${
                        isActive
                          ? 'text-black bg-white'
                          : 'text-neutral-500 hover:text-black hover:bg-neutral-50'
                      }`}
                    >
                      {isActive && (
                        <span
                          className="absolute top-0 left-2 right-2 h-[2px] bg-black"
                          aria-hidden="true"
                        />
                      )}
                      <div className="h-[20px] flex items-center justify-center shrink-0">
                        <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2 : 1.35} />
                      </div>
                      <div className="min-h-[22px] flex items-start justify-center">
                        <span
                          className={`text-[10px] leading-[1.1] text-center break-words ${
                            isActive ? 'font-semibold text-black' : 'font-normal text-neutral-600'
                          }`}
                        >
                          {tab.label}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* iPhone 14 Pro Home Indicator Safe Zone (desktop preview frame only) */}
              {!isMobileDevice && (
                <div
                  className="h-[24px] flex items-center justify-center bg-white"
                  aria-hidden="true"
                >
                  <div className="w-[134px] h-[4px] bg-black rounded-full" />
                </div>
              )}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
