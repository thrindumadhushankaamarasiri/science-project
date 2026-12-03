import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  FlipHorizontal2,
  Lightbulb,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ALL_ORGANS_BY_SYSTEM,
  SYSTEMS_META,
  UI_TEXT,
  getOrganById,
} from '../../data/digestiveData';
import { useAppStore } from '../../store/useAppStore';

export const InfoPanel: React.FC = () => {
  const activeSystem = useAppStore((s) => s.activeSystem);
  const selectedOrgan = useAppStore((s) => s.selectedOrgan);
  const zoomedOrgan = useAppStore((s) => s.zoomedOrgan);
  const cameraViewSide = useAppStore((s) => s.cameraViewSide);
  const language = useAppStore((s) => s.language);
  const exploredOrgans = useAppStore((s) => s.exploredOrgans[activeSystem] ?? []);

  const selectOrgan = useAppStore((s) => s.selectOrgan);
  const zoomToOrgan = useAppStore((s) => s.zoomToOrgan);
  const exitOrganZoom = useAppStore((s) => s.exitOrganZoom);
  const toggleCameraViewSide = useAppStore((s) => s.toggleCameraViewSide);

  const [speaking, setSpeaking] = useState(false);

  const organs = ALL_ORGANS_BY_SYSTEM[activeSystem];
  const systemMeta = SYSTEMS_META[activeSystem];
  const organ = getOrganById(activeSystem, selectedOrgan);
  const isZoomedHere = !!organ && zoomedOrgan === organ.id;

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [selectedOrgan, language, activeSystem]);

  const toggleReadAloud = () => {
    if (!organ || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = `${organ.name[language]}. ${organ.definition[language]} ${organ.functions[
      language
    ].join(' ')}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'si' ? 'si-LK' : language === 'ta' ? 'ta-LK' : 'en-US';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleStepOrgan = (dir: -1 | 1) => {
    if (!organ) {
      const firstId = organs[0]?.id;
      if (firstId) zoomToOrgan(firstId);
      return;
    }
    const idx = organs.findIndex((o) => o.id === organ.id);
    const nextId = organs[(idx + dir + organs.length) % organs.length].id;
    if (zoomedOrgan) {
      zoomToOrgan(nextId, 'anterior');
    } else {
      selectOrgan(nextId);
    }
  };

  const progressPct = Math.round((exploredOrgans.length / organs.length) * 100);

  return (
    <aside className="clinical-panel flex h-full w-full flex-col overflow-hidden rounded-2xl">
      {/* Top Mastery Progress Bar */}
      <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider text-[#0066CC]">
            {systemMeta.gradeTag}
          </span>
          <span className="font-semibold text-slate-600">
            {exploredOrgans.length}/{organs.length} Explored
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0066CC] to-[#0EA5E9] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Body Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {!organ ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#0066CC]/20 bg-[#EBF4FF] p-4">
              <div className="flex items-center gap-2 text-[#0066CC]">
                <Sparkles className="h-4 w-4" />
                <h2 className="text-sm font-bold">{UI_TEXT.info.selectHintTitle[language]}</h2>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {UI_TEXT.info.selectHintBody[language]}
              </p>
            </div>

            <div>
              <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                Anatomy Tree • {systemMeta.name[language]} ({organs.length})
              </h3>
              <div className="space-y-1.5">
                {organs.map((item) => {
                  const visited = exploredOrgans.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => zoomToOrgan(item.id, 'anterior')}
                      className="group flex w-full items-center justify-between rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-left transition-all hover:border-[#0066CC]/50 hover:bg-[#F8FBFF]"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full ring-2 ring-slate-200"
                          style={{ backgroundColor: item.color }}
                        />
                        <div>
                          <div className="text-sm font-bold text-[#0A2540] group-hover:text-[#0066CC]">
                            {item.name[language]}
                          </div>
                          <div className="line-clamp-1 text-[11px] text-slate-500">
                            {item.subtitle[language]}
                          </div>
                        </div>
                      </div>
                      {visited ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <ZoomIn className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#0066CC]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Organ Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: organ.color }}
                  />
                  {systemMeta.name[language]}
                </div>
                <h2 className="text-xl font-extrabold leading-snug text-[#0A2540]">
                  {organ.name[language]}
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-[#0066CC]">
                  {organ.subtitle[language]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectOrgan(null)}
                className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                title="Back to anatomy tree"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Action Pills: Zoom In/Out + Anterior/Posterior + Audio */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  isZoomedHere ? exitOrganZoom() : zoomToOrgan(organ.id, 'anterior')
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  isZoomedHere
                    ? 'bg-[#0066CC] text-white shadow-sm'
                    : 'border border-[#0066CC]/30 bg-[#EBF4FF] text-[#0066CC] hover:bg-[#0066CC] hover:text-white'
                }`}
              >
                {isZoomedHere ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5" /> Zoom Out (−)
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5" /> Zoom In (+)
                  </>
                )}
              </button>

              {isZoomedHere && (
                <button
                  type="button"
                  onClick={toggleCameraViewSide}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-[#0066CC]/40 hover:bg-[#EBF4FF] hover:text-[#0066CC]"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  {cameraViewSide === 'anterior' ? 'Posterior View' : 'Anterior View'}
                </button>
              )}

              <button
                type="button"
                onClick={toggleReadAloud}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  speaking
                    ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0066CC]/40 hover:bg-[#EBF4FF] hover:text-[#0066CC]'
                }`}
              >
                {speaking ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                {speaking ? UI_TEXT.info.stopAudio[language] : UI_TEXT.info.readAloud[language]}
              </button>
            </div>

            {/* Definition */}
            <section>
              <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                {UI_TEXT.info.definition[language]}
              </h3>
              <p className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-sm leading-relaxed text-slate-700">
                {organ.definition[language]}
              </p>
            </section>

            {/* Functions */}
            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                {UI_TEXT.info.functions[language]}
              </h3>
              <ul className="space-y-2">
                {organ.functions[language].map((fn, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs leading-relaxed text-slate-700"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0066CC]" />
                    <span>{fn}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Enzymes Table */}
            {organ.enzymes && organ.enzymes.length > 0 && (
              <section>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>{UI_TEXT.info.enzymes[language]}</span>
                </div>
                <div className="overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/60">
                  {organ.enzymes.map((e, i) => (
                    <div
                      key={i}
                      className={`p-3 text-xs ${i > 0 ? 'border-t border-emerald-200/80' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-emerald-800">{e.enzyme[language]}</span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                          {e.medium[language]}
                        </span>
                      </div>
                      <div className="mt-1.5 text-slate-700">
                        <span className="text-slate-500">{e.substrate[language]}</span>
                        <span className="mx-1.5 font-bold text-[#0066CC]">&rarr;</span>
                        <span className="font-bold text-[#0A2540]">{e.product[language]}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* O/L Exam Key Points */}
            <section className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                <span>{UI_TEXT.info.examTips[language]}</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-amber-950/90">
                {organ.examTips[language].map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>

      {/* Bottom Prev / Next Organ Stepper */}
      {organ && (
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5">
          <button
            type="button"
            onClick={() => handleStepOrgan(-1)}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-white hover:text-[#0A2540]"
          >
            <ChevronLeft className="h-4 w-4" /> Prev Organ
          </button>
          <button
            type="button"
            onClick={() => handleStepOrgan(1)}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#0066CC] transition hover:bg-[#EBF4FF]"
          >
            Next Organ <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </aside>
  );
};

export default InfoPanel;
