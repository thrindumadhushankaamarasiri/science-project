import React from 'react';
import {
  Eye,
  FileImage,
  Layers,
  MoveHorizontal,
  Palette,
  RotateCcw,
  Tag,
} from 'lucide-react';
import { UI_TEXT } from '../../data/digestiveData';
import { useAppStore } from '../../store/useAppStore';

interface ControlDockProps {
  compact?: boolean;
}

export const ControlDock: React.FC<ControlDockProps> = ({ compact = false }) => {
  const explodeAmount = useAppStore((s) => s.explodeAmount);
  const separateSelected = useAppStore((s) => s.separateSelected);
  const xrayMode = useAppStore((s) => s.xrayMode);
  const showLabels = useAppStore((s) => s.showLabels);
  const canvasBg = useAppStore((s) => s.canvasBg);
  const language = useAppStore((s) => s.language);

  const setExplodeAmount = useAppStore((s) => s.setExplodeAmount);
  const toggleSeparateSelected = useAppStore((s) => s.toggleSeparateSelected);
  const toggleXrayMode = useAppStore((s) => s.toggleXrayMode);
  const toggleShowLabels = useAppStore((s) => s.toggleShowLabels);
  const setShowDiagram = useAppStore((s) => s.setShowDiagram);
  const cycleCanvasBg = useAppStore((s) => s.cycleCanvasBg);
  const triggerCameraReset = useAppStore((s) => s.triggerCameraReset);

  const btnClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
      active
        ? 'bg-[#0066CC] text-white shadow-sm shadow-[#0066CC]/30'
        : 'text-slate-700 hover:bg-slate-100 hover:text-[#0066CC]'
    }`;

  const bgLabel = canvasBg === 'light' ? 'Light' : canvasBg === 'soft' ? 'Gray' : 'Dark';

  return (
    <div className="clinical-dock flex flex-wrap items-center justify-center gap-1.5 rounded-2xl px-3 py-2 sm:rounded-full">
      {/* Explode Slider */}
      <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
        <Layers className="h-3.5 w-3.5 text-[#0066CC]" />
        <span className="text-xs font-bold text-slate-700">
          {UI_TEXT.dock.explode[language]}
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={explodeAmount}
          onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
          className="studio-slider w-20 sm:w-28"
          aria-label="Exploded view amount"
        />
        <span className="w-8 text-right font-mono text-[11px] font-bold text-[#0066CC]">
          {Math.round(explodeAmount * 100)}%
        </span>
      </div>

      {!compact && (
        <button
          type="button"
          onClick={toggleSeparateSelected}
          className={btnClass(separateSelected)}
          title="Pull clicked organ outward"
        >
          <MoveHorizontal className="h-3.5 w-3.5" />
          <span className="hidden md:inline">{UI_TEXT.dock.separate[language]}</span>
        </button>
      )}

      <button type="button" onClick={toggleXrayMode} className={btnClass(xrayMode)}>
        <Eye className="h-3.5 w-3.5" />
        <span>{UI_TEXT.dock.xray[language]}</span>
      </button>

      {!compact && (
        <>
          <button type="button" onClick={toggleShowLabels} className={btnClass(showLabels)}>
            <Tag className="h-3.5 w-3.5" />
            <span>{UI_TEXT.dock.labels[language]}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDiagram(true)}
            className={btnClass(false)}
          >
            <FileImage className="h-3.5 w-3.5 text-amber-600" />
            <span>{UI_TEXT.dock.diagram[language]}</span>
          </button>
        </>
      )}

      {/* BioDigital-style Canvas Background Switcher */}
      <button
        type="button"
        onClick={cycleCanvasBg}
        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:border-[#0066CC]/40 hover:text-[#0066CC]"
        title="Switch 3D studio background (Light / Gray / Dark)"
      >
        <Palette className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{bgLabel}</span>
      </button>

      <button
        type="button"
        onClick={triggerCameraReset}
        className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        title="Reset camera and view"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{UI_TEXT.dock.reset[language]}</span>
      </button>
    </div>
  );
};

export default ControlDock;
