import React from 'react';
import { X } from 'lucide-react';
import { SYSTEMS_META } from '../../data/digestiveData';
import { useAppStore } from '../../store/useAppStore';

export const DiagramModal: React.FC = () => {
  const showDiagram = useAppStore((s) => s.showDiagram);
  const setShowDiagram = useAppStore((s) => s.setShowDiagram);
  const activeSystem = useAppStore((s) => s.activeSystem);
  const language = useAppStore((s) => s.language);

  if (!showDiagram) return null;

  const meta = SYSTEMS_META[activeSystem];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
      onClick={() => setShowDiagram(false)}
    >
      <div
        className="clinical-panel relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <div>
            <h3 className="text-base font-extrabold text-[#0A2540]">
              {meta.name[language]} — 2D O/L Exam Diagram
            </h3>
            <p className="text-xs text-slate-500">
              Compare the 3D anatomical view with the simplified labeled diagram for O/L exam drawings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDiagram(false)}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="bg-white p-4">
          <img
            src={meta.diagramPath}
            alt={`${meta.name.en} 2D O/L exam diagram`}
            className="mx-auto max-h-[70vh] w-full object-contain"
          />
        </div>
      </div>
    </div>
  );
};

export default DiagramModal;
