import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Box,
  Brain,
  BrainCircuit,
  Droplets,
  FlaskConical,
  Heart,
  Search,
  Sparkles,
  Wind,
} from 'lucide-react';
import {
  ALVEOLI_LESSON_SUBTITLE,
  ALVEOLI_LESSON_TITLE,
} from '../data/alveoliData';
import {
  BELL_JAR_SECTION_TITLE,
  BELL_JAR_SUBTITLE,
} from '../data/bellJarData';
import {
  ALL_ORGANS_BY_SYSTEM,
  SYSTEMS_META,
} from '../data/digestiveData';
import {
  KIDNEY_LESSON_SUBTITLE,
  KIDNEY_LESSON_TITLE,
} from '../data/kidneyData';
import {
  PERISTALSIS_SECTION_TITLE,
  PERISTALSIS_SUBTITLE,
} from '../data/peristalsisData';
import {
  VILLUS_SECTION_TITLE,
  VILLUS_SUBTITLE,
} from '../data/villusData';
import { useAppStore, type BodySystemId } from '../store/useAppStore';
import { QUIZ_QUESTIONS } from '../data/quizData';

const TOTAL_CLICKABLE_ORGANS = Object.values(ALL_ORGANS_BY_SYSTEM).reduce(
  (sum, list) => sum + list.length,
  0
);

interface UpcomingCard {
  id: string;
  branch: 'biology' | 'chemistry' | 'physics';
  title: string;
  grade: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
  iconColor: string;
}

const UPCOMING_MODULES: UpcomingCard[] = [
  {
    id: 'circulatory',
    branch: 'biology',
    title: 'Blood Circulatory System & Heart',
    grade: 'Grade 11 • Unit 6',
    description:
      'Explore the 4 heart chambers, bicuspid & tricuspid valves, aorta, and double circulation pathway.',
    icon: Heart,
    tint: 'bg-rose-50',
    iconColor: 'text-rose-500',
  },
  {
    id: 'nervous',
    branch: 'biology',
    title: 'Nervous System & Human Brain',
    grade: 'Grade 11 • Unit 7',
    description:
      'Separate the cerebrum, cerebellum, medulla oblongata, spinal cord, and reflex arc pathways.',
    icon: Brain,
    tint: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
  },
  {
    id: 'chemistry-molecules',
    branch: 'chemistry',
    title: '3D Atomic & Molecular Structures',
    grade: 'Grade 10 & 11 • Chemistry',
    description:
      'Visualize covalent bonds, ionic crystal lattices (NaCl), and hydrocarbons in rotatable 3D.',
    icon: FlaskConical,
    tint: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
  {
    id: 'physics-motor',
    branch: 'physics',
    title: 'DC Electric Motor & Magnetic Fields',
    grade: 'Grade 11 • Physics',
    description:
      'Interactive 3D armature coil, split-ring commutator, and Fleming’s Left-Hand Rule demonstration.',
    icon: Atom,
    tint: 'bg-sky-50',
    iconColor: 'text-sky-600',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const language = useAppStore((s) => s.language);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const exploredOrgans = useAppStore((s) => s.exploredOrgans);
  const setActiveSystem = useAppStore((s) => s.setActiveSystem);
  const startJourney = useAppStore((s) => s.startJourney);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingLiveSystems = useMemo(() => {
    const ids: BodySystemId[] = ['digestive', 'respiratory', 'urinary'];
    return ids.filter((id) => {
      if (!normalizedQuery) return true;
      const meta = SYSTEMS_META[id];
      const organNames = ALL_ORGANS_BY_SYSTEM[id]
        .map((o) => `${o.name.en} ${o.name.si} ${o.name.ta}`)
        .join(' ');
      const haystack =
        `${meta.name.en} ${meta.name.si} ${meta.name.ta} ${meta.description.en} ${organNames}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const showSwallowingLab = useMemo(() => {
    if (!normalizedQuery) return true;
    return 'epiglottis swallowing reflex figure 6.3 breathing choking trachea oesophagus pharynx අපිජිහ්විකාව ආහාර ගිලීම'
      .includes(normalizedQuery) ||
      ['epiglottis', 'swallow', '6.3', 'pharynx', 'choking', 'breathing', 'trachea', 'oesophagus'].some(
        (kw) => kw.includes(normalizedQuery) || normalizedQuery.includes(kw)
      );
  }, [normalizedQuery]);

  const showPeristalsisLab = useMemo(() => {
    if (!normalizedQuery) return true;
    const haystack =
      'how food moves through the oesophagus by peristalsis bolus smooth muscle contraction relaxation stomach ක්‍රමාකුංචනය අන්නස්‍රෝතය ආහාර ගුලිය உணவுக்குழாய் பெரிஸ்டால்சிஸ்';
    return (
      haystack.includes(normalizedQuery) ||
      ['peristalsis', 'oesophagus', 'esophagus', 'bolus', 'muscle', 'contraction', 'wave', 'food'].some(
        (kw) => kw.includes(normalizedQuery) || normalizedQuery.includes(kw)
      )
    );
  }, [normalizedQuery]);

  const showVillusLab = useMemo(() => {
    if (!normalizedQuery) return true;
    const haystack =
      'structure of a villus in the small intestine villi microvilli lacteal blood capillaries epithelial cells absorption glucose fatty acids glycerol ක්ෂුද්‍රාන්ත්‍රයේ අංගුලිකාවක ව්‍යුහය පයෝලස රුධිර කේශනාලිකා சடைமுளை';
    return (
      haystack.includes(normalizedQuery) ||
      ['villus', 'villi', 'microvilli', 'lacteal', 'capillary', 'absorption', 'small intestine', 'fatty'].some(
        (kw) => kw.includes(normalizedQuery) || normalizedQuery.includes(kw)
      )
    );
  }, [normalizedQuery]);

  const showBellJarLab = useMemo(() => {
    if (!normalizedQuery) return true;
    const haystack =
      'human breathing ventilation using a bell jar lung model activity 6.1 diaphragm balloons y-tube trachea bronchi pressure inspiration expiration ඝණ්ටා සරාව වායු සංසරණය බැලූන් මහා ප්‍රාචීරය மணிச்சாடி சுவாசம்';
    return (
      haystack.includes(normalizedQuery) ||
      ['bell jar', 'breathing', 'ventilation', 'balloon', 'diaphragm', 'lung', '6.1', 'pressure', 'experiment'].some(
        (kw) => kw.includes(normalizedQuery) || normalizedQuery.includes(kw)
      )
    );
  }, [normalizedQuery]);

  const showAlveoliLab = useMemo(() => {
    if (!normalizedQuery) return true;
    const haystack =
      'gas exchange in alveoli alveolar sacs capillaries bronchiole cartilage rings oxygen o2 carbon dioxide co2 water vapour diffusion respiratory surface ගර්ත තුළ සිදුවන වායු හුවමාරුව වාතකෝෂ රුධිර කේශනාලිකා කාටිලේජ මුදු විසරණය ශ්වසන පෘෂ්ඨය சிற்றறைகள் வாயுப் பரிமாற்றம்';
    return (
      haystack.includes(normalizedQuery) ||
      ['alveoli', 'alveolus', 'gas exchange', 'diffusion', 'capillary', 'oxygen', 'co2', 'respiratory surface', 'bronchiole', 'cartilage'].some(
        (kw) => kw.includes(normalizedQuery) || normalizedQuery.includes(kw)
      )
    );
  }, [normalizedQuery]);

  const showKidneyLab = useMemo(() => {
    if (!normalizedQuery) return true;
    const haystack =
      'kidney longitudinal section nephron nephrons cortex medulla pyramid pyramids pelvis capsule bowman glomerulus glomerular filtration afferent efferent proximal distal loop of henle descending ascending collecting duct ureter 6.13 6.14 6.15 වෘක්කයක දික්කඩ වෘක්කාණු ප්‍රාවරය බාහිකය මජ්ජාව පිරමිඩ ශ්‍රෝණිය ගුච්ඡිකාව බෝමන් අභිවාහී අපවාහී සංවලිත සංග්‍රාහක சிறுநீரகம் நெப்ரோன்';
    return (
      haystack.includes(normalizedQuery) ||
      ['kidney', 'nephron', 'cortex', 'medulla', 'pyramid', 'pelvis', 'capsule', 'bowman', 'glomerulus', 'afferent', 'efferent', 'proximal', 'distal', 'henle', 'collecting', '6.13', '6.14', '6.15', 'excretory'].some(
        (kw) => kw.includes(normalizedQuery) || normalizedQuery.includes(kw)
      )
    );
  }, [normalizedQuery]);

  const matchingUpcoming = useMemo(() => {
    return UPCOMING_MODULES.filter((mod) => {
      if (!normalizedQuery) return true;
      return `${mod.title} ${mod.description} ${mod.grade}`
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const openSystem = (
    system: BodySystemId,
    route: '/viewer' | '/quiz' = '/viewer',
    organId: string | null = null
  ) => {
    setActiveSystem(system, organId);
    navigate(route);
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-6 sm:px-6">
      {/* Mobile Search Bar */}
      <div className="relative md:hidden">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search lessons, organs, enzymes..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-slate-800 shadow-sm focus:border-[#0066CC] focus:outline-none"
        />
      </div>

      {/* Clean Full-Width Explore Catalog */}
      <div className="min-w-0 space-y-8">
        {/* Clean Bright BioDigital Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-[#EBF4FF] via-white to-[#F0F9FF] p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#0066CC]/20 bg-white px-3 py-1 text-[11px] font-bold text-[#0066CC] shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Sri Lanka G.C.E. O/L Science • NIE Interactive 3D Platform
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2540] sm:text-3xl">
                Interactive 3D Human Body Explorer
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Click any 3D model below to rotate, separate individual organs, compare with 2D exam
                diagrams, and revise O/L definitions &amp; enzymes in{' '}
                <strong className="text-[#0A2540]">English, සිංහල, and தமிழ்</strong>.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openSystem('digestive', '/viewer')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0066CC] px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#0066CC]/30 transition hover:bg-[#0052A3]"
                >
                  <BookOpen className="h-4 w-4" />
                  Launch Digestive System 3D
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    startJourney();
                    navigate('/viewer');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
                >
                  Watch Food Journey (Step-by-Step)
                </button>
                <button
                  type="button"
                  onClick={() => openSystem('respiratory', '/viewer')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-[#0066CC] hover:text-[#0066CC]"
                >
                  Explore Respiratory System 3D
                </button>
                <button
                  type="button"
                  onClick={() => openSystem('urinary', '/viewer')}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-2.5 text-xs font-bold text-amber-800 transition hover:border-amber-500 hover:bg-amber-50"
                >
                  Explore Excretory System 3D
                </button>
                <button
                  type="button"
                  onClick={() => openSystem('digestive', '/quiz')}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0066CC]/25 bg-white px-5 py-2.5 text-xs font-bold text-[#0066CC] transition hover:bg-[#0066CC] hover:text-white"
                >
                  <BrainCircuit className="h-4 w-4" />
                  Practice 3D Quiz
                </button>
              </div>
            </div>

            {/* Clean Visual Stats Badge */}
            <div className="hidden shrink-0 grid-cols-2 gap-2.5 xl:grid">
              <div className="rounded-xl border border-slate-200/80 bg-white/90 px-4 py-3 text-center shadow-sm">
                <div className="text-xl font-extrabold text-[#0066CC]">{TOTAL_CLICKABLE_ORGANS}</div>
                <div className="text-[11px] font-semibold text-slate-500">Clickable Organs</div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white/90 px-4 py-3 text-center shadow-sm">
                <div className="text-xl font-extrabold text-emerald-600">3</div>
                <div className="text-[11px] font-semibold text-slate-500">EN • සිං • த</div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white/90 px-4 py-3 text-center shadow-sm">
                <div className="text-xl font-extrabold text-amber-600">{QUIZ_QUESTIONS.length}</div>
                <div className="text-[11px] font-semibold text-slate-500">3D Quiz Qs</div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white/90 px-4 py-3 text-center shadow-sm">
                <div className="text-xl font-extrabold text-indigo-600">100%</div>
                <div className="text-[11px] font-semibold text-slate-500">Free &amp; O/L</div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Interactive 3D Systems Grid (BioDigital Explore Cards) */}
        {(matchingLiveSystems.length > 0 || showSwallowingLab || showPeristalsisLab || showVillusLab || showBellJarLab || showAlveoliLab || showKidneyLab) && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#0A2540]">
                  Interactive 3D Body Systems &amp; Mechanism Labs
                </h2>
                <p className="text-xs text-slate-500">
                  Real Z-Anatomy &amp; dynamic 3D models ready to click, explode, and animate in your browser
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                {matchingLiveSystems.length +
                  (showSwallowingLab ? 1 : 0) +
                  (showPeristalsisLab ? 1 : 0) +
                  (showVillusLab ? 1 : 0) +
                  (showBellJarLab ? 1 : 0) +
                  (showAlveoliLab ? 1 : 0) +
                  (showKidneyLab ? 1 : 0)}{' '}
                Live 3D Labs
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {matchingLiveSystems.map((sysId) => {
                const sys = SYSTEMS_META[sysId];
                const organCount = ALL_ORGANS_BY_SYSTEM[sysId].length;
                const exploredCount = exploredOrgans[sysId]?.length ?? 0;

                return (
                  <article
                    key={sysId}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0066CC]/40 hover:shadow-lg"
                  >
                    {/* Bright Studio Thumbnail Preview */}
                    <div
                      onClick={() => openSystem(sysId, '/viewer')}
                      className="relative flex h-56 cursor-pointer items-center justify-center overflow-hidden border-b border-slate-100 bg-gradient-to-b from-[#F8FAFC] to-[#EEF3F9] p-4"
                    >
                      <img
                        src={sys.diagramPath}
                        alt={sys.name.en}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />

                      <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-[#0066CC] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                        <Box className="h-3 w-3" /> Interactive 3D
                      </span>

                      <span className="absolute right-3.5 top-3.5 rounded-full border border-slate-200 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm">
                        {exploredCount}/{organCount} Studied
                      </span>

                      {/* Hover Launch Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-[#0A2540]/0 opacity-0 transition-all duration-200 group-hover:bg-[#0A2540]/15 group-hover:opacity-100">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0066CC] px-4 py-2 text-xs font-bold text-white shadow-lg">
                          Launch 3D Model <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>

                    {/* Card Metadata & Actions */}
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#0066CC]">
                          {sys.gradeTag}
                        </div>
                        <h3 className="mt-1 text-lg font-extrabold text-[#0A2540]">
                          {sys.name[language]}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {sys.description[language]}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={() => openSystem(sysId, '/viewer')}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0066CC] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0052A3]"
                        >
                          Explore in 3D <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openSystem(sysId, '/quiz')}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-[#0066CC] hover:bg-[#EBF4FF] hover:text-[#0066CC]"
                        >
                          <BrainCircuit className="h-3.5 w-3.5" />
                          3D Quiz
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Standalone Section: Figure 6.3 Epiglottis & Swallowing Reflex 3D Lab */}
              {showSwallowingLab && (
                <Link
                  to="/swallowing"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0066CC]/50 hover:shadow-lg"
                >
                  <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-slate-100 bg-gradient-to-b from-[#FFFBEB] to-[#F8FAFC] p-4">
                    <img
                      src="/diagrams/swallowing-diagram.svg"
                      alt="Figure 6.3 Epiglottis and Swallowing Mechanism"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                      <Box className="h-3 w-3" /> Fig 6.3 • 3D Animation
                    </span>
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0A2540]/0 opacity-0 transition-all duration-200 group-hover:bg-[#0A2540]/15 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0066CC] px-4 py-2 text-xs font-bold text-white shadow-lg">
                        Open Swallowing Lab <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                        Grade 11 • Textbook Fig. 6.3
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold text-[#0A2540] group-hover:text-[#0066CC]">
                        {language === 'si'
                          ? 'අපිජිහ්විකාව සහ ආහාර ගිලීම (6.3)'
                          : language === 'ta'
                            ? 'மூச்சுக்குழல் மூடி & விழுங்குதல் (6.3)'
                            : 'Epiglottis & Swallowing Reflex'}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {language === 'si'
                          ? 'ශ්වසනයේදී හා ආහාර ගිලීමේදී අපිජිහ්විකාව ක්‍රියාත්මක වන ආකාරය 3D හරස්කඩකින් බලන්න.'
                          : language === 'ta'
                            ? 'சுவாசிக்கும்போதும் விழுங்கும்போதும் மூச்சுக்குழல் மூடி செயற்படும் விதத்தை 3D இல் பாருங்கள்.'
                            : 'Watch the 3D epiglottis fold down over the trachea as food enters the oesophagus — plus Breathing & Choking safety modes.'}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                      <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0066CC] px-4 py-2 text-xs font-bold text-white transition group-hover:bg-[#0052A3]">
                        Launch Fig. 6.3 3D Lab <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              )}

              {/* Standalone Section: How food moves through the oesophagus by peristalsis */}
              {showPeristalsisLab && (
                <Link
                  to="/peristalsis"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0066CC]/50 hover:shadow-lg"
                >
                  <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-slate-100 bg-gradient-to-b from-[#FFF5F5] to-[#F8FAFC] p-4">
                    <img
                      src="/diagrams/peristalsis-diagram.svg"
                      alt={PERISTALSIS_SECTION_TITLE.en}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                      <Box className="h-3 w-3" /> 3D Cutaway Wave
                    </span>
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0A2540]/0 opacity-0 transition-all duration-200 group-hover:bg-[#0A2540]/15 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0066CC] px-4 py-2 text-xs font-bold text-white shadow-lg">
                        Open Peristalsis 3D Lab <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                        Grade 11 • Oesophagus Mechanism
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold leading-snug text-[#0A2540] group-hover:text-[#0066CC]">
                        {PERISTALSIS_SECTION_TITLE[language]}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {PERISTALSIS_SUBTITLE[language]}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                      <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0066CC] px-4 py-2 text-xs font-bold text-white transition group-hover:bg-[#0052A3]">
                        Launch Peristalsis 3D Lab <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              )}

              {/* Standalone Section: Structure of a villus in the small intestine */}
              {showVillusLab && (
                <Link
                  to="/villus"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0066CC]/50 hover:shadow-lg"
                >
                  <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-slate-100 bg-gradient-to-b from-[#ECFDF5] to-[#F8FAFC] p-4">
                    <img
                      src="/diagrams/villus-diagram.svg"
                      alt={VILLUS_SECTION_TITLE.en}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                      <Box className="h-3 w-3" /> 3D Micro Cutaway
                    </span>
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0A2540]/0 opacity-0 transition-all duration-200 group-hover:bg-[#0A2540]/15 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0066CC] px-4 py-2 text-xs font-bold text-white shadow-lg">
                        Open Villus 3D Lab <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                        Grade 11 • Small Intestine Absorption
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold leading-snug text-[#0A2540] group-hover:text-[#0066CC]">
                        {VILLUS_SECTION_TITLE[language]}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {VILLUS_SUBTITLE[language]}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                      <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0066CC] px-4 py-2 text-xs font-bold text-white transition group-hover:bg-[#0052A3]">
                        Launch Villus 3D Lab <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              )}

              {/* Standalone Section: Human Breathing (Ventilation) Using a Bell Jar Lung Model */}
              {showBellJarLab && (
                <Link
                  to="/bell-jar"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0066CC]/50 hover:shadow-lg"
                >
                  <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-slate-100 bg-gradient-to-b from-[#F0F9FF] to-[#F8FAFC] p-4">
                    <img
                      src="/diagrams/bell-jar-diagram.svg"
                      alt={BELL_JAR_SECTION_TITLE.en}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-sky-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                      <FlaskConical className="h-3 w-3" /> 3D Virtual Practical
                    </span>
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0A2540]/0 opacity-0 transition-all duration-200 group-hover:bg-[#0A2540]/15 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0066CC] px-4 py-2 text-xs font-bold text-white shadow-lg">
                        Try Virtual Bell Jar Lab <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                        Grade 11 • Hands-On 3D Experiment
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold leading-snug text-[#0A2540] group-hover:text-[#0066CC]">
                        {BELL_JAR_SECTION_TITLE[language]}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {BELL_JAR_SUBTITLE[language]}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                      <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0066CC] px-4 py-2 text-xs font-bold text-white transition group-hover:bg-[#0052A3]">
                        Launch Virtual Bell Jar Lab <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              )}

              {/* Unified 2-Section Lesson: Gas Exchange in Alveoli */}
              {showAlveoliLab && (
                <Link
                  to="/alveoli"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0066CC]/50 hover:shadow-lg"
                >
                  <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-slate-100 bg-gradient-to-b from-[#EEF2FF] to-[#F8FAFC] p-4">
                    <img
                      src="/diagrams/alveolus-exchange-diagram.svg"
                      alt={ALVEOLI_LESSON_TITLE.en}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                      <Wind className="h-3 w-3" /> 2-in-1 3D Lesson
                    </span>
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0A2540]/0 opacity-0 transition-all duration-200 group-hover:bg-[#0A2540]/15 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0066CC] px-4 py-2 text-xs font-bold text-white shadow-lg">
                        Open Alveoli 3D Lesson <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                        Grade 11 • 2 Selectable 3D Sections
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold leading-snug text-[#0A2540] group-hover:text-[#0066CC]">
                        {ALVEOLI_LESSON_TITLE[language]}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {ALVEOLI_LESSON_SUBTITLE[language]}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                      <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0066CC] px-4 py-2 text-xs font-bold text-white transition group-hover:bg-[#0052A3]">
                        Launch Alveoli 3D Lesson <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              )}

              {/* Unified 2-Section Lesson: Kidney Longitudinal Section & Nephrons (Fig. 6.13 & 6.14) */}
              {showKidneyLab && (
                <Link
                  to="/kidney"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0066CC]/50 hover:shadow-lg"
                >
                  <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-slate-100 bg-gradient-to-b from-[#FFF1F2] to-[#F8FAFC] p-4">
                    <img
                      src="/diagrams/kidney-section-diagram.svg"
                      alt={KIDNEY_LESSON_TITLE.en}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                      <Droplets className="h-3 w-3" /> Fig 6.13–6.15 • 3-in-1
                    </span>
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0A2540]/0 opacity-0 transition-all duration-200 group-hover:bg-[#0A2540]/15 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0066CC] px-4 py-2 text-xs font-bold text-white shadow-lg">
                        Open Kidney &amp; Nephrons Lab <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                        Grade 11 • 3 Selectable 3D Sections
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold leading-snug text-[#0A2540] group-hover:text-[#0066CC]">
                        {KIDNEY_LESSON_TITLE[language]}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {KIDNEY_LESSON_SUBTITLE[language]}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                      <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0066CC] px-4 py-2 text-xs font-bold text-white transition group-hover:bg-[#0052A3]">
                        Launch Kidney 3D Lesson <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              )}
            </div>
          </section>
        )}

        {/* Upcoming O/L Curriculum Modules */}
        {matchingUpcoming.length > 0 && (
          <section className="pb-6">
            <div className="mb-4">
              <h2 className="text-lg font-extrabold text-[#0A2540]">
                Upcoming O/L Science Modules
              </h2>
              <p className="text-xs text-slate-500">
                Additional Biology, Chemistry, and Physics 3D modules planned for the library
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {matchingUpcoming.map((mod) => (
                <div
                  key={mod.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white/80 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${mod.tint}`}>
                        <mod.icon className={`h-5 w-5 ${mod.iconColor}`} />
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        Coming Soon
                      </span>
                    </div>
                    <div className="mt-3 text-[11px] font-semibold text-slate-400">{mod.grade}</div>
                    <h3 className="mt-0.5 text-sm font-bold text-[#0A2540]">{mod.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                      {mod.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empty Search State */}
        {matchingLiveSystems.length === 0 &&
          !showSwallowingLab &&
          !showPeristalsisLab &&
          !showVillusLab &&
          !showBellJarLab &&
          !showAlveoliLab &&
          !showKidneyLab &&
          matchingUpcoming.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <p className="text-sm font-bold text-[#0A2540]">
                No models or organs matched &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try searching for Stomach, Liver, Pancreas, Gall Bladder, Trachea, or Lungs.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 rounded-xl bg-[#0066CC] px-4 py-2 text-xs font-bold text-white hover:bg-[#0052A3]"
              >
                Clear Search
              </button>
            </div>
          )}
      </div>
    </div>
  );
};

export default HomePage;
