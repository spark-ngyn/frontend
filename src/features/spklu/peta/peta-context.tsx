'use client';

// Screen state for "Peta potensi", shared by the header actions and the map body.
import { useSidebar } from '@/components/ui/sidebar';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import type { Recommendation } from '../types';
import { DEFAULT_LAYERS, type LayerKey } from './data';

const ALL_RECS: Record<Recommendation, boolean> = {
  invest: true,
  partnership: true,
  optimize: true,
  explore: true
};

interface PetaState {
  layers: Record<LayerKey, boolean>;
  setLayer: (key: LayerKey, on: boolean) => void;
  recFilter: Record<Recommendation, boolean>;
  toggleRec: (rec: Recommendation) => void;
  /** Show last month's demand instead of this month's. */
  compare: boolean;
  setCompare: (on: boolean) => void;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  /** "Mode fokus": app sidebar on its rail and the layer panel tucked away. */
  focusMode: boolean;
  setFocusMode: (on: boolean) => void;
}

const PetaContext = createContext<PetaState | null>(null);

export function PetaProvider({ children }: { children: React.ReactNode }) {
  const [layers, setLayers] = useState(DEFAULT_LAYERS);
  const [recFilter, setRecFilter] = useState(ALL_RECS);
  const [compare, setCompare] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [focusMode, setFocus] = useState(false);
  const sidebar = useSidebar();

  // setOpen changes identity with the sidebar state; keep the latest in a ref
  const sidebarRef = useRef(sidebar);
  useEffect(() => {
    sidebarRef.current = sidebar;
  }, [sidebar]);

  // Entering focus mode folds the app sidebar to its rail; leaving it (or the page)
  // restores whatever the user had before
  useEffect(() => {
    if (!focusMode) return;
    const wasOpen = sidebarRef.current.open;
    sidebarRef.current.setOpen(false);
    return () => sidebarRef.current.setOpen(wasOpen);
  }, [focusMode]);

  const setLayer = useCallback((key: LayerKey, on: boolean) => {
    setLayers((l) => ({ ...l, [key]: on }));
  }, []);

  const toggleRec = useCallback((rec: Recommendation) => {
    setRecFilter((f) => ({ ...f, [rec]: !f[rec] }));
  }, []);

  const setFocusMode = useCallback((on: boolean) => {
    setFocus(on);
    setPanelOpen(!on);
  }, []);

  const value = useMemo<PetaState>(
    () => ({
      layers,
      setLayer,
      recFilter,
      toggleRec,
      compare,
      setCompare,
      panelOpen,
      setPanelOpen,
      focusMode,
      setFocusMode
    }),
    [layers, setLayer, recFilter, toggleRec, compare, panelOpen, focusMode, setFocusMode]
  );

  return <PetaContext.Provider value={value}>{children}</PetaContext.Provider>;
}

export function usePeta() {
  const ctx = useContext(PetaContext);
  if (!ctx) throw new Error('usePeta must be used inside <PetaProvider>');
  return ctx;
}
