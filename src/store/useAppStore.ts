import { create } from 'zustand';
import { DIGESTION_JOURNEY_STEPS, type MealType } from '../data/digestionJourneyData';

export type Language = 'en' | 'si' | 'ta';
export type BodySystemId = 'digestive' | 'respiratory' | 'urinary';
export type CanvasBgMode = 'light' | 'soft' | 'dark';
export type CameraViewSide = 'anterior' | 'posterior';
export type JourneySpeed = 0.5 | 1 | 1.5;
export type MuscleLayerMode = 'off' | 'cutaway' | 'full';

interface AppState {
  activeSystem: BodySystemId;
  selectedOrgan: string | null;
  zoomedOrgan: string | null;
  cameraViewSide: CameraViewSide;
  cameraFlightVersion: number;
  hoveredOrgan: string | null;
  explodeAmount: number;
  separateSelected: boolean;
  xrayMode: boolean;
  muscleMode: MuscleLayerMode;
  muscleOpacity: number;
  showLabels: boolean;
  showDiagram: boolean;
  canvasBg: CanvasBgMode;
  searchQuery: string;
  language: Language;
  exploredOrgans: Record<BodySystemId, string[]>;
  cameraResetCount: number;

  // Professional Step-by-step Food Journey simulation state
  journeyActive: boolean;
  journeyStep: number;
  journeyPlaying: boolean;
  journeySpeed: JourneySpeed;
  journeyAutoAdvance: boolean;
  selectedMeal: MealType;

  setActiveSystem: (system: BodySystemId, preselectOrgan?: string | null) => void;
  selectOrgan: (organId: string | null) => void;
  zoomToOrgan: (organId: string, viewSide?: CameraViewSide) => void;
  exitOrganZoom: () => void;
  toggleCameraViewSide: () => void;
  setHoveredOrgan: (organId: string | null) => void;
  setExplodeAmount: (value: number) => void;
  toggleSeparateSelected: () => void;
  toggleXrayMode: () => void;
  setMuscleMode: (mode: MuscleLayerMode) => void;
  setMuscleOpacity: (value: number) => void;
  toggleShowLabels: () => void;
  setShowDiagram: (show: boolean) => void;
  cycleCanvasBg: () => void;
  setSearchQuery: (q: string) => void;
  setLanguage: (lang: Language) => void;
  triggerCameraReset: () => void;

  // Food Journey actions
  startJourney: () => void;
  stopJourney: () => void;
  setJourneyStep: (step: number) => void;
  nextJourneyStep: () => void;
  prevJourneyStep: () => void;
  toggleJourneyPlaying: () => void;
  cycleJourneySpeed: () => void;
  toggleJourneyAutoAdvance: () => void;
  setSelectedMeal: (meal: MealType) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeSystem: 'digestive',
  selectedOrgan: null,
  zoomedOrgan: null,
  cameraViewSide: 'anterior',
  cameraFlightVersion: 0,
  hoveredOrgan: null,
  explodeAmount: 0,
  separateSelected: true,
  xrayMode: false,
  muscleMode: 'off',
  muscleOpacity: 0.85,
  showLabels: false,
  showDiagram: false,
  canvasBg: 'light',
  searchQuery: '',
  language: 'en',
  exploredOrgans: {
    digestive: [],
    respiratory: [],
    urinary: [],
  },
  cameraResetCount: 0,

  journeyActive: false,
  journeyStep: 0,
  journeyPlaying: true,
  journeySpeed: 1,
  journeyAutoAdvance: true,
  selectedMeal: 'full',

  setActiveSystem: (system, preselectOrgan = null) =>
    set((state) => {
      const prev = state.exploredOrgans[system] ?? [];
      const nextExplored =
        preselectOrgan && !prev.includes(preselectOrgan) ? [...prev, preselectOrgan] : prev;
      return {
        activeSystem: system,
        selectedOrgan: preselectOrgan,
        zoomedOrgan: preselectOrgan,
        journeyActive: false,
        journeyStep: 0,
        cameraViewSide: 'anterior',
        cameraFlightVersion: state.cameraFlightVersion + 1,
        hoveredOrgan: null,
        explodeAmount: 0,
        xrayMode: false,
        exploredOrgans: {
          ...state.exploredOrgans,
          [system]: nextExplored,
        },
        cameraResetCount: state.cameraResetCount + 1,
      };
    }),

  selectOrgan: (organId) =>
    set((state) => {
      if (!organId) {
        return {
          selectedOrgan: null,
          zoomedOrgan: null,
          cameraFlightVersion: state.zoomedOrgan
            ? state.cameraFlightVersion + 1
            : state.cameraFlightVersion,
        };
      }
      const prev = state.exploredOrgans[state.activeSystem] ?? [];
      const nextExplored = prev.includes(organId) ? prev : [...prev, organId];
      return {
        selectedOrgan: organId,
        exploredOrgans: {
          ...state.exploredOrgans,
          [state.activeSystem]: nextExplored,
        },
      };
    }),

  zoomToOrgan: (organId, viewSide = 'anterior') =>
    set((state) => {
      const prev = state.exploredOrgans[state.activeSystem] ?? [];
      const nextExplored = prev.includes(organId) ? prev : [...prev, organId];
      return {
        selectedOrgan: organId,
        zoomedOrgan: organId,
        journeyActive: false,
        cameraViewSide: viewSide,
        cameraFlightVersion: state.cameraFlightVersion + 1,
        exploredOrgans: {
          ...state.exploredOrgans,
          [state.activeSystem]: nextExplored,
        },
      };
    }),

  exitOrganZoom: () =>
    set((state) => ({
      selectedOrgan: null,
      zoomedOrgan: null,
      cameraViewSide: 'anterior',
      cameraFlightVersion: state.cameraFlightVersion + 1,
    })),

  toggleCameraViewSide: () =>
    set((state) => ({
      cameraViewSide: state.cameraViewSide === 'anterior' ? 'posterior' : 'anterior',
      cameraFlightVersion: state.cameraFlightVersion + 1,
    })),

  setHoveredOrgan: (organId) => set({ hoveredOrgan: organId }),
  setExplodeAmount: (value) => set({ explodeAmount: Math.max(0, Math.min(1, value)) }),
  toggleSeparateSelected: () => set((state) => ({ separateSelected: !state.separateSelected })),
  toggleXrayMode: () => set((state) => ({ xrayMode: !state.xrayMode })),
  setMuscleMode: (mode) =>
    set((state) => ({
      muscleMode: mode,
      muscleOpacity:
        mode === 'full' && state.muscleOpacity > 0.65
          ? 0.5
          : mode === 'cutaway' && state.muscleOpacity < 0.7
            ? 0.9
            : state.muscleOpacity,
    })),
  setMuscleOpacity: (value) =>
    set({ muscleOpacity: Math.max(0.15, Math.min(1, value)) }),
  toggleShowLabels: () => set((state) => ({ showLabels: !state.showLabels })),
  setShowDiagram: (show) => set({ showDiagram: show }),
  cycleCanvasBg: () =>
    set((state) => ({
      canvasBg:
        state.canvasBg === 'light' ? 'soft' : state.canvasBg === 'soft' ? 'dark' : 'light',
    })),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setLanguage: (lang) => set({ language: lang }),
  triggerCameraReset: () =>
    set((state) => ({
      selectedOrgan: null,
      zoomedOrgan: null,
      journeyActive: false,
      cameraViewSide: 'anterior',
      cameraFlightVersion: state.cameraFlightVersion + 1,
      explodeAmount: 0,
      xrayMode: false,
      cameraResetCount: state.cameraResetCount + 1,
    })),

  startJourney: () =>
    set((state) => ({
      activeSystem: 'digestive',
      journeyActive: true,
      journeyStep: 0,
      journeyPlaying: true,
      selectedOrgan: null,
      zoomedOrgan: null,
      explodeAmount: 0,
      xrayMode: false,
      cameraFlightVersion: state.cameraFlightVersion + 1,
    })),

  stopJourney: () =>
    set((state) => ({
      journeyActive: false,
      journeyPlaying: false,
      cameraFlightVersion: state.cameraFlightVersion + 1,
    })),

  setJourneyStep: (step) =>
    set((state) => {
      const clamped = Math.max(0, Math.min(DIGESTION_JOURNEY_STEPS.length - 1, step));
      return {
        journeyStep: clamped,
        cameraFlightVersion: state.cameraFlightVersion + 1,
      };
    }),

  nextJourneyStep: () =>
    set((state) => {
      const next = (state.journeyStep + 1) % DIGESTION_JOURNEY_STEPS.length;
      return {
        journeyStep: next,
        cameraFlightVersion: state.cameraFlightVersion + 1,
      };
    }),

  prevJourneyStep: () =>
    set((state) => {
      const prev =
        (state.journeyStep - 1 + DIGESTION_JOURNEY_STEPS.length) % DIGESTION_JOURNEY_STEPS.length;
      return {
        journeyStep: prev,
        cameraFlightVersion: state.cameraFlightVersion + 1,
      };
    }),

  toggleJourneyPlaying: () => set((state) => ({ journeyPlaying: !state.journeyPlaying })),
  cycleJourneySpeed: () =>
    set((state) => ({
      journeySpeed: state.journeySpeed === 0.5 ? 1 : state.journeySpeed === 1 ? 1.5 : 0.5,
    })),
  toggleJourneyAutoAdvance: () =>
    set((state) => ({ journeyAutoAdvance: !state.journeyAutoAdvance })),
  setSelectedMeal: (selectedMeal) => set({ selectedMeal }),
}));
