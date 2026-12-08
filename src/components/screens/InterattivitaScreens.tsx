import React, { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, Plus, RotateCcw, Square } from 'lucide-react';
import { NavHelpers, ScreenId } from '../../types/wireframe';
import {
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

interface QuizQuestion {
  id: number;
  question: string;
  hasImage: boolean;
  options: [string, string, string];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'In che anno si sono sposati i nonni Giuseppe e Maria?',
    hasImage: true,
    options: ['1958', '1962', '1965'],
  },
  {
    id: 2,
    question: 'Qual era il soprannome di zio Carlo da ragazzo?',
    hasImage: false,
    options: ['Il Capitano', 'Carletto', 'Il Velocista'],
  },
  {
    id: 3,
    question: 'Dove è stata scattata questa foto di famiglia?',
    hasImage: true,
    options: ['Rimini', 'Lago di Garda', 'Sorrento'],
  },
  {
    id: 4,
    question: 'Quale ricetta preparava sempre nonna Rosa la domenica?',
    hasImage: false,
    options: ['Lasagne al forno', 'Risotto ai funghi', 'Gnocchi fatti a mano'],
  },
  {
    id: 5,
    question: 'Chi è il più piccolo tra i cugini?',
    hasImage: true,
    options: ['Tommaso', 'Emma', 'Alice'],
  },
];

interface VocabCard {
  id: string;
  category: 'Dizionario' | 'Proverbio';
  frontTitle: string;
  definition: string;
}

const DICTIONARY_ITEMS: Omit<VocabCard, 'id' | 'category'>[] = [
  { frontTitle: 'Cadrega', definition: 'Sedia, nel dialetto lombardo.' },
  { frontTitle: 'Sciura', definition: 'Signora elegante o padrona di casa.' },
  { frontTitle: 'Magna', definition: 'Zia, termine affettuoso di famiglia.' },
  { frontTitle: 'Ciarla', definition: 'Chiacchiera vivace tra parenti.' },
  { frontTitle: 'Focolare', definition: 'Il camino dove si riuniva la famiglia.' },
  { frontTitle: 'Pignatta', definition: 'Pentola di terracotta per la minestra.' },
];

const PROVERB_ITEMS: Omit<VocabCard, 'id' | 'category'>[] = [
  {
    frontTitle: 'Chi dorme non piglia pesci',
    definition: 'Bisogna darsi da fare per ottenere risultati.',
  },
  {
    frontTitle: 'Tra il dire e il fare c’è di mezzo il mare',
    definition: 'È più facile promettere che realizzare.',
  },
  {
    frontTitle: 'L’abito non fa il monaco',
    definition: 'Non bisogna giudicare dalle apparenze.',
  },
  {
    frontTitle: 'A caval donato non si guarda in bocca',
    definition: 'Accetta con gratitudine ciò che ricevi in dono.',
  },
  {
    frontTitle: 'Chi trova un amico trova un tesoro',
    definition: 'L’amicizia sincera è un bene prezioso.',
  },
  {
    frontTitle: 'Ride bene chi ride ultimo',
    definition: 'Conta il risultato finale, non l’inizio.',
  },
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildShuffledVocabCards(): VocabCard[] {
  const dicts = shuffleArray(DICTIONARY_ITEMS).map((item, idx) => ({
    ...item,
    id: `dict-${idx}-${item.frontTitle}`,
    category: 'Dizionario' as const,
  }));
  const provs = shuffleArray(PROVERB_ITEMS).map((item, idx) => ({
    ...item,
    id: `prov-${idx}-${item.frontTitle}`,
    category: 'Proverbio' as const,
  }));

  // Mescola l'ordine per ogni riga garantendo che nessuna riga o colonna abbia una sola categoria
  const rowOrders = shuffleArray([true, true, true, false, false, false]);
  const cards: VocabCard[] = [];
  for (let r = 0; r < rowOrders.length; r++) {
    if (rowOrders[r]) {
      cards.push(dicts[r], provs[r]);
    } else {
      cards.push(provs[r], dicts[r]);
    }
  }
  return cards;
}

interface PodcastInterview {
  id: string;
  title: string;
}

const PODCAST_INTERVIEWS: PodcastInterview[] = [
  { id: 'int-1', title: 'I racconti di nonno Giuseppe' },
  { id: 'int-2', title: 'L’infanzia di nonna Maria' },
  { id: 'int-3', title: 'Le vacanze degli anni ’70' },
  { id: 'int-4', title: 'La ricetta della domenica' },
  { id: 'int-5', title: 'Il matrimonio del 1962' },
];

const INTERATTIVITA_ACTIVITIES: { id: string; label: string; screen: ScreenId }[] = [
  { id: 'sfide', label: 'Sfide giornaliere', screen: 'interattivita_sfide_svolgere' },
  { id: 'quiz', label: 'Quiz', screen: 'interattivita_quiz_svolgere' },
  { id: 'vocabolario', label: 'Vocabolario', screen: 'interattivita_vocabolario' },
  { id: 'interviste', label: 'Interviste', screen: 'interattivita_interviste' },
];

export function InterattivitaScreens({ screen, nav }: Props) {
  const [wheelPos, setWheelPos] = useState(1); // Centra su "Quiz" all'avvio
  const [isDraggingWheel, setIsDraggingWheel] = useState(false);
  const wheelRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef(0);
  const dragStartPos = useRef(1);
  const dragDistance = useRef(0);
  const isPointerActive = useRef(false);
  const wheelSettleTimer = useRef<number | null>(null);
  const wheelPosRef = useRef(wheelPos);
  wheelPosRef.current = wheelPos;

  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [cardOffset, setCardOffset] = useState({ x: 0, y: 0 });
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const [exitingCard, setExitingCard] = useState<{
    question: QuizQuestion;
    selectedOption: number;
    x: number;
    y: number;
    toX: number;
    toY: number;
    flying: boolean;
  } | null>(null);
  const [showQuizCompletedPopup, setShowQuizCompletedPopup] = useState(false);
  const cardStart = useRef<{ x: number; y: number; time: number } | null>(null);
  const cardDragDist = useRef(0);
  const flyTimer = useRef<number | null>(null);
  const [challengeDone, setChallengeDone] = useState<boolean[]>([false, false]);
  const [vocabCards, setVocabCards] = useState<VocabCard[]>(() => buildShuffledVocabCards());
  const [flippedVocabIds, setFlippedVocabIds] = useState<Record<string, boolean>>({});
  const [addWordToastMounted, setAddWordToastMounted] = useState(false);
  const [addWordToastVisible, setAddWordToastVisible] = useState(false);
  const addWordToastTimers = useRef<{ hide: number | null; unmount: number | null }>({
    hide: null,
    unmount: null,
  });
  const [newWord, setNewWord] = useState('');
  const [wordMeaning, setWordMeaning] = useState('');
  const [pronounceRecorded, setPronounceRecorded] = useState(false);
  const [newProverb, setNewProverb] = useState('');
  const [isRecording, setIsRecording] = useState(true);
  const [updateText, setUpdateText] = useState('');
  const [playingRow, setPlayingRow] = useState<number | null>(null);
  const [showCompletamentoPopup, setShowCompletamentoPopup] = useState(false);
  const [showSavedPopup, setShowSavedPopup] = useState(false);

  const [interviewStep, setInterviewStep] = useState(1);
  const [interviewDragX, setInterviewDragX] = useState(0);
  const [isDraggingInterview, setIsDraggingInterview] = useState(false);
  const [interviewPlayback, setInterviewPlayback] = useState<'idle' | 'playing' | 'paused'>(
    'idle',
  );
  const [interviewRestartFlash, setInterviewRestartFlash] = useState(false);
  const interviewStart = useRef<{ x: number; time: number } | null>(null);
  const interviewDragDist = useRef(0);
  const interviewFlashTimer = useRef<number | null>(null);
  const [interviewToastMounted, setInterviewToastMounted] = useState(false);
  const [interviewToastVisible, setInterviewToastVisible] = useState(false);
  const interviewToastTimers = useRef<{ hide: number | null; unmount: number | null }>({
    hide: null,
    unmount: null,
  });
  const [sfideToastMounted, setSfideToastMounted] = useState(false);
  const [sfideToastVisible, setSfideToastVisible] = useState(false);
  const sfideToastTimers = useRef<{ hide: number | null; unmount: number | null }>({
    hide: null,
    unmount: null,
  });

  const clampWheelPos = (val: number) =>
    Math.max(0, Math.min(INTERATTIVITA_ACTIVITIES.length - 1, val));

  useEffect(() => {
    if (screen !== 'interattivita_home') return;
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

  const clearAddWordToastTimers = () => {
    if (addWordToastTimers.current.hide) {
      window.clearTimeout(addWordToastTimers.current.hide);
      addWordToastTimers.current.hide = null;
    }
    if (addWordToastTimers.current.unmount) {
      window.clearTimeout(addWordToastTimers.current.unmount);
      addWordToastTimers.current.unmount = null;
    }
  };

  const clearInterviewToastTimers = () => {
    if (interviewToastTimers.current.hide) {
      window.clearTimeout(interviewToastTimers.current.hide);
      interviewToastTimers.current.hide = null;
    }
    if (interviewToastTimers.current.unmount) {
      window.clearTimeout(interviewToastTimers.current.unmount);
      interviewToastTimers.current.unmount = null;
    }
  };

  const clearSfideToastTimers = () => {
    if (sfideToastTimers.current.hide) {
      window.clearTimeout(sfideToastTimers.current.hide);
      sfideToastTimers.current.hide = null;
    }
    if (sfideToastTimers.current.unmount) {
      window.clearTimeout(sfideToastTimers.current.unmount);
      sfideToastTimers.current.unmount = null;
    }
  };

  useEffect(() => {
    return () => {
      if (flyTimer.current) window.clearTimeout(flyTimer.current);
      if (interviewFlashTimer.current) window.clearTimeout(interviewFlashTimer.current);
      clearAddWordToastTimers();
      clearInterviewToastTimers();
      clearSfideToastTimers();
    };
  }, []);

  const resetQuizState = () => {
    if (flyTimer.current) window.clearTimeout(flyTimer.current);
    setQuizIndex(0);
    setSelectedQuizOption(null);
    setCardOffset({ x: 0, y: 0 });
    setIsDraggingCard(false);
    setExitingCard(null);
    setShowQuizCompletedPopup(false);
  };

  const resetVocabolarioState = () => {
    clearAddWordToastTimers();
    setVocabCards(buildShuffledVocabCards());
    setFlippedVocabIds({});
    setAddWordToastMounted(false);
    setAddWordToastVisible(false);
  };

  const resetIntervisteState = () => {
    clearInterviewToastTimers();
    if (interviewFlashTimer.current) window.clearTimeout(interviewFlashTimer.current);
    setInterviewStep(1);
    setInterviewDragX(0);
    setIsDraggingInterview(false);
    setInterviewPlayback('idle');
    setInterviewRestartFlash(false);
    setInterviewToastMounted(false);
    setInterviewToastVisible(false);
  };

  const triggerAddWordToast = () => {
    clearAddWordToastTimers();
    setAddWordToastMounted(true);
    setAddWordToastVisible(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setAddWordToastVisible(true);
      });
    });

    addWordToastTimers.current.hide = window.setTimeout(() => {
      setAddWordToastVisible(false);
    }, 2200);

    addWordToastTimers.current.unmount = window.setTimeout(() => {
      setAddWordToastMounted(false);
    }, 2560);
  };

  const triggerInterviewToast = () => {
    clearInterviewToastTimers();
    setInterviewToastMounted(true);
    setInterviewToastVisible(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setInterviewToastVisible(true);
      });
    });

    interviewToastTimers.current.hide = window.setTimeout(() => {
      setInterviewToastVisible(false);
    }, 2200);

    interviewToastTimers.current.unmount = window.setTimeout(() => {
      setInterviewToastMounted(false);
    }, 2560);
  };

  const triggerSfideToast = () => {
    clearSfideToastTimers();
    setSfideToastMounted(true);
    setSfideToastVisible(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setSfideToastVisible(true);
      });
    });

    sfideToastTimers.current.hide = window.setTimeout(() => {
      setSfideToastVisible(false);
    }, 2200);

    sfideToastTimers.current.unmount = window.setTimeout(() => {
      setSfideToastMounted(false);
    }, 2560);
  };

  if (screen === 'interattivita_home') {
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
          aria-label="Seleziona attività"
          className="relative w-full h-[340px] flex items-center justify-center overflow-hidden select-none touch-none"
          style={{ perspective: '700px' }}
        >
          {/* Indicatori orizzontali stile sveglia iPhone per la riga centrale */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-[62px] border-y border-black"
          />

          {INTERATTIVITA_ACTIVITIES.map((activity, idx) => {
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
                key={activity.id}
                type="button"
                role="option"
                aria-selected={isCenter}
                onClick={() => {
                  if (dragDistance.current >= 6) return;
                  if (isCenter) {
                    if (activity.id === 'sfide') {
                      triggerSfideToast();
                      return;
                    }
                    clearSfideToastTimers();
                    setSfideToastMounted(false);
                    setSfideToastVisible(false);
                    if (activity.screen === 'interattivita_quiz_svolgere') {
                      resetQuizState();
                    } else if (activity.screen === 'interattivita_vocabolario') {
                      resetVocabolarioState();
                    } else if (activity.screen === 'interattivita_interviste') {
                      resetIntervisteState();
                    }
                    nav.push(activity.screen);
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
                {activity.label}
              </button>
            );
          })}
        </div>

        {sfideToastMounted && (
          <div
            role="status"
            aria-live="polite"
            style={{
              transform: sfideToastVisible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 100%, 0)',
              transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="absolute inset-x-0 bottom-0 z-50 w-full rounded-t-[20px] border-t border-x border-black bg-white px-5 py-6 text-center pointer-events-none"
          >
            <p className="text-sm font-normal text-black">
              Qui si faranno le sfide del giorno.
            </p>
          </div>
        )}
      </div>
    );
  }

  // Giochi branch
  if (screen === 'interattivita_giochi') {
    return (
      <div className="w-full space-y-3">
        <WireframeRow
          title="Quiz"
          onClick={() => {
            resetQuizState();
            nav.push('interattivita_quiz_svolgere');
          }}
        />
        <WireframeRow
          title="Sfide giornaliere"
          onClick={() => nav.push('interattivita_sfide_svolgere')}
        />
      </div>
    );
  }

  if (screen === 'interattivita_quiz_svolgere') {
    const remaining = Math.max(0, QUIZ_QUESTIONS.length - quizIndex);
    const currentQuestion = QUIZ_QUESTIONS[quizIndex];
    const nextQuestion = QUIZ_QUESTIONS[quizIndex + 1];
    const thirdQuestion = QUIZ_QUESTIONS[quizIndex + 2];

    const dragProgress =
      selectedQuizOption !== null
        ? Math.min(1, Math.hypot(cardOffset.x, cardOffset.y) / 110)
        : 0;

    const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!currentQuestion) return;
      cardStart.current = { x: e.clientX, y: e.clientY, time: Date.now() };
      cardDragDist.current = 0;
      setIsDraggingCard(true);
    };

    const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!cardStart.current) return;
      const dx = e.clientX - cardStart.current.x;
      const dy = e.clientY - cardStart.current.y;
      const dist = Math.hypot(dx, dy);
      cardDragDist.current = Math.max(cardDragDist.current, dist);

      if (dist >= 8) {
        try {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        } catch {
          // Ignore if pointer capture unavailable
        }
        if (selectedQuizOption !== null) {
          setCardOffset({ x: dx, y: dy });
        } else {
          setCardOffset({ x: dx * 0.14, y: dy * 0.14 });
        }
      }
    };

    const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!cardStart.current) return;
      const elapsed = Math.max(16, Date.now() - cardStart.current.time);
      cardStart.current = null;
      setIsDraggingCard(false);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture already released
      }

      const moved = Math.hypot(cardOffset.x, cardOffset.y);
      const velocity = moved / elapsed;
      const shouldSwipe =
        selectedQuizOption !== null && (moved >= 42 || (moved >= 18 && velocity >= 0.35));

      if (shouldSwipe && currentQuestion && selectedQuizOption !== null) {
        const ux = moved > 0 ? cardOffset.x / moved : 1;
        const uy = moved > 0 ? cardOffset.y / moved : 0;
        const throwDist = 420;
        const swipedQuestion = currentQuestion;
        const swipedOption = selectedQuizOption;
        const startX = cardOffset.x;
        const startY = cardOffset.y;
        const nextIdx = quizIndex + 1;

        if (flyTimer.current) window.clearTimeout(flyTimer.current);
        setExitingCard({
          question: swipedQuestion,
          selectedOption: swipedOption,
          x: startX,
          y: startY,
          toX: ux * throwDist,
          toY: uy * throwDist,
          flying: false,
        });
        setQuizIndex(nextIdx);
        setSelectedQuizOption(null);
        setCardOffset({ x: 0, y: 0 });

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setExitingCard((prev) => (prev ? { ...prev, flying: true } : null));
          });
        });

        flyTimer.current = window.setTimeout(() => {
          setExitingCard(null);
          if (nextIdx >= QUIZ_QUESTIONS.length) {
            setShowQuizCompletedPopup(true);
          }
        }, 260);
      } else {
        setCardOffset({ x: 0, y: 0 });
      }
    };

    const renderCardBody = (
      q: QuizQuestion,
      selectedIdx: number | null,
      interactive: boolean,
    ) => (
      <div className="w-full min-h-[372px] flex flex-col justify-between gap-3.5">
        <p className="text-sm font-semibold text-black leading-snug">{q.question}</p>

        {q.hasImage && <WireframeImagePlaceholder className="w-full h-32" />}

        <div className="space-y-2">
          {q.options.map((opt, idx) => {
            const isSelected = selectedIdx === idx;
            return (
              <button
                key={opt}
                type="button"
                disabled={!interactive}
                onClick={(e) => {
                  if (!interactive) return;
                  e.stopPropagation();
                  if (cardDragDist.current >= 8) return;
                  setSelectedQuizOption(idx);
                }}
                aria-pressed={interactive ? isSelected : undefined}
                className={`w-full min-h-[44px] rounded-none px-3.5 py-2.5 text-left text-xs text-black transition-colors focus-visible:outline-2 focus-visible:outline-black ${
                  isSelected
                    ? 'border-2 border-black bg-neutral-200 font-semibold'
                    : interactive
                      ? 'border border-black bg-white font-normal hover:bg-neutral-100'
                      : 'border border-black bg-white font-normal'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );

    return (
      <div className="min-h-full w-full flex flex-col items-center justify-center gap-6 overflow-hidden">
        <p className="text-sm font-medium text-black tabular-nums">
          {remaining === 1 ? '1 rimasta' : `${remaining} rimaste`}
        </p>

        <div className="relative w-[86%] flex items-center justify-center pb-6">
          {/* Terza flashcard in fondo alla pila */}
          {thirdQuestion && (
            <div
              key={thirdQuestion.id}
              aria-hidden="true"
              style={{
                transform: `translate3d(0, ${20 - 10 * dragProgress}px, 0) scale(${0.92 + 0.04 * dragProgress})`,
                transition: isDraggingCard
                  ? 'none'
                  : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 rounded-none border border-black bg-white p-4 z-10"
            >
              {renderCardBody(thirdQuestion, null, false)}
            </div>
          )}

          {/* Seconda flashcard subito sotto quella attiva (testo già visibile durante lo swipe) */}
          {nextQuestion && (
            <div
              key={nextQuestion.id}
              aria-hidden="true"
              style={{
                transform: `translate3d(0, ${10 * (1 - dragProgress)}px, 0) scale(${0.96 + 0.04 * dragProgress})`,
                transition: isDraggingCard
                  ? 'none'
                  : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 rounded-none border border-black bg-white p-4 z-20"
            >
              {renderCardBody(nextQuestion, null, false)}
            </div>
          )}

          {/* Flashcard attiva in primo piano */}
          {currentQuestion && (
            <div
              key={currentQuestion.id}
              onPointerDown={handleCardPointerDown}
              onPointerMove={handleCardPointerMove}
              onPointerUp={handleCardPointerUp}
              onPointerCancel={handleCardPointerUp}
              style={{
                transform: `translate3d(${cardOffset.x}px, ${cardOffset.y}px, 0) rotate(${cardOffset.x * 0.035}deg)`,
                transition: isDraggingCard
                  ? 'none'
                  : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative z-30 w-full rounded-none border border-black bg-white p-4 select-none touch-none"
            >
              {renderCardBody(currentQuestion, selectedQuizOption, true)}
            </div>
          )}

          {/* Flashcard appena scartata che vola via fluidamente */}
          {exitingCard && (
            <div
              key={`exit-${exitingCard.question.id}`}
              aria-hidden="true"
              style={{
                transform: `translate3d(${exitingCard.flying ? exitingCard.toX : exitingCard.x}px, ${exitingCard.flying ? exitingCard.toY : exitingCard.y}px, 0) rotate(${(exitingCard.flying ? exitingCard.toX : exitingCard.x) * 0.035}deg)`,
                opacity: exitingCard.flying ? 0 : 1,
                transition:
                  'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease-out',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 z-40 rounded-none border border-black bg-white p-4"
            >
              {renderCardBody(exitingCard.question, exitingCard.selectedOption, false)}
            </div>
          )}
        </div>

        <WireframeConfirmationPopup
          open={showQuizCompletedPopup}
          message="Completamento riuscito"
          onComplete={() => {
            resetQuizState();
            nav.resetToRoot();
          }}
        />
      </div>
    );
  }

  if (screen === 'interattivita_sfide_svolgere') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Sfide giornaliere
        </h2>

        <div className="space-y-3">
          {[0, 1].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() =>
                setChallengeDone((prev) => prev.map((v, i) => (i === idx ? !v : v)))
              }
              className="w-full min-h-[56px] rounded-none border border-black bg-white px-4 py-3.5 flex items-center gap-3 text-left text-sm text-black hover:bg-neutral-100"
            >
              <span
                className={`w-4 h-4 border border-black flex items-center justify-center shrink-0 text-xs ${
                  challengeDone[idx] ? 'bg-black text-white' : 'bg-white'
                }`}
              >
                {challengeDone[idx] ? '✓' : ''}
              </span>
              <span>Sfida {idx + 1}</span>
            </button>
          ))}
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={() => nav.push('interattivita_completamento')} className="w-3/4">
            Completa
          </WireframeButton>
        </div>
      </div>
    );
  }

  // Vocabolario branch (griglia stile memory + carta Aggiungi)
  if (screen === 'interattivita_vocabolario') {
    return (
      <div className="w-full pb-2">
        <div className="grid grid-cols-2 gap-3">
          {vocabCards.map((card) => {
            const isFlipped = Boolean(flippedVocabIds[card.id]);
            return (
              <button
                key={card.id}
                type="button"
                aria-pressed={isFlipped}
                onClick={() =>
                  setFlippedVocabIds((prev) => ({
                    ...prev,
                    [card.id]: !prev[card.id],
                  }))
                }
                style={{ perspective: '900px' }}
                className="w-full h-[176px] rounded-xl bg-transparent text-left focus-visible:outline-2 focus-visible:outline-black cursor-pointer"
              >
                <div
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="relative w-full h-full"
                >
                  {/* Dorso della carta */}
                  <div
                    style={{ backfaceVisibility: 'hidden' }}
                    className="absolute inset-0 rounded-xl border border-black bg-neutral-100 flex items-center justify-center p-3 text-center"
                  >
                    <span className="text-sm font-medium text-black">{card.category}</span>
                  </div>

                  {/* Fronte della carta */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className="absolute inset-0 rounded-xl border border-black bg-white flex flex-col items-center justify-center p-3 text-center gap-2 overflow-hidden"
                  >
                    <span
                      className={`font-bold text-black leading-tight ${
                        card.category === 'Proverbio' ? 'text-[15px]' : 'text-xl'
                      }`}
                    >
                      {card.frontTitle}
                    </span>
                    <span className="text-xs font-normal text-neutral-700 leading-snug">
                      {card.definition}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {/* Carta speciale fissa a faccia in su in fondo alla griglia */}
          <div className="w-full h-[176px] rounded-xl border border-black bg-white flex flex-col items-center justify-center p-3 text-center gap-3">
            <span className="text-sm font-medium text-black">Aggiungi</span>
            <button
              type="button"
              aria-label="Aggiungi nuove parole"
              onClick={triggerAddWordToast}
              className="w-16 h-16 flex items-center justify-center rounded-xl bg-white text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black cursor-pointer"
            >
              <Plus className="w-11 h-11 text-black" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>

        {addWordToastMounted && (
          <div
            role="status"
            aria-live="polite"
            style={{
              transform: addWordToastVisible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 100%, 0)',
              transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="absolute inset-x-0 bottom-0 z-50 w-full rounded-t-[20px] border-t border-x border-black bg-white px-5 py-6 text-center pointer-events-none"
          >
            <p className="text-sm font-normal text-black">
              Qui potrai scrivere nuove parole.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (screen === 'interattivita_dizionario') {
    return (
      <div className="w-full space-y-3">
        {[1, 2, 3].map((row) => (
          <div key={row} className="w-full border border-black bg-white px-4 py-3.5 space-y-2">
            <div className="w-1/3 h-2.5 border border-black bg-neutral-100" aria-hidden="true" />
            <WireframeTextLines lines={1} widths={['w-3/4']} />
          </div>
        ))}

        <WireframeRow
          title="Scrivere e pronunciare parole nuove"
          trailing="plus"
          onClick={() => nav.push('interattivita_nuova_parola')}
        />
      </div>
    );
  }

  if (screen === 'interattivita_nuova_parola') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Nuova parola
        </h2>

        <div className="space-y-3">
          <WireframeInput
            value={newWord}
            onChange={setNewWord}
            placeholder="Parola in dialetto / lingua origine"
          />
          <WireframeInput
            value={wordMeaning}
            onChange={setWordMeaning}
            placeholder="Significato"
          />
          <button
            type="button"
            onClick={() => setPronounceRecorded((v) => !v)}
            className="w-full min-h-[56px] rounded-none border border-black bg-white px-4 py-3.5 flex items-center justify-between text-left hover:bg-neutral-100"
          >
            <div className="flex items-center gap-3">
              <Mic className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-sm font-normal text-black">
                {pronounceRecorded ? 'Pronuncia registrata' : 'Pronuncia parola'}
              </span>
            </div>
            <Plus className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={() => setShowCompletamentoPopup(true)} className="w-3/4">
            Completamento
          </WireframeButton>
        </div>

        <WireframeConfirmationPopup
          open={showCompletamentoPopup}
          message="Completamento riuscito"
          onComplete={() => {
            setShowCompletamentoPopup(false);
            nav.resetToRoot();
          }}
        />
      </div>
    );
  }

  if (screen === 'interattivita_proverbi') {
    return (
      <div className="w-full space-y-3">
        {[1, 2].map((row) => (
          <div key={row} className="w-full border border-black bg-white px-4 py-3.5">
            <WireframeTextLines lines={2} />
          </div>
        ))}

        <WireframeRow
          title="Scrivere nuovi proverbi / modi di dire"
          trailing="plus"
          onClick={() => nav.push('interattivita_nuovo_proverbio')}
        />
      </div>
    );
  }

  if (screen === 'interattivita_nuovo_proverbio') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Nuovo proverbio
        </h2>

        <WireframeInput
          multiline
          value={newProverb}
          onChange={setNewProverb}
          placeholder="Scrivi proverbio / modo di dire"
        />

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={() => setShowCompletamentoPopup(true)} className="w-3/4">
            Completamento
          </WireframeButton>
        </div>

        <WireframeConfirmationPopup
          open={showCompletamentoPopup}
          message="Completamento riuscito"
          onComplete={() => {
            setShowCompletamentoPopup(false);
            nav.resetToRoot();
          }}
        />
      </div>
    );
  }

  if (screen === 'interattivita_completamento') {
    return (
      <WireframeConfirmationPopup
        open
        message="Completamento riuscito"
        onComplete={nav.resetToRoot}
      />
    );
  }

  // Interviste branch (stile podcast)
  if (screen === 'interattivita_interviste') {
    const count = PODCAST_INTERVIEWS.length;
    const slots = [
      interviewStep - 2,
      interviewStep - 1,
      interviewStep,
      interviewStep + 1,
      interviewStep + 2,
    ];
    const stride = 272; // 260px card + 12px gap

    const handleInterviewPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      interviewStart.current = { x: e.clientX, time: Date.now() };
      interviewDragDist.current = 0;
      setIsDraggingInterview(true);
    };

    const handleInterviewPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!interviewStart.current) return;
      const dx = e.clientX - interviewStart.current.x;
      interviewDragDist.current = Math.max(interviewDragDist.current, Math.abs(dx));

      if (interviewDragDist.current >= 8) {
        try {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        } catch {
          // Ignore if pointer capture unavailable
        }
        setInterviewDragX(dx);
      }
    };

    const handleInterviewPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!interviewStart.current) return;
      const elapsed = Math.max(16, Date.now() - interviewStart.current.time);
      interviewStart.current = null;
      setIsDraggingInterview(false);
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture already released
      }

      const moved = Math.abs(interviewDragX);
      const velocity = moved / elapsed;
      const shouldSwitch = moved >= 48 || (moved >= 18 && velocity >= 0.35);

      if (shouldSwitch) {
        const direction = interviewDragX < 0 ? 1 : -1;
        setInterviewStep((prev) => prev + direction);
        setInterviewPlayback('idle');
      }
      setInterviewDragX(0);
    };

    const handleRestartControl = () => {
      if (interviewFlashTimer.current) window.clearTimeout(interviewFlashTimer.current);
      setInterviewPlayback('playing');
      setInterviewRestartFlash(true);
      interviewFlashTimer.current = window.setTimeout(() => {
        setInterviewRestartFlash(false);
      }, 200);
    };

    return (
      <div className="min-h-full w-full flex flex-col items-center justify-center pb-4">
        {/* Carosello orizzontale delle interviste al centro come elemento principale */}
        <div
          onPointerDown={handleInterviewPointerDown}
          onPointerMove={handleInterviewPointerMove}
          onPointerUp={handleInterviewPointerUp}
          onPointerCancel={handleInterviewPointerUp}
          className="relative -mx-4 w-[calc(100%+2rem)] h-[272px] flex items-center justify-center overflow-hidden select-none touch-none"
        >
          {slots.map((slot) => {
            const itemIndex = ((slot % count) + count) % count;
            const interview = PODCAST_INTERVIEWS[itemIndex];
            const rel = slot - interviewStep + interviewDragX / stride;
            const absRel = Math.abs(rel);
            const x = rel * stride;
            const scale = Math.max(0.88, 1 - absRel * 0.08);
            const opacity = Math.max(0.45, 1 - absRel * 0.42);
            const isCenter = slot === interviewStep;

            return (
              <div
                key={slot}
                onClick={() => {
                  if (interviewDragDist.current >= 8) return;
                  if (!isCenter) {
                    setInterviewStep(slot);
                    setInterviewPlayback('idle');
                  }
                }}
                style={{
                  transform: `translate3d(${x}px, 0, 0) scale(${scale})`,
                  opacity,
                  transition: isDraggingInterview
                    ? 'none'
                    : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease-out',
                }}
                className={`absolute w-[260px] h-[260px] aspect-square rounded-none border border-black bg-white p-4 flex flex-col items-center ${
                  isCenter ? 'z-20' : 'z-10 cursor-pointer'
                }`}
              >
                <p className="w-full text-center text-sm font-semibold text-black leading-tight truncate shrink-0">
                  {interview.title}
                </p>

                <WireframeImagePlaceholder
                  aspect="square"
                  className="w-[118px] h-[118px] shrink-0 mt-2.5"
                />

                <div
                  className="w-full flex items-center justify-center gap-5 shrink-0 mt-auto"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label="Riavvia"
                    disabled={!isCenter}
                    onClick={() => {
                      if (!isCenter) return;
                      handleRestartControl();
                    }}
                    className={`w-10 h-10 rounded-none border border-black flex items-center justify-center text-black transition-colors focus-visible:outline-2 focus-visible:outline-black ${
                      interviewRestartFlash && isCenter
                        ? 'bg-neutral-200'
                        : 'bg-white hover:bg-neutral-100'
                    }`}
                  >
                    <RotateCcw className="w-4 h-4 text-black" strokeWidth={1.5} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-label="Pausa"
                    aria-pressed={isCenter ? interviewPlayback === 'paused' : undefined}
                    disabled={!isCenter}
                    onClick={() => {
                      if (!isCenter) return;
                      setInterviewPlayback('paused');
                    }}
                    className={`w-10 h-10 rounded-none border flex items-center justify-center text-black transition-colors focus-visible:outline-2 focus-visible:outline-black ${
                      interviewPlayback === 'paused' && isCenter
                        ? 'border-2 border-black bg-neutral-200'
                        : 'border-black bg-white hover:bg-neutral-100'
                    }`}
                  >
                    <Pause className="w-4 h-4 text-black" strokeWidth={1.5} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    aria-label="Play"
                    aria-pressed={isCenter ? interviewPlayback === 'playing' : undefined}
                    disabled={!isCenter}
                    onClick={() => {
                      if (!isCenter) return;
                      setInterviewPlayback('playing');
                    }}
                    className={`w-10 h-10 rounded-none border flex items-center justify-center text-black transition-colors focus-visible:outline-2 focus-visible:outline-black ${
                      interviewPlayback === 'playing' && isCenter
                        ? 'border-2 border-black bg-neutral-200'
                        : 'border-black bg-white hover:bg-neutral-100'
                    }`}
                  >
                    <Play className="w-4 h-4 text-black" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Box "Avvia intervista" sotto il carosello */}
        <button
          type="button"
          onClick={triggerInterviewToast}
          className="mt-14 shrink-0 w-[260px] min-h-[56px] rounded-none border border-black bg-white px-4 py-3.5 flex items-center justify-between text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black cursor-pointer"
        >
          <Mic className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span className="text-sm font-medium text-black">Avvia intervista</span>
          <Plus className="w-5 h-5 text-black shrink-0" strokeWidth={1.5} aria-hidden="true" />
        </button>

        {interviewToastMounted && (
          <div
            role="status"
            aria-live="polite"
            style={{
              transform: interviewToastVisible
                ? 'translate3d(0, 0, 0)'
                : 'translate3d(0, 100%, 0)',
              transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="absolute inset-x-0 bottom-0 z-50 w-full rounded-t-[20px] border-t border-x border-black bg-white px-5 py-6 text-center pointer-events-none"
          >
            <p className="text-sm font-normal text-black">
              Qui potrai registrare una nuova intervista.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (screen === 'interattivita_avvio_intervista') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          {isRecording ? 'Registrazione in corso' : 'Registrazione'}
        </h2>

        <div className="w-full border border-black bg-white p-6 flex flex-col items-center space-y-4">
          <WireframeImagePlaceholder aspect="square" className="w-24 h-24" />
          <div className="w-full h-12 border border-black flex items-center justify-center gap-1 px-4" aria-hidden="true">
            {[16, 28, 12, 34, 20, 30, 14, 26, 18, 32, 12, 24].map((h, i) => (
              <div key={i} className="w-1.5 bg-black" style={{ height: `${h}px` }} />
            ))}
          </div>
          <span className="text-sm font-semibold tabular-nums text-black">00:00</span>
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton
            onClick={() => {
              setIsRecording(false);
              nav.push('interattivita_stop_intervista');
            }}
            className="w-3/4"
          >
            <Square className="w-4 h-4" strokeWidth={1.5} />
            Stoppare audio
          </WireframeButton>
        </div>
      </div>
    );
  }

  if (screen === 'interattivita_stop_intervista') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Fine intervista
        </h2>

        <div className="w-full border border-black bg-white px-4 py-4 flex items-center justify-between">
          <span className="text-sm font-normal text-black">Traccia audio</span>
          <span className="text-xs tabular-nums text-black">00:00</span>
        </div>

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={() => setShowSavedPopup(true)} className="w-3/4">
            Confermare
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

  if (screen === 'interattivita_riascolta') {
    return (
      <div className="w-full space-y-3">
        {[1, 2].map((item) => {
          const active = playingRow === item;
          return (
            <div
              key={item}
              className="w-full min-h-[56px] border border-black bg-white px-4 py-3 flex items-center justify-between gap-3"
            >
              <span className="text-sm font-normal text-black">Intervista {item}</span>
              <button
                type="button"
                onClick={() => setPlayingRow(active ? null : item)}
                className="min-w-[44px] min-h-[44px] border border-black flex items-center justify-center hover:bg-neutral-100"
                aria-label={active ? 'Ferma audio' : 'Riproduci audio'}
              >
                {active ? (
                  <Square className="w-4 h-4 text-black" strokeWidth={1.5} />
                ) : (
                  <Play className="w-4 h-4 text-black" strokeWidth={1.5} />
                )}
              </button>
            </div>
          );
        })}

        <WireframeRow
          title="Scrivere aggiornamenti"
          trailing="plus"
          onClick={() => nav.push('interattivita_aggiornamenti')}
        />
      </div>
    );
  }

  if (screen === 'interattivita_aggiornamenti') {
    return (
      <div className="w-full flex flex-col">
        <h2 className="w-full text-left text-base font-semibold text-black mb-3">
          Aggiornamenti
        </h2>

        <WireframeInput
          multiline
          value={updateText}
          onChange={setUpdateText}
          placeholder="Scrivi aggiornamenti"
        />

        <div className="w-full flex justify-center mt-8">
          <WireframeButton onClick={() => setShowSavedPopup(true)} className="w-3/4">
            Confermare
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

  // interattivita_conferma
  return (
    <WireframeConfirmationPopup
      open
      message="Salvataggio riuscito"
      onComplete={nav.resetToRoot}
    />
  );
}
