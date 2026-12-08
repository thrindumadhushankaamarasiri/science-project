import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Atom,
  ChevronRight,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import LanguageSwitcher from './LanguageSwitcher';
import LessonSidebar, { getActiveLessonBreadcrumb } from './LessonSidebar';

export const NavBar: React.FC = () => {
  const language = useAppStore((s) => s.language);
  const activeSystem = useAppStore((s) => s.activeSystem);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const breadcrumb = useMemo(
    () => getActiveLessonBreadcrumb(location.pathname, activeSystem, language),
    [location.pathname, activeSystem, language]
  );

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (location.pathname !== '/' && value.trim().length > 0) {
      navigate('/');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Clearly Labeled Lessons Sidebar Button + Brand Logo + Optional Active Lesson Breadcrumb */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-extrabold text-[#0A2540] shadow-xs transition hover:border-[#0066CC]/40 hover:bg-[#EBF4FF] hover:text-[#0066CC] sm:text-sm"
              aria-label="Open lessons sidebar"
              aria-expanded={sidebarOpen}
            >
              <Menu className="h-4 w-4 shrink-0 text-[#0066CC]" />
              <span>
                {language === 'si' ? 'පාඩම්' : language === 'ta' ? 'பாடங்கள்' : 'Lessons'}
              </span>
            </button>

            <Link to="/" className="flex shrink-0 items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0066CC] text-white shadow-sm shadow-[#0066CC]/30">
                <Atom className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-extrabold tracking-tight text-[#0A2540] sm:text-base">
                  O/L Science <span className="text-[#0066CC]">3D</span>
                </div>
                <div className="hidden text-[10px] font-semibold uppercase tracking-wider text-slate-400 sm:block">
                  Anatomy Explorer • NIE
                </div>
              </div>
            </Link>

            {/* Subtle Current Lesson Breadcrumb Pill (clickable to switch lessons quickly) */}
            {breadcrumb && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="hidden min-w-0 max-w-[260px] items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs transition hover:border-[#0066CC]/40 hover:bg-[#EBF4FF] xl:inline-flex"
                title="Switch lesson"
              >
                <span className="shrink-0 font-bold text-slate-500">{breadcrumb.unitLabel}</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate font-extrabold text-[#0066CC]">
                  {breadcrumb.lessonLabel}
                </span>
              </button>
            )}
          </div>

          {/* Center: Clean Global Search Bar */}
          <div className="relative hidden max-w-md flex-1 md:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={
                language === 'si'
                  ? 'පද්ධති, අවයව, එන්සයිම සොයන්න...'
                  : language === 'ta'
                    ? 'தொகுதிகள், உறுப்புகள், நொதியங்களைத் தேடுங்கள்...'
                    : 'Search lessons, organs, enzymes (e.g. Alveoli, Villus, Stomach)...'
              }
              className="w-full rounded-full border border-slate-200 bg-[#F4F6F9] py-2 pl-10 pr-9 text-xs font-medium text-slate-800 placeholder:text-slate-400 transition focus:border-[#0066CC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066CC]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Right: Language Switcher */}
          <div className="flex shrink-0 items-center">
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      {/* Hidden-by-Default Slide-Out Curriculum Sidebar (mounted outside header so fixed backdrop spans full viewport) */}
      <LessonSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    </>
  );
};

export default NavBar;
