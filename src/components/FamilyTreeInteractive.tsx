import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, X, Paperclip, FileText, Volume2 } from 'lucide-react';
import { WireframeImagePlaceholder } from './WireframePrimitives';

export interface PersonAttachment {
  name: string;
  kind: 'file' | 'audio';
}

export interface FamilyPerson {
  id: string;
  name: string;
  fullName: string;
  relation: string;
  birthDate: string;
  info: string;
  attachments: PersonAttachment[];
  x: number;
  y: number;
  spouseId?: string;
  nextZoomInLayer?: TreeLayer;
}

type TreeLayer =
  | { kind: 'gen0' } // Io, relazione stretta e fratelli/sorelle
  | { kind: 'gen-1' } // Genitori e zii
  | { kind: 'gen-2' } // Nonni
  | { kind: 'gen-3' } // Bisnonni
  | { kind: 'children'; parentId: string }; // Figli di una persona/coppia

const LAYER_PEOPLE: Record<string, FamilyPerson[]> = {
  // Livello iniziale: Io (+ moglie) e fratelli/sorelle sparsi nello spazio
  gen0: [
    {
      id: 'fratello',
      name: 'Marco',
      fullName: 'Marco Rossi',
      relation: 'Fratello',
      birthDate: '14/03/1991',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'foto_infanzia.jpg', kind: 'file' },
        { name: 'racconto_marco.mp3', kind: 'audio' },
      ],
      x: -105,
      y: -165,
      nextZoomInLayer: { kind: 'children', parentId: 'fratello' },
    },
    {
      id: 'sorella',
      name: 'Elena',
      fullName: 'Elena Rossi',
      relation: 'Sorella',
      birthDate: '22/07/1993',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'foto_estate.jpg', kind: 'file' },
        { name: 'nota_elena.mp3', kind: 'audio' },
      ],
      x: 95,
      y: -145,
      nextZoomInLayer: { kind: 'children', parentId: 'sorella' },
    },
    {
      id: 'io',
      name: 'Io',
      fullName: 'Matteo Rossi (Io)',
      relation: 'Profilo principale',
      birthDate: '08/11/1996',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'ritratto.jpg', kind: 'file' },
        { name: 'diario_vocale.mp3', kind: 'audio' },
      ],
      x: -45,
      y: 0,
      spouseId: 'partner',
      nextZoomInLayer: { kind: 'children', parentId: 'io' },
    },
    {
      id: 'partner',
      name: 'Chiara',
      fullName: 'Chiara Bianchi',
      relation: 'Moglie',
      birthDate: '19/05/1997',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_matrimonio.jpg', kind: 'file' }],
      x: 45,
      y: 0,
      spouseId: 'io',
      nextZoomInLayer: { kind: 'children', parentId: 'io' },
    },
    {
      id: 'fratello_2',
      name: 'Luca',
      fullName: 'Luca Rossi',
      relation: 'Fratello',
      birthDate: '03/09/1999',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'nota_vocale.mp3', kind: 'audio' }],
      x: -100,
      y: 155,
      nextZoomInLayer: { kind: 'children', parentId: 'fratello_2' },
    },
    {
      id: 'sorella_2',
      name: 'Sofia',
      fullName: 'Sofia Rossi',
      relation: 'Sorella',
      birthDate: '27/01/2002',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'ricordo_scuola.jpg', kind: 'file' },
        { name: 'messaggio_sofia.mp3', kind: 'audio' },
      ],
      x: 95,
      y: 165,
      nextZoomInLayer: { kind: 'children', parentId: 'sorella_2' },
    },
  ],

  // Livello superiore 1: solo Genitori e Zii (sole linee marito-moglie)
  'gen-1': [
    {
      id: 'zio_pat',
      name: 'Carlo',
      fullName: 'Carlo Rossi',
      relation: 'Zio paterno',
      birthDate: '12/04/1963',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'intervista_zio.mp3', kind: 'audio' }],
      x: -110,
      y: -165,
      spouseId: 'zia_pat',
      nextZoomInLayer: { kind: 'children', parentId: 'zio_pat' },
    },
    {
      id: 'zia_pat',
      name: 'Marta',
      fullName: 'Marta Conti',
      relation: 'Zia acquisita',
      birthDate: '30/08/1965',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_marta.jpg', kind: 'file' }],
      x: -20,
      y: -165,
      spouseId: 'zio_pat',
      nextZoomInLayer: { kind: 'children', parentId: 'zio_pat' },
    },
    {
      id: 'padre',
      name: 'Paolo',
      fullName: 'Paolo Rossi',
      relation: 'Padre',
      birthDate: '05/02/1966',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'foto_matrimonio.jpg', kind: 'file' },
        { name: 'ricordo_papa.mp3', kind: 'audio' },
      ],
      x: -45,
      y: -10,
      spouseId: 'madre',
      nextZoomInLayer: { kind: 'gen0' },
    },
    {
      id: 'madre',
      name: 'Anna',
      fullName: 'Anna Verdi',
      relation: 'Madre',
      birthDate: '18/10/1968',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'ricettario_famiglia.pdf', kind: 'file' },
        { name: 'voce_mamma.mp3', kind: 'audio' },
      ],
      x: 45,
      y: -10,
      spouseId: 'padre',
      nextZoomInLayer: { kind: 'gen0' },
    },
    {
      id: 'zio_roberto',
      name: 'Roberto',
      fullName: 'Roberto Rossi',
      relation: 'Zio paterno',
      birthDate: '24/06/1970',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_roberto.jpg', kind: 'file' }],
      x: -105,
      y: 145,
      nextZoomInLayer: { kind: 'children', parentId: 'zio_roberto' },
    },
    {
      id: 'zia_mat',
      name: 'Lucia',
      fullName: 'Lucia Verdi',
      relation: 'Zia materna',
      birthDate: '11/12/1971',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'foto_mare.jpg', kind: 'file' },
        { name: 'audio_lucia.mp3', kind: 'audio' },
      ],
      x: 20,
      y: 155,
      spouseId: 'zio_mat',
      nextZoomInLayer: { kind: 'children', parentId: 'zia_mat' },
    },
    {
      id: 'zio_mat',
      name: 'Franco',
      fullName: 'Franco Moretti',
      relation: 'Zio acquisito',
      birthDate: '09/03/1969',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_franco.jpg', kind: 'file' }],
      x: 110,
      y: 155,
      spouseId: 'zia_mat',
      nextZoomInLayer: { kind: 'children', parentId: 'zia_mat' },
    },
  ],

  // Livello superiore 2: solo Nonni (sole linee marito-moglie)
  'gen-2': [
    {
      id: 'nonno_pat',
      name: 'Giuseppe',
      fullName: 'Giuseppe Rossi',
      relation: 'Nonno paterno',
      birthDate: '15/01/1936',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'foto_1958.jpg', kind: 'file' },
        { name: 'racconto_nonno.mp3', kind: 'audio' },
      ],
      x: -105,
      y: -120,
      spouseId: 'nonna_pat',
      nextZoomInLayer: { kind: 'gen-1' },
    },
    {
      id: 'nonna_pat',
      name: 'Maria',
      fullName: 'Maria Ferri',
      relation: 'Nonna paterna',
      birthDate: '28/09/1939',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'lettera_antica.pdf', kind: 'file' }],
      x: -15,
      y: -120,
      spouseId: 'nonno_pat',
      nextZoomInLayer: { kind: 'gen-1' },
    },
    {
      id: 'nonno_mat',
      name: 'Luigi',
      fullName: 'Luigi Verdi',
      relation: 'Nonno materno',
      birthDate: '04/05/1938',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_lavoro.jpg', kind: 'file' }],
      x: 15,
      y: 115,
      spouseId: 'nonna_mat',
      nextZoomInLayer: { kind: 'gen-1' },
    },
    {
      id: 'nonna_mat',
      name: 'Rosa',
      fullName: 'Rosa Galli',
      relation: 'Nonna materna',
      birthDate: '17/11/1941',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'quaderno_ricette.pdf', kind: 'file' },
        { name: 'canto_nonna.mp3', kind: 'audio' },
      ],
      x: 105,
      y: 115,
      spouseId: 'nonno_mat',
      nextZoomInLayer: { kind: 'gen-1' },
    },
  ],

  // Livello superiore 3: solo Bisnonni (sole linee marito-moglie)
  'gen-3': [
    {
      id: 'bisnonno_1',
      name: 'Antonio',
      fullName: 'Antonio Rossi',
      relation: 'Bisnonno paterno',
      birthDate: '10/06/1908',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'documento_1930.pdf', kind: 'file' }],
      x: -105,
      y: -120,
      spouseId: 'bisnonna_1',
      nextZoomInLayer: { kind: 'gen-2' },
    },
    {
      id: 'bisnonna_1',
      name: 'Teresa',
      fullName: 'Teresa Lombardi',
      relation: 'Bisnonna paterna',
      birthDate: '21/03/1911',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'ritratto_epoca.jpg', kind: 'file' }],
      x: -15,
      y: -120,
      spouseId: 'bisnonno_1',
      nextZoomInLayer: { kind: 'gen-2' },
    },
    {
      id: 'bisnonno_2',
      name: 'Pietro',
      fullName: 'Pietro Verdi',
      relation: 'Bisnonno materno',
      birthDate: '07/12/1910',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_paese.jpg', kind: 'file' }],
      x: 15,
      y: 115,
      spouseId: 'bisnonna_2',
      nextZoomInLayer: { kind: 'gen-2' },
    },
    {
      id: 'bisnonna_2',
      name: 'Giulia',
      fullName: 'Giulia Rinaldi',
      relation: 'Bisnonna materna',
      birthDate: '16/08/1914',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'lettera_1940.pdf', kind: 'file' }],
      x: 105,
      y: 115,
      spouseId: 'bisnonno_2',
      nextZoomInLayer: { kind: 'gen-2' },
    },
  ],

  // Figli (zoom in su una persona o coppia)
  'children:zio_pat': [
    {
      id: 'cugino_1',
      name: 'Gabriele',
      fullName: 'Gabriele Rossi',
      relation: 'Cugino (figlio di Carlo)',
      birthDate: '25/04/1991',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_gabriele.jpg', kind: 'file' }],
      x: -85,
      y: -70,
      spouseId: 'cugina_coniuge',
      nextZoomInLayer: { kind: 'children', parentId: 'cugino_1' },
    },
    {
      id: 'cugina_coniuge',
      name: 'Valeria',
      fullName: 'Valeria Neri',
      relation: 'Moglie di Gabriele',
      birthDate: '13/09/1992',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_valeria.jpg', kind: 'file' }],
      x: 10,
      y: -70,
      spouseId: 'cugino_1',
      nextZoomInLayer: { kind: 'children', parentId: 'cugino_1' },
    },
    {
      id: 'cugina_1',
      name: 'Sara',
      fullName: 'Sara Rossi',
      relation: 'Cugina (figlia di Carlo)',
      birthDate: '02/06/1995',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'foto_sara.jpg', kind: 'file' },
        { name: 'audio_sara.mp3', kind: 'audio' },
      ],
      x: 75,
      y: 95,
    },
  ],
  'children:cugino_1': [
    {
      id: 'figlio_cugino',
      name: 'Leo',
      fullName: 'Leo Rossi',
      relation: 'Figlio di Gabriele',
      birthDate: '19/10/2021',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_nascita.jpg', kind: 'file' }],
      x: 0,
      y: 0,
    },
  ],
  'children:zio_roberto': [
    {
      id: 'cugino_rob',
      name: 'Andrea',
      fullName: 'Andrea Rossi',
      relation: 'Cugino (figlio di Roberto)',
      birthDate: '08/02/1998',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_andrea.jpg', kind: 'file' }],
      x: 0,
      y: 0,
    },
  ],
  'children:zia_mat': [
    {
      id: 'cugino_2',
      name: 'Lorenzo',
      fullName: 'Lorenzo Moretti',
      relation: 'Cugino (figlio di Lucia)',
      birthDate: '14/07/2000',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_lorenzo.jpg', kind: 'file' }],
      x: -65,
      y: -60,
      nextZoomInLayer: { kind: 'children', parentId: 'cugino_2' },
    },
    {
      id: 'cugina_2',
      name: 'Beatrice',
      fullName: 'Beatrice Moretti',
      relation: 'Cugina (figlia di Lucia)',
      birthDate: '29/11/2003',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_beatrice.jpg', kind: 'file' }],
      x: 75,
      y: 75,
    },
  ],
  'children:cugino_2': [
    {
      id: 'figlio_cugino_2',
      name: 'Emma',
      fullName: 'Emma Moretti',
      relation: 'Figlia di Lorenzo',
      birthDate: '06/05/2024',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_emma.jpg', kind: 'file' }],
      x: 0,
      y: 0,
    },
  ],
  'children:io': [
    {
      id: 'figlio_io_1',
      name: 'Tommaso',
      fullName: 'Tommaso Rossi',
      relation: 'Figlio',
      birthDate: '11/03/2023',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [
        { name: 'foto_tommaso.jpg', kind: 'file' },
        { name: 'prima_parola.mp3', kind: 'audio' },
      ],
      x: -75,
      y: -55,
    },
    {
      id: 'figlio_io_2',
      name: 'Alice',
      fullName: 'Alice Rossi',
      relation: 'Figlia',
      birthDate: '20/08/2025',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_alice.jpg', kind: 'file' }],
      x: 75,
      y: 65,
    },
  ],
  'children:fratello': [
    {
      id: 'nipote_f',
      name: 'Davide',
      fullName: 'Davide Rossi',
      relation: 'Nipote (figlio di Marco)',
      birthDate: '17/09/2022',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_davide.jpg', kind: 'file' }],
      x: 0,
      y: 0,
    },
  ],
  'children:sorella': [
    {
      id: 'nipote_s',
      name: 'Ginevra',
      fullName: 'Ginevra Rossi',
      relation: 'Nipote (figlia di Elena)',
      birthDate: '04/04/2024',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_ginevra.jpg', kind: 'file' }],
      x: 0,
      y: 0,
    },
  ],
  'children:fratello_2': [
    {
      id: 'nipote_m',
      name: 'Edoardo',
      fullName: 'Edoardo Rossi',
      relation: 'Nipote (figlio di Luca)',
      birthDate: '23/01/2025',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_edoardo.jpg', kind: 'file' }],
      x: 0,
      y: 0,
    },
  ],
  'children:sorella_2': [
    {
      id: 'nipote_so',
      name: 'Noemi',
      fullName: 'Noemi Rossi',
      relation: 'Nipote (figlia di Sofia)',
      birthDate: '15/03/2026',
      info: 'Informazioni aggiuntive segnaposto.',
      attachments: [{ name: 'foto_noemi.jpg', kind: 'file' }],
      x: 0,
      y: 0,
    },
  ],
};

function getLayerKey(layer: TreeLayer): string {
  return layer.kind === 'children' ? `children:${layer.parentId}` : layer.kind;
}

function getZoomOutLayer(layer: TreeLayer): TreeLayer | null {
  if (layer.kind === 'gen0') return { kind: 'gen-1' };
  if (layer.kind === 'gen-1') return { kind: 'gen-2' };
  if (layer.kind === 'gen-2') return { kind: 'gen-3' };
  if (layer.kind === 'gen-3') return null;
  if (
    layer.parentId === 'zio_pat' ||
    layer.parentId === 'zia_mat' ||
    layer.parentId === 'zio_roberto'
  ) {
    return { kind: 'gen-1' };
  }
  if (layer.parentId === 'cugino_1') return { kind: 'children', parentId: 'zio_pat' };
  if (layer.parentId === 'cugino_2') return { kind: 'children', parentId: 'zia_mat' };
  return { kind: 'gen0' };
}

function buildSpouseConnectors(people: FamilyPerson[]) {
  const byId = new Map(people.map((p) => [p.id, p]));
  const seen = new Set<string>();
  const paths: { key: string; x1: number; y1: number; x2: number; y2: number }[] = [];

  for (const p of people) {
    if (!p.spouseId) continue;
    const spouse = byId.get(p.spouseId);
    if (!spouse) continue;
    const pairKey = [p.id, spouse.id].sort().join('--');
    if (seen.has(pairKey)) continue;
    seen.add(pairKey);
    paths.push({
      key: pairKey,
      x1: p.x,
      y1: p.y - 8,
      x2: spouse.x,
      y2: spouse.y - 8,
    });
  }
  return paths;
}

interface ExitingLayerSnapshot {
  id: number;
  people: FamilyPerson[];
  connectors: { key: string; x1: number; y1: number; x2: number; y2: number }[];
  fromScale: number;
  fromPan: { x: number; y: number };
  fromOpacity: number;
  toScale: number;
  toPan: { x: number; y: number };
  animate: boolean;
}

interface Props {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const ZOOM_OUT_THRESHOLD = 0.76;
const ZOOM_IN_THRESHOLD = 1.3;
const LAYER_TRANSITION_MS = 420;

export function FamilyTreeInteractive({ isFullscreen, onToggleFullscreen }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [layer, setLayer] = useState<TreeLayer>({ kind: 'gen0' });
  const [localScale, setLocalScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isGesturing, setIsGesturing] = useState(false);
  const [transitionStage, setTransitionStage] = useState<'idle' | 'prep' | 'run'>('idle');
  const [exitingLayer, setExitingLayer] = useState<ExitingLayerSnapshot | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<FamilyPerson | null>(null);
  const [uploadedFilesMap, setUploadedFilesMap] = useState<Record<string, PersonAttachment[]>>({});

  const activePointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const lastPanPoint = useRef<{ x: number; y: number } | null>(null);
  const lastPinchDist = useRef<number | null>(null);
  const dragDistance = useRef(0);
  const hasCapturedDrag = useRef(false);
  const transitionCooldownUntil = useRef(0);
  const wheelSettleTimer = useRef<number | null>(null);
  const layerCleanupTimer = useRef<number | null>(null);
  const rafRef1 = useRef<number | null>(null);
  const rafRef2 = useRef<number | null>(null);
  const exitIdRef = useRef(0);

  const layerRef = useRef(layer);
  layerRef.current = layer;
  const localScaleRef = useRef(localScale);
  localScaleRef.current = localScale;
  const panRef = useRef(pan);
  panRef.current = pan;

  const currentKey = getLayerKey(layer);
  const currentPeople = LAYER_PEOPLE[currentKey] ?? [];
  const currentPeopleRef = useRef(currentPeople);
  currentPeopleRef.current = currentPeople;

  // ONLY husband-wife connecting lines between spouse pairs
  const spouseConnectors = useMemo(() => buildSpouseConnectors(currentPeople), [currentPeople]);
  const spouseConnectorsRef = useRef(spouseConnectors);
  spouseConnectorsRef.current = spouseConnectors;

  const canZoomOut = getZoomOutLayer(layer) !== null;
  const canZoomIn = useMemo(() => currentPeople.some((p) => Boolean(p.nextZoomInLayer)), [currentPeople]);

  const computePreThresholdOpacity = (scale: number, hasOut: boolean, hasIn: boolean) => {
    if (scale > 1.14 && hasIn) {
      return Math.max(0.74, 1 - ((scale - 1.14) / (ZOOM_IN_THRESHOLD - 1.14)) * 0.26);
    }
    if (scale < 0.88 && hasOut) {
      return Math.max(0.74, 1 - ((0.88 - scale) / (0.88 - ZOOM_OUT_THRESHOLD)) * 0.26);
    }
    return 1;
  };

  useEffect(() => {
    return () => {
      if (wheelSettleTimer.current) window.clearTimeout(wheelSettleTimer.current);
      if (layerCleanupTimer.current) window.clearTimeout(layerCleanupTimer.current);
      if (rafRef1.current) cancelAnimationFrame(rafRef1.current);
      if (rafRef2.current) cancelAnimationFrame(rafRef2.current);
    };
  }, []);

  const enterLayer = (
    nextLayer: TreeLayer,
    direction: 'in' | 'out',
    focalPerson?: FamilyPerson | null,
  ) => {
    if (rafRef1.current) cancelAnimationFrame(rafRef1.current);
    if (rafRef2.current) cancelAnimationFrame(rafRef2.current);
    if (layerCleanupTimer.current) window.clearTimeout(layerCleanupTimer.current);
    if (wheelSettleTimer.current) window.clearTimeout(wheelSettleTimer.current);

    transitionCooldownUntil.current = Date.now() + LAYER_TRANSITION_MS;

    const curScale = localScaleRef.current;
    const curPan = panRef.current;
    const prevPeople = currentPeopleRef.current;
    const prevConnectors = spouseConnectorsRef.current;
    const prevHasOut = getZoomOutLayer(layerRef.current) !== null;
    const prevHasIn = prevPeople.some((p) => Boolean(p.nextZoomInLayer));
    const curOpacity = computePreThresholdOpacity(curScale, prevHasOut, prevHasIn);

    let toScale = curScale;
    let toPan = curPan;

    if (direction === 'in') {
      toScale = Math.max(2.05, curScale * 1.9);
      const fx = focalPerson ? focalPerson.x : -curPan.x / curScale;
      const fy = focalPerson ? focalPerson.y : -curPan.y / curScale;
      toPan = {
        x: -fx * toScale,
        y: -fy * toScale,
      };
    } else {
      toScale = Math.min(0.42, curScale * 0.48);
      toPan = {
        x: curPan.x * 0.35,
        y: curPan.y * 0.35,
      };
    }

    exitIdRef.current += 1;
    const snapshotId = exitIdRef.current;

    setExitingLayer({
      id: snapshotId,
      people: prevPeople,
      connectors: prevConnectors,
      fromScale: curScale,
      fromPan: curPan,
      fromOpacity: curOpacity,
      toScale,
      toPan,
      animate: false,
    });

    const enterStartScale = direction === 'in' ? 0.56 : 1.66;
    setIsGesturing(false);
    setTransitionStage('prep');
    setLayer(nextLayer);
    layerRef.current = nextLayer;
    setLocalScale(enterStartScale);
    localScaleRef.current = enterStartScale;
    setPan({ x: 0, y: 0 });
    panRef.current = { x: 0, y: 0 };

    rafRef1.current = requestAnimationFrame(() => {
      rafRef2.current = requestAnimationFrame(() => {
        setTransitionStage('run');
        setLocalScale(1);
        localScaleRef.current = 1;
        setPan({ x: 0, y: 0 });
        panRef.current = { x: 0, y: 0 };
        setExitingLayer((prev) => (prev && prev.id === snapshotId ? { ...prev, animate: true } : prev));
      });
    });

    layerCleanupTimer.current = window.setTimeout(() => {
      setExitingLayer((prev) => (prev && prev.id === snapshotId ? null : prev));
      setTransitionStage('idle');
    }, LAYER_TRANSITION_MS + 20);
  };

  const handleZoomGesture = (nextScaleRaw: number, focalOffset?: { dx: number; dy: number }) => {
    const now = Date.now();
    if (now < transitionCooldownUntil.current) return;

    const prevScale = localScaleRef.current;
    const prevPan = panRef.current;
    const nextScale = Math.max(0.68, Math.min(1.42, nextScaleRaw));

    const fxScreen = focalOffset?.dx ?? 0;
    const fyScreen = focalOffset?.dy ?? 0;
    const ratio = prevScale > 0 ? nextScale / prevScale : 1;
    const nextPan = {
      x: fxScreen - (fxScreen - prevPan.x) * ratio,
      y: fyScreen - (fyScreen - prevPan.y) * ratio,
    };

    if (nextScale <= ZOOM_OUT_THRESHOLD) {
      const upper = getZoomOutLayer(layerRef.current);
      if (upper) {
        enterLayer(upper, 'out');
        return;
      }
      setLocalScale(ZOOM_OUT_THRESHOLD);
      localScaleRef.current = ZOOM_OUT_THRESHOLD;
      return;
    }

    if (nextScale >= ZOOM_IN_THRESHOLD) {
      const fx = (fxScreen - prevPan.x) / prevScale;
      const fy = (fyScreen - prevPan.y) / prevScale;

      let closest: FamilyPerson | null = null;
      let bestDist = Infinity;
      for (const p of currentPeopleRef.current) {
        if (!p.nextZoomInLayer) continue;
        const d = Math.hypot(p.x - fx, p.y - fy);
        if (d < bestDist) {
          bestDist = d;
          closest = p;
        }
      }

      if (closest?.nextZoomInLayer) {
        enterLayer(closest.nextZoomInLayer, 'in', closest);
        return;
      }
      setLocalScale(ZOOM_IN_THRESHOLD);
      localScaleRef.current = ZOOM_IN_THRESHOLD;
      return;
    }

    setLocalScale(nextScale);
    localScaleRef.current = nextScale;
    setPan(nextPan);
    panRef.current = nextPan;
  };

  const zoomGestureRef = useRef<
    (nextScaleRaw: number, focalOffset?: { dx: number; dy: number }) => void
  >(() => {});
  zoomGestureRef.current = handleZoomGesture;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheelNative = (e: WheelEvent) => {
      if (selectedPerson) return;
      e.preventDefault();
      if (Date.now() < transitionCooldownUntil.current) return;

      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);

      // Continuous exponential zoom proportional to deltaY (smooth on trackpads and mice)
      const clampedDelta = Math.max(-70, Math.min(70, e.deltaY));
      const factor = Math.exp(-clampedDelta * 0.0036);

      setIsGesturing(true);
      zoomGestureRef.current(localScaleRef.current * factor, { dx, dy });

      if (wheelSettleTimer.current) window.clearTimeout(wheelSettleTimer.current);
      wheelSettleTimer.current = window.setTimeout(() => {
        setIsGesturing(false);
        if (Date.now() >= transitionCooldownUntil.current) {
          setLocalScale(1);
          localScaleRef.current = 1;
        }
      }, 170);
    };

    el.addEventListener('wheel', onWheelNative, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheelNative);
      if (wheelSettleTimer.current) window.clearTimeout(wheelSettleTimer.current);
    };
  }, [selectedPerson]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedPerson) return;
    if ((e.target as HTMLElement).closest('button[data-tree-control="true"]')) return;

    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.current.size === 1) {
      lastPanPoint.current = { x: e.clientX, y: e.clientY };
      lastPinchDist.current = null;
      dragDistance.current = 0;
      hasCapturedDrag.current = false;
    } else if (activePointers.current.size === 2) {
      const pts = Array.from(activePointers.current.values());
      lastPinchDist.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      lastPanPoint.current = null;
      setIsGesturing(true);
      if (!hasCapturedDrag.current) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
          hasCapturedDrag.current = true;
        } catch {
          // Ignore if pointer capture is unavailable
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointers.current.has(e.pointerId)) return;
    activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.current.size === 1 && lastPanPoint.current) {
      const dx = e.clientX - lastPanPoint.current.x;
      const dy = e.clientY - lastPanPoint.current.y;
      dragDistance.current += Math.hypot(dx, dy);
      lastPanPoint.current = { x: e.clientX, y: e.clientY };

      if (dragDistance.current >= 6 && !hasCapturedDrag.current) {
        setIsGesturing(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
          hasCapturedDrag.current = true;
        } catch {
          // Ignore if pointer capture is unavailable
        }
      }

      if (dragDistance.current >= 6) {
        const nextPan = { x: panRef.current.x + dx, y: panRef.current.y + dy };
        panRef.current = nextPan;
        setPan(nextPan);
      }
    } else if (activePointers.current.size === 2) {
      const pts = Array.from(activePointers.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (lastPinchDist.current && lastPinchDist.current > 0) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
          const midX = (pts[0].x + pts[1].x) / 2 - (rect.left + rect.width / 2);
          const midY = (pts[0].y + pts[1].y) / 2 - (rect.top + rect.height / 2);
          const factor = dist / lastPinchDist.current;
          setIsGesturing(true);
          handleZoomGesture(localScaleRef.current * factor, { dx: midX, dy: midY });
        }
      }
      lastPinchDist.current = dist;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (hasCapturedDrag.current) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture is already released
      }
    }

    activePointers.current.delete(e.pointerId);
    if (activePointers.current.size < 2) {
      lastPinchDist.current = null;
    }
    if (activePointers.current.size === 1) {
      lastPanPoint.current = Array.from(activePointers.current.values())[0];
    } else {
      lastPanPoint.current = null;
      hasCapturedDrag.current = false;
      setIsGesturing(false);
      if (Date.now() >= transitionCooldownUntil.current) {
        setLocalScale(1);
        localScaleRef.current = 1;
      }
    }
  };

  const handleAddAttachment = (personId: string) => {
    setUploadedFilesMap((prev) => {
      const existing = prev[personId] ?? [];
      const nextIndex = existing.length + 1;
      const newAttachment: PersonAttachment =
        nextIndex % 2 === 0
          ? { name: `audio_allegato_${nextIndex}.mp3`, kind: 'audio' }
          : { name: `documento_allegato_${nextIndex}.pdf`, kind: 'file' };
      return {
        ...prev,
        [personId]: [...existing, newAttachment],
      };
    });
  };

  const activeOpacity =
    transitionStage === 'prep'
      ? 0
      : transitionStage === 'run'
        ? 1
        : computePreThresholdOpacity(localScale, canZoomOut, canZoomIn);

  const activeTransition =
    transitionStage === 'prep' || isGesturing
      ? 'none'
      : transitionStage === 'run'
        ? `transform ${LAYER_TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(LAYER_TRANSITION_MS * 0.85)}ms ease-out`
        : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out';

  const renderLayerContent = (
    people: FamilyPerson[],
    connectors: { key: string; x1: number; y1: number; x2: number; y2: number }[],
    interactive: boolean,
  ) => (
    <>
      {/* ONLY husband-wife connecting lines */}
      {connectors.length > 0 && (
        <svg
          className="overflow-visible absolute top-0 left-0 pointer-events-none"
          width="1"
          height="1"
          aria-hidden="true"
        >
          {connectors.map((line) => (
            <line
              key={line.key}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke="#000000"
              strokeWidth="1"
            />
          ))}
        </svg>
      )}

      {/* Person nodes in level (ONLY image + name below) */}
      {people.map((person) => (
        <div
          key={person.id}
          style={{
            left: `${person.x}px`,
            top: `${person.y}px`,
            transform: 'translate(-50%, -50%)',
          }}
          className={`absolute flex flex-col items-center ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
        >
          <button
            type="button"
            tabIndex={interactive ? 0 : -1}
            onClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              if (dragDistance.current >= 6) return;
              setSelectedPerson(person);
            }}
            aria-label={`Apri scheda di ${person.fullName}`}
            className="w-16 h-16 rounded-none cursor-pointer focus-visible:outline-2 focus-visible:outline-black"
          >
            <WireframeImagePlaceholder aspect="square" className="w-16 h-16" />
          </button>

          <span className="mt-1.5 text-xs font-normal text-black whitespace-nowrap bg-white">
            {person.name}
          </span>
        </div>
      ))}
    </>
  );

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative w-full h-full rounded-none border border-black bg-white overflow-hidden select-none touch-none"
    >
      {/* Outgoing level snapshot zooming/fading smoothly away */}
      {exitingLayer && (
        <div
          key={`exit-${exitingLayer.id}`}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none will-change-transform"
          style={{
            transform: `translate(50%, 50%) translate(${
              exitingLayer.animate ? exitingLayer.toPan.x : exitingLayer.fromPan.x
            }px, ${
              exitingLayer.animate ? exitingLayer.toPan.y : exitingLayer.fromPan.y
            }px) scale(${exitingLayer.animate ? exitingLayer.toScale : exitingLayer.fromScale})`,
            transformOrigin: '0 0',
            opacity: exitingLayer.animate ? 0 : exitingLayer.fromOpacity,
            transition: exitingLayer.animate
              ? `transform ${LAYER_TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(LAYER_TRANSITION_MS * 0.72)}ms ease-out`
              : 'none',
          }}
        >
          {renderLayerContent(exitingLayer.people, exitingLayer.connectors, false)}
        </div>
      )}

      {/* Active separated level canvas */}
      <div
        className="absolute inset-0 pointer-events-none will-change-transform"
        style={{
          transform: `translate(50%, 50%) translate(${pan.x}px, ${pan.y}px) scale(${localScale})`,
          transformOrigin: '0 0',
          opacity: activeOpacity,
          transition: activeTransition,
        }}
      >
        {renderLayerContent(currentPeople, spouseConnectors, true)}
      </div>

      {/* Fullscreen toggle icon in bottom-right corner */}
      {!selectedPerson && (
        <button
          type="button"
          data-tree-control="true"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Esci da schermo intero' : 'Schermo intero'}
          className="absolute bottom-2.5 right-2.5 z-20 w-10 h-10 rounded-none border border-black bg-white flex items-center justify-center text-black hover:bg-neutral-100 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-black"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" strokeWidth={1.5} />
          ) : (
            <Maximize2 className="w-4 h-4" strokeWidth={1.5} />
          )}
        </button>
      )}

      {/* Enlarged vertical photo on the left and readable details + attachments side-by-side on the right */}
      {selectedPerson && (
        <div
          data-tree-control="true"
          className="absolute inset-0 z-30 bg-white p-3 overflow-y-auto overflow-x-hidden flex flex-col"
        >
          <div className="flex justify-end mb-2">
            <button
              type="button"
              data-tree-control="true"
              onClick={() => setSelectedPerson(null)}
              aria-label="Chiudi scheda"
              className="min-w-[40px] min-h-[40px] rounded-none border border-black bg-white flex items-center justify-center text-black hover:bg-neutral-100"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="w-full min-w-0 flex items-start gap-3.5">
            {/* Slightly wider vertical portrait image rectangle on the left */}
            <WireframeImagePlaceholder
              aspect="none"
              className="w-[112px] h-[156px] shrink-0"
            />

            {/* Borderless readable details side-by-side on the right */}
            <div className="flex-1 min-w-0 space-y-2.5 text-xs text-black">
              <div className="break-words">
                <div className="text-[10px] text-neutral-600">Nome e cognome</div>
                <div className="text-sm font-semibold text-black leading-snug">
                  {selectedPerson.fullName}
                </div>
              </div>

              <div className="break-words">
                <div className="text-[10px] text-neutral-600">Grado di parentela</div>
                <div className="leading-snug">{selectedPerson.relation}</div>
              </div>

              <div>
                <div className="text-[10px] text-neutral-600">Data di nascita</div>
                <div className="tabular-nums">{selectedPerson.birthDate}</div>
              </div>

              <div className="break-words">
                <div className="text-[10px] text-neutral-600">Informazioni aggiuntive</div>
                <div className="leading-snug">{selectedPerson.info}</div>
              </div>

              <div className="space-y-1 min-w-0">
                <div className="text-[10px] text-neutral-600">File allegati (file o audio)</div>
                {[...selectedPerson.attachments, ...(uploadedFilesMap[selectedPerson.id] ?? [])].map(
                  (item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="flex items-center gap-1.5 text-[11px] text-black min-w-0"
                    >
                      {item.kind === 'audio' ? (
                        <Volume2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      )}
                      <span className="truncate">{item.name}</span>
                    </div>
                  ),
                )}
              </div>

              <button
                type="button"
                data-tree-control="true"
                onClick={() => handleAddAttachment(selectedPerson.id)}
                className="w-full min-h-[40px] rounded-none border border-black bg-white px-2.5 py-1.5 flex items-center justify-between gap-2 text-left hover:bg-neutral-100 active:bg-neutral-200"
              >
                <span className="text-xs font-medium text-black">Aggiungi allegato</span>
                <Paperclip className="w-4 h-4 shrink-0 text-black" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
