import React from 'react';
import { useAppStore, type Language } from '../../store/useAppStore';

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'si', label: 'සිං' },
  { code: 'ta', label: 'த' },
];

export const LanguageSwitcher: React.FC = () => {
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);

  return (
    <div
      className="flex items-center rounded-lg border border-slate-200 bg-slate-100/90 p-0.5"
      role="group"
      aria-label="Language switcher"
    >
      {LANGUAGES.map((item) => {
        const active = language === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLanguage(item.code)}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
              active
                ? 'bg-[#0066CC] text-white shadow-sm'
                : 'text-slate-600 hover:bg-white hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
};

export default LanguageSwitcher;
