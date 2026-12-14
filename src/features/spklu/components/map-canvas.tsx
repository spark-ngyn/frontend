'use client';

import 'maplibre-gl/dist/maplibre-gl.css';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ExpressionSpecification, Map as MapLibreMap } from 'maplibre-gl';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue
} from 'motion/react';
import { useTheme } from 'next-themes';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { MapGuideButton, type MapGuide } from './map-guide';
import { WORLD, lngLatToPx, pxToLngLat, scaleToZoom, zoomToScale, type LngLat } from '../lib/geo';
import type { MapPoint } from '../types';

/** World-pixel rectangle the overlays are drawn in (see lib/geo.ts). */
export const BASEMAP = WORLD;

// OpenStreetMap data as vector tiles from OpenFreeMap: free, no API key, no usage limits.
const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
const WORKER_PATH = '/vendor/maplibre-gl-worker.mjs';
const EASE_OUT = (t: number) => 1 - (1 - t) ** 4;
const FLY_MS = 550;
/** All of Java incl. Madura and Bawean: the map can be panned anywhere in it. */
const JAVA_BOUNDS: [LngLat, LngLat] = [
  [104.8, -9.2],
  [116.5, -5.3]
];
/** MapLibre zoom that shows the whole island in a ~800 px map. */
const JAVA_MIN_ZOOM = 5.4;
/** Below this map scale pins stop counter-scaling (see `inverse`). */
const MARKER_MIN_SCALE = 0.3;
/** Smallest size a pin shrinks to, as a share of its full size, so zoomed out it stays a dot. */
const MARKER_FLOOR = 0.4;

interface MapView {
  center: MapPoint;
  zoom: number;
}

/** What the viewport shows, in world pixels, plus the current zoom. */
export interface MapViewport {
  zoom: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface MapHandle {
  flyTo: (point: MapPoint, zoom?: number) => void;
  /** Converts a viewport (client) coordinate to world pixels, or null when outside the map. */
  clientToWorld: (clientX: number, clientY: number) => MapPoint | null;
  reset: () => void;
}

interface MapContextValue {
  scale: MotionValue<number>;
  inverse: MotionValue<number>;
}

const MapContext = createContext<MapContextValue | null>(null);

function useMapContext() {
  const ctx = useContext(MapContext);
  if (!ctx) throw new Error('Map overlays must render inside <MapCanvas>');
  return ctx;
}

/** Current zoom (screen px per world px) as a motion value, for overlays that scale. */
export function useMapScale() {
  return useMapContext().scale;
}

interface MapCanvasProps {
  initialView: MapView;
  minZoom?: number;
  maxZoom?: number;
  className?: string;
  children?: React.ReactNode;
  /** Extra UI pinned to the viewport (legends, popovers). Not transformed. */
  overlay?: React.ReactNode;
  controls?: boolean;
  /** "Cara memakai peta" tips: what can be clicked, dragged or removed on this map. */
  guide?: MapGuide;
  /** false: a still map (no pan, zoom or controls), e.g. a thumbnail. */
  interactive?: boolean;
  /** Fires on a click (not a drag) on empty map. */
  onBackgroundClick?: (point: MapPoint) => void;
  /** Fires whenever pan, zoom or resize changes what is visible (once per frame). */
  onViewChange?: (view: MapViewport) => void;
  /** Pointer position over empty map in world pixels; null over pins, while dragging, or outside. */
  onHover?: (point: MapPoint | null) => void;
  ref?: React.Ref<MapHandle>;
  ariaLabel?: string;
}

// Recolour the OpenFreeMap "positron" style with SPARK map tokens, so the basemap matches
// the design (and dark mode) instead of positron's greys.
type PaintProp = Parameters<MapLibreMap['setPaintProperty']>[1];
type PaintRule = { match: (id: string) => boolean; paint: Partial<Record<PaintProp, string>> };
const PAINT_RULES: PaintRule[] = [
  { match: (id) => id === 'background', paint: { 'background-color': '--map-land' } },
  { match: (id) => id === 'water', paint: { 'fill-color': '--map-water' } },
  { match: (id) => id === 'waterway', paint: { 'line-color': '--map-water' } },
  {
    match: (id) => id === 'park' || id === 'landcover_wood',
    paint: { 'fill-color': '--map-park' }
  },
  { match: (id) => id === 'landuse_residential', paint: { 'fill-color': '--map-residential' } },
  { match: (id) => id === 'building', paint: { 'fill-color': '--map-building' } },
  { match: (id) => id.endsWith('_casing'), paint: { 'line-color': '--map-road-casing' } },
  {
    match: (id) =>
      /^highway_(major|motorway)_(inner|subtle)$/.test(id) || id.endsWith('bridge_inner'),
    paint: { 'line-color': '--map-road-major' }
  },
  {
    match: (id) => id === 'highway_minor' || id === 'highway_path' || id === 'road_pier',
    paint: { 'line-color': '--map-road' }
  },
  { match: (id) => id.startsWith('railway'), paint: { 'line-color': '--map-rail' } }
];

// Place names as people in Indonesia write them ("Jawa Timur", not "East Java").
const NAMED_LABEL = /^(label_|water_name|waterway_line_label|highway-name|airport)/;
const LOCAL_NAME: ExpressionSpecification = [
  'coalesce',
  ['get', 'name:id'],
  ['get', 'name'],
  ['get', 'name_en']
];

function applyTheme(map: MapLibreMap, el: HTMLElement) {
  const css = getComputedStyle(el);
  const token = (name: string) => css.getPropertyValue(name).trim();
  for (const layer of map.getStyle().layers ?? []) {
    if (layer.type === 'symbol' && NAMED_LABEL.test(layer.id)) {
      map.setLayoutProperty(layer.id, 'text-field', LOCAL_NAME);
    }
    if (layer.type === 'symbol') {
      map.setPaintProperty(layer.id, 'text-color', token('--map-label'));
      map.setPaintProperty(layer.id, 'text-halo-color', token('--map-label-halo'));
      continue;
    }
    const rule = PAINT_RULES.find((r) => r.match(layer.id));
    if (!rule) continue;
    for (const [prop, name] of Object.entries(rule.paint) as [PaintProp, string][]) {
      const value = token(name);
      if (value) map.setPaintProperty(layer.id, prop, value);
    }
  }
}

/**
 * Real OpenStreetMap basemap (MapLibre GL) with an overlay layer in world pixels.
 * Drag to pan, Ctrl/⌘ + scroll or pinch to zoom (a plain scroll keeps scrolling the page).
 * Children are placed in world pixels; wrap pins in <MapMarker> so they keep their size.
 */
export function MapCanvas({
  initialView,
  minZoom = 0.6,
  maxZoom = 6,
  className,
  children,
  overlay,
  controls = true,
  guide,
  interactive = true,
  onBackgroundClick,
  onViewChange,
  onHover,
  ref,
  ariaLabel = 'Peta'
}: MapCanvasProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const mapNodeRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [ready, setReady] = useState(false);
  const reduce = useReducedMotion();
  const { resolvedTheme } = useTheme();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(initialView.zoom);
  // Pins keep their size down to MARKER_MIN_SCALE, then shrink with the map to MARKER_FLOOR,
  // so zoomed out to all of Java each SPKLU reads as a dot instead of a pile of full pins.
  const inverse = useTransform(
    scale,
    (k) => Math.max(MARKER_FLOOR, Math.min(1, k / MARKER_MIN_SCALE)) / k
  );

  // Latest callbacks in refs so the map is created once.
  const callbacks = useRef({ onBackgroundClick, onViewChange });
  useLayoutEffect(() => {
    callbacks.current = { onBackgroundClick, onViewChange };
  });

  const [initial] = useState(initialView);
  const limits = useRef({ minZoom, maxZoom });

  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | null = null;
    const node = mapNodeRef.current;
    if (!node) return;

    void import('maplibre-gl').then(({ Map, getWorkerUrl, setWorkerUrl }) => {
      if (cancelled) return;
      // The worker is served from /public (copied by postinstall): bundlers can't resolve it.
      if (!getWorkerUrl().includes(WORKER_PATH)) setWorkerUrl(`${location.origin}${WORKER_PATH}`);
      map = new Map({
        container: node,
        style: STYLE_URL,
        center: pxToLngLat(initial.center),
        zoom: scaleToZoom(initial.zoom),
        // Pan and zoom out freely across Java; minZoom only limits how far a screen may
        // zoom out below the whole island (never more than that).
        minZoom: Math.min(JAVA_MIN_ZOOM, scaleToZoom(limits.current.minZoom)),
        maxZoom: scaleToZoom(limits.current.maxZoom),
        maxBounds: JAVA_BOUNDS,
        interactive,
        cooperativeGestures: interactive,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        attributionControl: false,
        fadeDuration: 150,
        locale: {
          'CooperativeGesturesHandler.WindowsHelpText': 'Tahan Ctrl lalu scroll untuk zoom peta',
          'CooperativeGesturesHandler.MacHelpText': 'Tahan ⌘ lalu scroll untuk zoom peta',
          'CooperativeGesturesHandler.MobileHelpText': 'Pakai dua jari untuk menggeser peta'
        }
      });
      map.touchZoomRotate?.disableRotation();
      map.keyboard?.disableRotation();
      map.getCanvas().setAttribute('aria-label', ariaLabel);
      mapRef.current = map;

      // Keep the overlay layer glued to the map: one translate + scale, written straight to
      // the DOM in the same frame MapLibre draws, so pins never trail behind a pan.
      const sync = () => {
        if (!map) return;
        const origin = map.project(pxToLngLat({ x: 0, y: 0 }));
        const k = zoomToScale(map.getZoom());
        const world = worldRef.current;
        if (world) world.style.transform = `translate(${origin.x}px, ${origin.y}px) scale(${k})`;
        x.set(origin.x);
        y.set(origin.y);
        scale.set(k);
        const { clientWidth: w, clientHeight: h } = node;
        callbacks.current.onViewChange?.({
          zoom: k,
          x0: -origin.x / k,
          y0: -origin.y / k,
          x1: (w - origin.x) / k,
          y1: (h - origin.y) / k
        });
      };
      sync();
      map.on('move', sync);
      map.on('resize', sync);
      map.on('click', (e) => {
        callbacks.current.onBackgroundClick?.(lngLatToPx(e.lngLat.lng, e.lngLat.lat));
      });
      // Show the map as soon as the style is in (recoloured first); tiles stream in over the
      // land-coloured background instead of the whole map waiting for the slowest tile.
      map.once('style.load', () => {
        if (!map || !rootRef.current) return;
        applyTheme(map, rootRef.current);
        sync();
        setReady(true);
      });
    });

    // Fullscreen: no page to scroll, so a plain wheel may zoom.
    const onFullscreen = () => {
      const m = mapRef.current;
      if (!m || !interactive) return;
      if (document.fullscreenElement) m.cooperativeGestures.disable();
      else m.cooperativeGestures.enable();
    };
    document.addEventListener('fullscreenchange', onFullscreen);

    return () => {
      cancelled = true;
      document.removeEventListener('fullscreenchange', onFullscreen);
      map?.remove();
      mapRef.current = null;
    };
    // The map is created once; view changes go through flyTo/reset.
  }, [ariaLabel, initial, interactive, scale, x, y]);

  // Theme switch: recolour in place, no reload.
  useEffect(() => {
    const map = mapRef.current;
    if (!resolvedTheme || !map || !ready || !rootRef.current) return;
    applyTheme(map, rootRef.current);
  }, [resolvedTheme, ready]);

  const flyTo = useCallback(
    (point: MapPoint, zoom?: number) => {
      const map = mapRef.current;
      if (!map) return;
      map.easeTo({
        center: pxToLngLat(point),
        zoom: zoom === undefined ? map.getZoom() : scaleToZoom(zoom),
        duration: reduce ? 0 : FLY_MS,
        easing: EASE_OUT
      });
    },
    [reduce]
  );

  const reset = useCallback(() => flyTo(initial.center, initial.zoom), [flyTo, initial]);

  const zoomBy = (factor: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      zoom: map.getZoom() + Math.log2(factor),
      duration: reduce ? 0 : 250,
      easing: EASE_OUT
    });
  };

  const clientToWorld = useCallback((clientX: number, clientY: number) => {
    const map = mapRef.current;
    const node = mapNodeRef.current;
    if (!map || !node) return null;
    const r = node.getBoundingClientRect();
    if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return null;
    const ll = map.unproject([clientX - r.left, clientY - r.top]);
    return lngLatToPx(ll.lng, ll.lat);
  }, []);

  useImperativeHandle(ref, () => ({ flyTo, clientToWorld, reset }), [flyTo, clientToWorld, reset]);

  // Hover in world pixels, measured on the canvas itself: overlays with pointer-events off
  // (tooltips, hexagons) never interrupt it, and pins report null so their own hover wins.
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onHover) return;
    const canvas = mapRef.current?.getCanvas();
    if (e.buttons !== 0 || e.target !== canvas) {
      onHover(null);
      return;
    }
    onHover(clientToWorld(e.clientX, e.clientY));
  };

  const toggleFullscreen = () => {
    const node = rootRef.current;
    if (!node) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void node.requestFullscreen?.();
  };

  const ctx = useMemo(() => ({ scale, inverse }), [scale, inverse]);

  return (
    <div
      ref={rootRef}
      // overflow-clip, not hidden: pins far outside the view (all of Java) must never make the
      // map a scroll container that focus or scrollIntoView can shift.
      className={cn('bg-map-land relative isolate overflow-clip', className)}
      onPointerMove={onHover ? onPointerMove : undefined}
      onPointerLeave={onHover ? () => onHover(null) : undefined}
    >
      {/* MapLibre owns the inner node's classes (and makes it position: relative), so size it with
          size-full and keep React from ever re-rendering its className */}
      <div
        className={cn(
          'absolute inset-0 transition-opacity duration-300 ease-(--ease-out)',
          ready ? 'opacity-100' : 'opacity-0'
        )}
      >
        <div
          ref={mapNodeRef}
          role={interactive ? 'application' : 'img'}
          aria-label={ariaLabel}
          className='size-full'
        />
      </div>

      {/* Overlay layer in world pixels; only pins opt back into pointer events */}
      <div
        ref={worldRef}
        className={cn(
          'pointer-events-none absolute top-0 left-0 origin-top-left transition-opacity duration-300 ease-(--ease-out)',
          ready ? 'opacity-100' : 'opacity-0'
        )}
        style={{ width: WORLD.width, height: WORLD.height }}
      >
        <MapContext.Provider value={ctx}>{children}</MapContext.Provider>
      </div>

      {overlay}

      {interactive && controls && (
        <div className='absolute right-3 bottom-7 z-10 flex flex-col gap-2'>
          {guide && <MapGuideButton guide={guide} />}
          <MapControl label='Layar penuh' onClick={toggleFullscreen}>
            <Icons.maximize />
          </MapControl>
          <MapControl label='Kembali ke tampilan awal' onClick={reset}>
            <Icons.locate />
          </MapControl>
          <div className='bg-card border-border-default flex flex-col overflow-hidden rounded-[10px] border shadow-sm'>
            <MapControl grouped label='Perbesar' onClick={() => zoomBy(1.5)}>
              <Icons.add />
            </MapControl>
            <div className='bg-border-default h-px' />
            <MapControl grouped label='Perkecil' onClick={() => zoomBy(1 / 1.5)}>
              <Icons.minus />
            </MapControl>
          </div>
        </div>
      )}

      <MapAttribution compact={!interactive} />
    </div>
  );
}

/** OpenStreetMap & OpenFreeMap credit (required by both licences). */
function MapAttribution({ compact }: { compact: boolean }) {
  return (
    <p
      className={cn(
        'bg-card/80 text-text-muted absolute right-0 bottom-0 z-10 rounded-tl-md px-1.5 py-0.5 leading-4 backdrop-blur-sm',
        compact ? 'text-[9px]' : 'text-[10px]'
      )}
    >
      <a
        href='https://www.openstreetmap.org/copyright'
        target='_blank'
        rel='noreferrer'
        className='hover:text-text-primary underline-offset-2 hover:underline'
      >
        © OpenStreetMap
      </a>
      {!compact && (
        <>
          {' · '}
          <a
            href='https://openfreemap.org'
            target='_blank'
            rel='noreferrer'
            className='hover:text-text-primary underline-offset-2 hover:underline'
          >
            OpenFreeMap
          </a>
        </>
      )}
    </p>
  );
}

interface MapControlProps {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  grouped?: boolean;
}

function MapControl({ label, onClick, children, grouped }: MapControlProps) {
  return (
    <Button
      type='button'
      variant='outline'
      size='icon-lg'
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        'text-text-primary bg-card size-10 [&_svg:not([class*=size-])]:size-[18px]',
        grouped ? 'rounded-none border-0' : 'border-border-default rounded-[10px] shadow-sm'
      )}
    >
      {children}
    </Button>
  );
}

interface MapMarkerProps {
  at: MapPoint;
  /** Which point of the marker sits on the coordinate. */
  anchor?: 'center' | 'bottom';
  className?: string;
  children: React.ReactNode;
  /** Keep the same on-screen size while zooming (default). */
  fixedSize?: boolean;
  /** false for labels and tooltips: the pointer passes through to the map. */
  interactive?: boolean;
  style?: React.CSSProperties;
}

/** Places children at a world point; counter-scales so pins stay readable at any zoom. */
export function MapMarker({
  at,
  anchor = 'center',
  className,
  children,
  fixedSize = true,
  interactive = true,
  style
}: MapMarkerProps) {
  const { inverse } = useMapContext();
  return (
    <motion.div
      className={cn('absolute', className)}
      style={{
        left: at.x,
        top: at.y,
        scale: fixedSize ? inverse : 1,
        originX: 0,
        originY: 0,
        ...style
      }}
    >
      <div
        data-map-interactive={interactive || undefined}
        className={cn(
          anchor === 'bottom' ? '-translate-x-1/2 -translate-y-full' : '-translate-1/2',
          interactive ? 'pointer-events-auto' : 'pointer-events-none'
        )}
      >
        {children}
      </div>
    </motion.div>
  );
}

export type { LngLat };
