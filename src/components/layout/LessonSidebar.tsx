import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Atom,
  BookOpen,
  BrainCircuit,
  ChevronDown,
  ChevronRight,
  Compass,
  Droplets,
  FlaskConical,
  Microscope,
  Sparkles,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import { ALVEOLI_LESSON_TITLE } from '../../data/alveoliData';
import { BELL_JAR_SECTION_TITLE } from '../../data/bellJarData';
import { SYSTEMS_META, UI_TEXT, type LocalizedText } from '../../data/digestiveData';
import { KIDNEY_LESSON_TITLE } from '../../data/kidneyData';
import { PERISTALSIS_SECTION_TITLE } from '../../data/peristalsisData';
import { VILLUS_SECTION_TITLE } from '../../data/villusData';
import { useAppStore, type BodySystemId, type Language } from '../../store/useAppStore';

export type CurriculumUnitId = 'digestive' | 'respiratory' | 'excretory';

interface LessonNavItem {
  id: string;
  route: string;
  system?: BodySystemId;
  title: LocalizedText;
  tag: LocalizedText;
  tagClass: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
}

interface CurriculumUnit {
  id: CurriculumUnitId;
  title: LocalizedText;
  shortTitle: LocalizedText;
  gradeHint: LocalizedText;
  accentDot: string;
  items: LessonNavItem[];
}

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  {
    id: 'digestive',
    title: {
      en: 'Human Digestive System',
      si: 'ආහාර ජීර්ණ පද්ධතිය',
      ta: 'மனித சமிபாட்டுத் தொகுதி',
    },
    shortTitle: {
      en: 'Digestive',
      si: 'ආහාර ජීර්ණය',
      ta: 'சமிபாடு',
    },
    gradeHint: {
      en: 'Grade 11 • Unit 6',
      si: '11 ශ්‍රේණිය • 6 ඒකකය',
      ta: 'தரம் 11 • அலகு 6',
    },
    accentDot: 'bg-rose-500',
    items: [
      {
        id: 'digestive-3d',
        route: '/viewer',
        system: 'digestive',
        title: SYSTEMS_META.digestive.name,
        tag: { en: '3D System', si: '3D පද්ධතිය', ta: '3D தொகுதி' },
        tagClass: 'bg-blue-50 text-[#0066CC]',
        icon: BookOpen,
        iconBg: 'bg-blue-50 text-[#0066CC]',
      },
      {
        id: 'swallowing',
        route: '/swallowing',
        title: {
          en: 'Epiglottis & Swallowing Reflex',
          si: 'අපිජිහ්විකාව හා ආහාර ගිලීම',
          ta: 'மூச்சுக்குழல் மூடி & விழுங்குதல்',
        },
        tag: { en: 'Mechanism', si: 'ක්‍රියාවලිය', ta: 'செயல்முறை' },
        tagClass: 'bg-amber-50 text-amber-700',
        icon: Activity,
        iconBg: 'bg-amber-50 text-amber-600',
      },
      {
        id: 'peristalsis',
        route: '/peristalsis',
        title: PERISTALSIS_SECTION_TITLE,
        tag: { en: 'Mechanism', si: 'ක්‍රියාවලිය', ta: 'செயல்முறை' },
        tagClass: 'bg-rose-50 text-rose-700',
        icon: Waves,
        iconBg: 'bg-rose-50 text-rose-600',
      },
      {
        id: 'villus',
        route: '/villus',
        title: VILLUS_SECTION_TITLE,
        tag: { en: '3D Micro', si: 'ක්ෂුද්‍ර 3D', ta: 'நுண் 3D' },
        tagClass: 'bg-emerald-50 text-emerald-700',
        icon: Microscope,
        iconBg: 'bg-emerald-50 text-emerald-600',
      },
    ],
  },
  {
    id: 'respiratory',
    title: {
      en: 'Human Respiratory System',
      si: 'ශ්වසන පද්ධතිය',
      ta: 'மனித சுவாசத் தொகுதி',
    },
    shortTitle: {
      en: 'Respiratory',
      si: 'ශ්වසන පද්ධතිය',
      ta: 'சுவாசம்',
    },
    gradeHint: {
      en: 'Grade 11 • Unit 6',
      si: '11 ශ්‍රේණිය • 6 ඒකකය',
      ta: 'தரம் 11 • அலகு 6',
    },
    accentDot: 'bg-sky-500',
    items: [
      {
        id: 'respiratory-3d',
        route: '/viewer',
        system: 'respiratory',
        title: SYSTEMS_META.respiratory.name,
        tag: { en: '3D System', si: '3D පද්ධතිය', ta: '3D தொகுதி' },
        tagClass: 'bg-sky-50 text-sky-700',
        icon: BookOpen,
        iconBg: 'bg-sky-50 text-sky-600',
      },
      {
        id: 'bell-jar',
        route: '/bell-jar',
        title: BELL_JAR_SECTION_TITLE,
        tag: { en: 'Virtual Lab', si: 'ප්‍රායෝගික 3D', ta: 'மெய்நிகர் Lab' },
        tagClass: 'bg-cyan-50 text-cyan-700',
        icon: FlaskConical,
        iconBg: 'bg-cyan-50 text-cyan-600',
      },
      {
        id: 'alveoli',
        route: '/alveoli',
        title: ALVEOLI_LESSON_TITLE,
        tag: { en: '2-in-1 3D', si: 'කොටස් 2ක්', ta: '2-in-1 3D' },
        tagClass: 'bg-indigo-50 text-indigo-700',
        icon: Wind,
        iconBg: 'bg-indigo-50 text-indigo-600',
      },
    ],
  },
  {
    id: 'excretory',
    title: {
      en: 'Human Excretory System',
      si: 'බහිස්ස්‍රාවී පද්ධතිය',
      ta: 'மனித வெளியேற்றத் தொகுதி',
    },
    shortTitle: {
      en: 'Excretory',
      si: 'බහිස්ස්‍රාවය',
      ta: 'வெளியேற்றம்',
    },
    gradeHint: {
      en: 'Grade 11 • Unit 6',
      si: '11 ශ්‍රේණිය • 6 ඒකකය',
      ta: 'தரம் 11 • அலகு 6',
    },
    accentDot: 'bg-amber-500',
    items: [
      {
        id: 'urinary-3d',
        route: '/viewer',
        system: 'urinary',
        title: SYSTEMS_META.urinary.name,
        tag: { en: '3D System • Fig 6.12', si: '3D පද්ධතිය • 6.12', ta: '3D தொகுதி • 6.12' },
        tagClass: 'bg-amber-50 text-amber-700',
        icon: Droplets,
        iconBg: 'bg-amber-50 text-amber-600',
      },
      {
        id: 'kidney-nephrons',
        route: '/kidney',
        title: KIDNEY_LESSON_TITLE,
        tag: { en: '3-in-1 3D • 6.13–6.15', si: 'කොටස් 3ක් • 6.13–6.15', ta: '3-in-1 3D • 6.13–6.15' },
        tagClass: 'bg-rose-50 text-rose-700',
        icon: Microscope,
        iconBg: 'bg-rose-50 text-rose-600',
      },
    ],
  },
];

export function detectActiveUnit(
  pathname: string,
  activeSystem: BodySystemId
): CurriculumUnitId {
  if (pathname === '/bell-jar' || pathname === '/alveoli') return 'respiratory';
  if (pathname === '/kidney') return 'excretory';
  if (pathname === '/viewer' && activeSystem === 'respiratory') return 'respiratory';
  if (pathname === '/viewer' && activeSystem === 'urinary') return 'excretory';
  return 'digestive';
}

export function getActiveLessonBreadcrumb(
  pathname: string,
  activeSystem: BodySystemId,
  language: Language
): { unitLabel: string; lessonLabel: string } | null {
  for (const unit of CURRICULUM_UNITS) {
    for (const item of unit.items) {
      const matchesRoute = item.route === pathname;
      const matchesSystem = item.system ? item.system === activeSystem : true;
      if (matchesRoute && matchesSystem) {
        return {
          unitLabel: unit.shortTitle[language],
          lessonLabel: item.title[language],
        };
      }
    }
  }
  return null;
}

interface LessonSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LessonSidebar: React.FC<LessonSidebarProps> = ({ isOpen, onClose }) => {
  const language = useAppStore((s) => s.language);
  const activeSystem = useAppStore((s) => s.activeSystem);
  const setActiveSystem = useAppStore((s) => s.setActiveSystem);

  const location = useLocation();
  const navigate = useNavigate();

  const [expandedUnit, setExpandedUnit] = useState<CurriculumUnitId | null>('digestive');

  // Whenever the sidebar opens, auto-expand ONLY the unit the student is currently studying
  useEffect(() => {
    if (isOpen) {
      setExpandedUnit(detectActiveUnit(location.pathname, activeSystem));
    }
  }, [isOpen, location.pathname, activeSystem]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const isItemActive = (item: LessonNavItem) => {
    if (location.pathname !== item.route) return false;
    if (item.system) return activeSystem === item.system;
    return true;
  };

  const handleOpenLesson = (item: LessonNavItem) => {
    if (item.system) {
      setActiveSystem(item.system);
    }
    navigate(item.route);
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Dimmed Backdrop (click anywhere outside to close cleanly) */}
      <div
        className="absolute inset-0 bg-[#0A2540]/35 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Slide-In Left Curriculum Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Lesson Navigation"
        className={`relative flex h-full w-[328px] max-w-[88vw] flex-col border-r border-slate-200 bg-white shadow-2xl transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-[#F8FAFC] to-[#EBF4FF]/60 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0066CC] text-white shadow-sm shadow-[#0066CC]/30">
              <Atom className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-extrabold text-[#0A2540]">
                {language === 'si'
                  ? '3D විද්‍යා පාඩම්'
                  : language === 'ta'
                    ? '3D அறிவியல் பாடங்கள்'
                    : 'O/L Science Lessons'}
              </div>
              <div className="text-[10.5px] font-semibold text-slate-500">
                {language === 'si'
                  ? 'අවශ්‍ය ඒකකය තෝරා පාඩමට පිවිසෙන්න'
                  : language === 'ta'
                    ? 'அலகைத் தேர்ந்தெடுத்து பாடத்திற்குச் செல்லவும்'
                    : 'Choose a unit to explore in 3D'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close lessons menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Navigation Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-3.5 py-4">
          {/* Explore Home Shortcut */}
          <button
            type="button"
            onClick={() => {
              navigate('/');
              onClose();
            }}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
              location.pathname === '/'
                ? 'bg-[#EBF4FF] text-[#0066CC] ring-1 ring-[#0066CC]/25'
                : 'border border-slate-200 bg-slate-50/70 text-slate-700 hover:border-[#0066CC]/30 hover:bg-[#EBF4FF]/50 hover:text-[#0066CC]'
            }`}
          >
            <Compass className="h-4 w-4 shrink-0" />
            <span className="flex-1">
              {language === 'en' ? 'Explore All Lessons (Home)' : UI_TEXT.nav.home[language]}
            </span>
          </button>

          {/* Collapsible O/L Textbook Units */}
          <div className="space-y-2.5">
            <div className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {language === 'si'
                ? '11 ශ්‍රේණිය • ජීව විද්‍යා ඒකක'
                : language === 'ta'
                  ? 'தரம் 11 • உயிரியல் அலகுகள்'
                  : 'Grade 11 • Biology Units'}
            </div>

            {CURRICULUM_UNITS.map((unit) => {
              const isExpanded = expandedUnit === unit.id;
              const unitHasActiveLesson = unit.items.some((it) => isItemActive(it));

              return (
                <div
                  key={unit.id}
                  className={`overflow-hidden rounded-2xl border transition ${
                    unitHasActiveLesson
                      ? 'border-[#0066CC]/30 bg-white shadow-sm'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  {/* Collapsible Unit Accordion Header */}
                  <button
                    type="button"
                    onClick={() => setExpandedUnit((cur) => (cur === unit.id ? null : unit.id))}
                    className={`flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left transition ${
                      isExpanded ? 'bg-slate-50/90' : 'hover:bg-slate-50'
                    }`}
                    aria-expanded={isExpanded}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${unit.accentDot}`} />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-extrabold text-[#0A2540]">
                          {unit.title[language]}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-400">
                          {unit.gradeHint[language]} • {unit.items.length}{' '}
                          {language === 'si'
                            ? 'පාඩම්'
                            : language === 'ta'
                              ? 'பாடங்கள்'
                              : unit.items.length === 1
                                ? 'lesson'
                                : 'lessons'}
                        </div>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#0066CC]" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>

                  {/* Expanded Unit Lesson List */}
                  {isExpanded && (
                    <div className="space-y-1 border-t border-slate-100 p-2">
                      {unit.items.map((item) => {
                        const active = isItemActive(item);
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleOpenLesson(item)}
                            className={`group flex w-full items-start gap-2.5 rounded-xl p-2 text-left transition ${
                              active
                                ? 'bg-[#EBF4FF] text-[#0066CC] ring-1 ring-[#0066CC]/25'
                                : 'text-slate-700 hover:bg-slate-50 hover:text-[#0A2540]'
                            }`}
                          >
                            <div
                              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                active ? 'bg-[#0066CC] text-white shadow-sm' : item.iconBg
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold leading-snug">
                                {item.title[language]}
                              </div>
                              <div className="mt-1 flex items-center gap-1.5">
                                <span
                                  className={`inline-block rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${
                                    active ? 'bg-white text-[#0066CC]' : item.tagClass
                                  }`}
                                >
                                  {item.tag[language]}
                                </span>
                                {active && (
                                  <span className="text-[9.5px] font-bold text-[#0066CC]">
                                    • Viewing now
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Practice & Assessment Section */}
          <div className="space-y-2 pt-1">
            <div className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {language === 'si'
                ? 'පුහුණුව හා පරීක්ෂණය'
                : language === 'ta'
                  ? 'பயிற்சி & வினாடி வினா'
                  : 'Practice & Revision'}
            </div>
            <button
              type="button"
              onClick={() => {
                navigate('/quiz');
                onClose();
              }}
              className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                location.pathname === '/quiz'
                  ? 'border-[#0066CC] bg-[#EBF4FF] text-[#0066CC]'
                  : 'border-indigo-200 bg-gradient-to-r from-indigo-50/70 to-sky-50/60 text-[#0A2540] hover:border-[#0066CC]/50'
              }`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0066CC] text-white shadow-sm">
                <BrainCircuit className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-extrabold">{UI_TEXT.nav.quiz[language]}</div>
                <div className="text-[10.5px] font-medium text-slate-500">
                  {language === 'si'
                    ? '3D අවයව හඳුනාගැනීමේ O/L ප්‍රශ්න'
                    : language === 'ta'
                      ? '3D உறுப்புகளை அடையாளம் காணும் வினாக்கள்'
                      : 'Identify organs directly on 3D models'}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Clean Footer Hint */}
        <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-2.5 text-[10.5px] font-medium text-slate-500">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0066CC]" />
            <span>
              {language === 'si'
                ? 'තවත් O/L ජීව, රසායන හා භෞතික විද්‍යා පාඩම් ළඟදීම'
                : language === 'ta'
                  ? 'மேலும் O/L உயிரியல், இரசாயனவியல், பௌதிகவியல் பாடங்கள் விரைவில்'
                  : 'Heart, Brain, Chemistry & Physics units coming soon'}
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default LessonSidebar;
