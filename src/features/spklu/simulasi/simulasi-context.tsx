'use client';

// Scenario state for the location simulator: the station being simulated, an undo stack,
// the live (mid-drag) position, a pinned comparison point and the user's saved scenarios.
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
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
import { spkluMutations, spkluQueries } from '../api/queries';
import type { ScenarioRow } from '../api/types';
import { getCandidate } from '../lib/dataset';
import { formatNumber } from '../lib/format';
import { lngLatToPx, pxToLngLat } from '../lib/geo';
import type { Bounds } from '../lib/region';
import { useSpark } from '../store';
import type { MapPoint, Region } from '../types';
import {
  defaultScenario,
  placeBounds,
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
  id: string;
  name: string;
  scenario: Scenario;
  score: number;
  /** null: never pays back. */
  paybackYears: number | null;
  place: string;
}

const fromRow = (row: ScenarioRow): SavedScenario => ({
  id: row.id,
  name: row.name,
  scenario: {
    placed: true,
    type: row.station_type,
    position: lngLatToPx(row.lng, row.lat),
    dc: row.dc,
    ac: row.ac,
    marginRp: row.margin_rp,
    investOverride: row.invest_billion
  },
  score: row.score,
  paybackYears: row.payback_years,
  place: row.place
});

/** "Skenario 4" after "Skenario 3", also when earlier ones were deleted. */
function nextName(saved: SavedScenario[]) {
  const numbers = saved.map((s) => Number(/^Skenario (\d+)$/.exec(s.name)?.[1] ?? 0));
  return `Skenario ${Math.max(0, ...numbers) + 1}`;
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
  bounds: Bounds;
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
  loadSaved: (id: string) => void;
  removeSaved: (id: string) => void;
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
  const { area, data, openArea } = useSpark();
  const candidate = candidateId ? getCandidate(data, candidateId) : undefined;
  // A candidate from another area (e.g. "Simulasikan" from search): switch to its area first
  useEffect(() => {
    if (candidate && candidate.region !== area.id) openArea(candidate.region);
  }, [candidate, area.id, openArea]);
  const fromCandidate = candidate?.region === area.id ? candidateId : undefined;
  return (
    <AreaSimulasiProvider key={area.id} region={area} candidateId={fromCandidate}>
      {children}
    </AreaSimulasiProvider>
  );
}

function AreaSimulasiProvider({
  region,
  candidateId,
  children
}: ProviderProps & { region: Region }) {
  const { data, weights } = useSpark();
  const bounds = useMemo(() => placeBounds(region), [region]);
  const [baseline] = useState<Scenario>(
    () => (candidateId && scenarioFromCandidate(data, candidateId)) || defaultScenario(region)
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
  const { saved, createScenario, removeSaved } = useSavedScenarios(region.id);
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
  const result = useMemo(() => simulate(data, effective, weights), [data, effective, weights]);
  const baselineScore = useMemo(
    () => simulate(data, baseline, weights).score,
    [data, baseline, weights]
  );

  const commit = useCallback(
    (next: Scenario, label: string, options: CommitOptions = {}) => {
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
        from: simulate(data, undoPoint, w).score,
        to: simulate(data, next, w).score,
        label
      });
    },
    [data]
  );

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
        `setelah ${meta.label} ditempatkan di ${placeOf(data, position).label}`,
        { source }
      );
      setArmedType(null);
    },
    [commit, data, bounds]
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
    if (isSaved) {
      toast('Skenario ini sudah tersimpan');
      return;
    }
    const [lng, lat] = pxToLngLat(scenario.position);
    const years = result.payback.moderat.years;
    createScenario({
      region_id: region.id,
      name: nextName(saved),
      station_type: scenario.type,
      lat,
      lng,
      dc: scenario.dc,
      ac: scenario.ac,
      margin_rp: scenario.marginRp,
      invest_billion: scenario.investOverride,
      score: result.score,
      payback_years: Number.isFinite(years) ? years : null,
      place: result.place.label
    });
  }, [createScenario, isSaved, region.id, saved, scenario, result]);

  const loadSaved = useCallback(
    (id: string) => {
      const item = saved.find((s) => s.id === id);
      if (!item) return;
      commit(item.scenario, `setelah memuat ${item.name}`);
      flyToScenario(item.scenario);
    },
    [saved, commit, flyToScenario]
  );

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

/** The user's saved scenarios in one UP3 area, kept on their account. */
function useSavedScenarios(regionId: string) {
  const queryClient = useQueryClient();
  const { data: rows } = useSuspenseQuery(spkluQueries.scenarios());
  const saved = useMemo(
    () => rows.filter((row) => row.region_id === regionId).map(fromRow),
    [rows, regionId]
  );
  const onSettled = () =>
    queryClient.invalidateQueries({ queryKey: spkluQueries.scenarios().queryKey });

  const create = useMutation({
    ...spkluMutations.createScenario(),
    onSettled,
    onSuccess: (row) =>
      toast.success(`${row.name} tersimpan`, { description: `Skor ${row.score} · ${row.place}` }),
    onError: () => toast.error('Skenario gagal disimpan', { description: 'Coba lagi nanti.' })
  });
  const remove = useMutation({
    ...spkluMutations.deleteScenario(),
    onSettled,
    onError: () => toast.error('Skenario gagal dihapus', { description: 'Coba lagi nanti.' })
  });

  const { mutate: createScenario } = create;
  const { mutate: removeSaved } = remove;
  return { saved, createScenario, removeSaved };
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
