import { LANGUAGE_OPTIONS } from '../i18n/translations';
import type { Language } from '../types';

interface LanguageSwitcherProps {
  language: Language;
  onChange: (lang: Language) => void;
  ariaLabel: string;
  compact?: boolean;
}

export function LanguageSwitcher({
  language,
  onChange,
  ariaLabel,
  compact = false,
}: LanguageSwitcherProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center rounded-full bg-[#1f1621]/75 border border-white/10 p-0.5 shrink-0"
    >
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => onChange(opt.code)}
            aria-pressed={active}
            title={opt.label}
            className={`btn-tap whitespace-nowrap shrink-0 rounded-full font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e8d7] ${
              compact ? 'px-2.5 py-1 text-[11px] min-h-[30px]' : 'px-3.5 py-1.5 text-xs min-h-[34px]'
            } ${
              active
                ? 'bg-[#f5e8d7] text-[#2c2320] font-bold shadow-sm'
                : 'text-[#f5e8d7]/70 hover:text-[#f5e8d7]'
            }`}
          >
            {opt.short}
          </button>
        );
      })}
    </div>
  );
}
