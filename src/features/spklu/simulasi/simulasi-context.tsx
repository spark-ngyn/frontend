'use client';

// Scenario state for the location simulator: the station being simulated, an undo stack,
// the live (mid-drag) position, a pinned comparison point and the in-page saved list.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { toast } from 'sonner';
import type { MapHandle } from '../components/map-canvas';
import { getCandidate } from '../data/candidates';
import { formatNumber, formatRupiahBillion } from '../lib/format';
import { useSpark } from '../store';
import type { MapPoint } from '../types';
import {
  defaultScenario,
  placeBounds,
  type PlaceBounds,
  STATION_TYPES,
  clampToBounds,
  placeOf,
  sameScenario,
  scenarioFromCandidate,
  simulate,
  type PaybackCase,
  type Scenario,
  type SimResult,
  type StationType
} from './model';

const HISTORY_LIMIT = 20;
/** Repeated keyboard nudges within this window collapse into one undo step. */
const COALESCE_MS = 900;

/** How a change was made: keyboard moves are instant, drops land in place with a bounce. */
export type ChangeSource = 'pointer' | 'keyboard' | 'drop';

interface HistoryEntry {
  scenario: Scenario;
  key?: string;
  at: number;
}

export interface ChangeNote {
  id: number;
  from: number;
  to: number;
  label: string;
}

export interface SavedScenario {
  id: number;
  name: string;
  scenario: Scenario;
  score: number;
  paybackYears: number;
  place: string;
}

export interface PinnedPoint {
  scenario: Scenario;
  score: number;
  result: SimResult;
}

interface CommitOptions {
  /** Undo point to use instead of the current scenario (slider gestures). */
  from?: Scenario;
  /** Merge with the previous step if it has the same key and is recent. */
  coalesce?: string;
  source?: ChangeSource;
  /** No score note (the caller shows its own toast). */
  quiet?: boolean;
}

interface SimulasiState {
  scenario: Scenario;
  baseline: Scenario;
  baselineScore: number;
  /** Scenario with the live drag position applied. */
  effective: Scenario;
  result: SimResult;
  dragging: boolean;
  setDragging: (v: boolean) => void;
  setLivePosition: (p: MapPoint | null) => void;
  commit: (next: Scenario, label: string, options?: CommitOptions) => void;
  /** Change without an undo step (slider frames); commit afterwards. */
  preview: (next: Scenario) => void;
  undo: () => void;
  canUndo: boolean;
  reset: () => void;
  note: ChangeNote | null;
  dismissNote: () => void;
  lastSource: React.RefObject<ChangeSource>;
  placeStation: (type: StationType, point: MapPoint, source?: ChangeSource) => void;
  removeStation: () => void;
  setMachines: (kind: 'dc' | 'ac', value: number, source?: ChangeSource) => void;
  armedType: StationType | null;
  setArmedType: (t: StationType | null) => void;
  dropTarget: StationType | null;
  setDropTarget: (t: StationType | null) => void;
  /** Where a station may stand in the current UP3 area. */
  bounds: PlaceBounds;
  mapRef: React.RefObject<MapHandle | null>;
  mapBoxRef: React.RefObject<HTMLDivElement | null>;
  mapCenterWorld: () => MapPoint | null;
  paybackCase: PaybackCase;
  setPaybackCase: (c: PaybackCase) => void;
  pinned: PinnedPoint | null;
  togglePin: () => void;
  saved: SavedScenario[];
  isSaved: boolean;
  save: () => void;
  loadSaved: (id: number) => void;
  removeSaved: (id: number) => void;
}

const SimulasiContext = createContext<SimulasiState | null>(null);

function scoreSign(from: number, to: number) {
  if (to > from) return 'naik';
  if (to < from) return 'turun';
  return 'tetap';
}

export function headline(note: ChangeNote) {
  const sign = scoreSign(note.from, note.to);
  return sign === 'tetap' ? `Skor tetap ${note.to}` : `Skor ${sign} ${note.from} → ${note.to}`;
}

interface ProviderProps {
  candidateId?: string;
  children: React.ReactNode;
}

/** One simulation per UP3 area: switching area in the header starts over there. */
export function SimulasiProvider({ candidateId, children }: ProviderProps) {
  const { area, openArea } = useSpark();
  const candidate = candidateId ? getCandidate(candidateId) : undefined;
  // A candidate from another area (e.g. "Simulasikan" from search): switch to its area first
  useEffect(() => {
    if (candidate && candidate.region !== area.id) openArea(candidate.region);
  }, [candidate, area.id, openArea]);
  const fromCandidate = candidate?.region === area.id ? candidateId : undefined;
  return (
    <AreaSimulasiProvider key={area.id} region={area.id} candidateId={fromCandidate}>
      {children}
    </AreaSimulasiProvider>
  );
}

function AreaSimulasiProvider({
  region,
  candidateId,
  children
}: ProviderProps & { region: string }) {
  const { weights } = useSpark();
  const bounds = useMemo(() => placeBounds(region), [region]);
  const [baseline] = useState<Scenario>(
    () => (candidateId && scenarioFromCandidate(candidateId)) || defaultScenario(region)
  );
  const [scenario, setScenario] = useState<Scenario>(baseline);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [livePosition, setLivePosition] = useState<MapPoint | null>(null);
  const [dragging, setDragging] = useState(false);
  const [note, setNote] = useState<ChangeNote | null>(null);
  const [armedType, setArmedType] = useState<StationType | null>(null);
  const [dropTarget, setDropTarget] = useState<StationType | null>(null);
  const [paybackCase, setPaybackCase] = useState<PaybackCase>('moderat');
  const [pinned, setPinned] = useState<PinnedPoint | null>(null);
  const [saved, setSaved] = useState<SavedScenario[]>([]);
  const savedSeq = useRef(0);
  const noteSeq = useRef(0);
  const lastSource = useRef<ChangeSource>('pointer');
  const mapRef = useRef<MapHandle | null>(null);
  const mapBoxRef = useRef<HTMLDivElement | null>(null);

  // Refs mirror state so callbacks stay stable for the drag handlers
  const scenarioRef = useRef(scenario);
  const historyRef = useRef(history);
  const weightsRef = useRef(weights);
  useLayoutEffect(() => {
    scenarioRef.current = scenario;
    historyRef.current = history;
    weightsRef.current = weights;
  });

  const effective = useMemo(
    () => (livePosition ? { ...scenario, position: livePosition } : scenario),
    [scenario, livePosition]
  );
  const result = useMemo(() => simulate(effective, weights), [effective, weights]);
  const baselineScore = useMemo(() => simulate(baseline, weights).score, [baseline, weights]);

  const commit = useCallback((next: Scenario, label: string, options: CommitOptions = {}) => {
    const prev = options.from ?? scenarioRef.current;
    lastSource.current = options.source ?? 'pointer';
    if (sameScenario(prev, next)) {
      setScenario(next);
      return;
    }
    const now = Date.now();
    const top = historyRef.current.at(-1);
    const merge = options.coalesce && top?.key === options.coalesce && now - top.at < COALESCE_MS;
    const undoPoint = merge ? top.scenario : prev;
    const rest = merge ? historyRef.current.slice(0, -1) : historyRef.current;
    const nextHistory = [...rest, { scenario: undoPoint, key: options.coalesce, at: now }].slice(
      -HISTORY_LIMIT
    );
    historyRef.current = nextHistory;
    setHistory(nextHistory);
    setScenario(next);
    scenarioRef.current = next;
    if (options.quiet || !next.placed || !undoPoint.placed) {
      setNote(null);
      return;
    }
    const w = weightsRef.current;
    noteSeq.current += 1;
    setNote({
      id: noteSeq.current,
      from: simulate(undoPoint, w).score,
      to: simulate(next, w).score,
      label
    });
  }, []);

  const preview = useCallback((next: Scenario) => setScenario(next), []);

  const undo = useCallback(() => {
    const top = historyRef.current.at(-1);
    if (!top) return;
    lastSource.current = 'pointer';
    historyRef.current = historyRef.current.slice(0, -1);
    setHistory(historyRef.current);
    scenarioRef.current = top.scenario;
    setScenario(top.scenario);
    setNote(null);
  }, []);

  const flyToScenario = useCallback((s: Scenario) => {
    mapRef.current?.flyTo(s.position);
  }, []);

  const reset = useCallback(() => {
    const before = scenarioRef.current;
    const beforeHistory = historyRef.current;
    if (sameScenario(before, baseline) && beforeHistory.length === 0) {
      toast('Sudah di skenario awal');
      return;
    }
    lastSource.current = 'pointer';
    setScenario(baseline);
    setHistory([]);
    setNote(null);
    flyToScenario(baseline);
    toast('Simulasi dimulai ulang', {
      description: 'Kembali ke skenario awal.',
      action: {
        label: 'Urungkan',
        onClick: () => {
          setScenario(before);
          setHistory(beforeHistory);
          flyToScenario(before);
        }
      }
    });
  }, [baseline, flyToScenario]);

  const placeStation = useCallback(
    (type: StationType, point: MapPoint, source: ChangeSource = 'pointer') => {
      const meta = STATION_TYPES[type];
      const position = clampToBounds(point, bounds);
      commit(
        { ...scenarioRef.current, placed: true, type, dc: meta.dc, ac: meta.ac, position },
        `setelah ${meta.label} ditempatkan di ${placeOf(position).label}`,
        { source }
      );
      setArmedType(null);
    },
    [commit, bounds]
  );

  const removeStation = useCallback(() => {
    const s = scenarioRef.current;
    if (!s.placed) return;
    commit({ ...s, placed: false }, 'SPKLU dihapus dari peta', { quiet: true });
    toast('SPKLU dihapus dari peta', {
      description: 'Seret kartu jenis SPKLU ke peta untuk menaruh yang baru.',
      action: { label: 'Urungkan', onClick: undo }
    });
  }, [commit, undo]);

  const setMachines = useCallback(
    (kind: 'dc' | 'ac', value: number, source: ChangeSource = 'pointer') => {
      const s = scenarioRef.current;
      const prev = s[kind];
      if (value === prev) return;
      const name = kind === 'dc' ? 'DC' : 'AC';
      commit(
        { ...s, [kind]: value },
        `setelah mesin ${name} ${value > prev ? 'ditambah' : 'dikurangi'} jadi ${value}`,
        { source }
      );
    },
    [commit]
  );

  const mapCenterWorld = useCallback(() => {
    const box = mapBoxRef.current?.getBoundingClientRect();
    if (!box) return null;
    return (
      mapRef.current?.clientToWorld(box.left + box.width / 2, box.top + box.height / 2) ?? null
    );
  }, []);

  const togglePin = useCallback(() => {
    if (pinned) {
      setPinned(null);
      return;
    }
    setPinned({ scenario, score: result.score, result });
    toast.success('Titik ini disematkan', {
      description: 'Geser SPKLU ke titik lain untuk membandingkan skornya.'
    });
  }, [pinned, scenario, result]);

  const isSaved = saved.some((s) => sameScenario(s.scenario, scenario));

  const save = useCallback(() => {
    if (!scenario.placed) {
      toast('Belum ada SPKLU di peta', {
        description: 'Taruh SPKLU di peta dulu, lalu simpan skenarionya.'
      });
      return;
    }
    if (saved.some((s) => sameScenario(s.scenario, scenario))) {
      toast('Skenario ini sudah tersimpan');
      return;
    }
    savedSeq.current += 1;
    const name = `Skenario ${savedSeq.current}`;
    setSaved((list) => [
      {
        id: savedSeq.current,
        name,
        scenario,
        score: result.score,
        paybackYears: result.payback.moderat.years,
        place: result.place.label
      },
      ...list
    ]);
    toast.success(`${name} tersimpan`, {
      description: `Skor ${result.score} · ${result.place.label} · investasi ${formatRupiahBillion(result.investBillion)}`
    });
  }, [saved, scenario, result]);

  const loadSaved = useCallback(
    (id: number) => {
      const item = saved.find((s) => s.id === id);
      if (!item) return;
      commit(item.scenario, `setelah memuat ${item.name}`);
      flyToScenario(item.scenario);
    },
    [saved, commit, flyToScenario]
  );

  const removeSaved = useCallback((id: number) => {
    setSaved((list) => list.filter((s) => s.id !== id));
  }, []);

  const dismissNote = useCallback(() => setNote(null), []);

  const value: SimulasiState = {
    scenario,
    baseline,
    baselineScore,
    effective,
    result,
    dragging,
    setDragging,
    setLivePosition,
    commit,
    preview,
    undo,
    canUndo: history.length > 0,
    reset,
    note,
    dismissNote,
    lastSource,
    placeStation,
    removeStation,
    setMachines,
    armedType,
    setArmedType,
    dropTarget,
    setDropTarget,
    bounds,
    mapRef,
    mapBoxRef,
    mapCenterWorld,
    paybackCase,
    setPaybackCase,
    pinned,
    togglePin,
    saved,
    isSaved,
    save,
    loadSaved,
    removeSaved
  };

  return <SimulasiContext.Provider value={value}>{children}</SimulasiContext.Provider>;
}

export function useSimulasi() {
  const ctx = useContext(SimulasiContext);
  if (!ctx) throw new Error('useSimulasi must be used inside <SimulasiProvider>');
  return ctx;
}

/** "Rp 1.000/kWh" */
export function formatMargin(rp: number) {
  return `Rp ${formatNumber(rp)}/kWh`;
}
