import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Activity, Atom, BookOpen, BrainCircuit, Compass, Microscope, Search, Waves, X } from 'lucide-react';
import { UI_TEXT } from '../../data/digestiveData';
import { PERISTALSIS_SECTION_TITLE, PERISTALSIS_SHORT_NAV } from '../../data/peristalsisData';
import { VILLUS_SECTION_TITLE, VILLUS_SHORT_NAV } from '../../data/villusData';
import { useAppStore } from '../../store/useAppStore';
import LanguageSwitcher from './LanguageSwitcher';

export const NavBar: React.FC = () => {
  const language = useAppStore((s) => s.language);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);

  const location = useLocation();
  const navigate = useNavigate();

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (location.pathname !== '/' && value.trim().length > 0) {
      navigate('/');
    }
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-[#EBF4FF] text-[#0066CC]'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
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

        {/* Global Search Bar (BioDigital Explore style) */}
        <div className="relative hidden max-w-md flex-1 md:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search systems, organs, enzymes (e.g. Stomach, Liver, Trachea)..."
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

        {/* Navigation + Language Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="flex items-center gap-1" aria-label="Main navigation">
            <NavLink to="/" end className={linkClass}>
              <Compass className="h-4 w-4" />
              <span className="hidden sm:inline">
                {language === 'en' ? 'Explore' : UI_TEXT.nav.home[language]}
              </span>
            </NavLink>
            <NavLink to="/viewer" className={linkClass}>
              <BookOpen className="h-4 w-4" />
              <span>{UI_TEXT.nav.viewer[language]}</span>
            </NavLink>
            <NavLink to="/swallowing" className={linkClass}>
              <Activity className="h-4 w-4" />
              <span className="hidden lg:inline">
                {language === 'si' ? 'අපිජිහ්විකාව 6.3' : language === 'ta' ? 'மூச்சுக்குழல் மூடி' : 'Epiglottis 6.3'}
              </span>
              <span className="lg:hidden">6.3</span>
            </NavLink>
            <NavLink
              to="/peristalsis"
              className={linkClass}
              title={PERISTALSIS_SECTION_TITLE[language]}
            >
              <Waves className="h-4 w-4" />
              <span className="hidden lg:inline">{PERISTALSIS_SHORT_NAV[language]}</span>
            </NavLink>
            <NavLink
              to="/villus"
              className={linkClass}
              title={VILLUS_SECTION_TITLE[language]}
            >
              <Microscope className="h-4 w-4" />
              <span className="hidden lg:inline">{VILLUS_SHORT_NAV[language]}</span>
            </NavLink>
            <NavLink to="/quiz" className={linkClass}>
              <BrainCircuit className="h-4 w-4" />
              <span>{UI_TEXT.nav.quiz[language]}</span>
            </NavLink>
          </nav>

          <div className="h-5 w-px bg-slate-200" />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
};

export default NavBar;
