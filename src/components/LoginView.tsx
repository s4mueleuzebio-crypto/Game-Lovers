import { useState, type FormEvent } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Eye, EyeOff, Lock, ShieldAlert, ArrowRight, Loader2 } from 'lucide-react';
import { auth } from '../lib/firebase';
import { LanguageSwitcher } from './LanguageSwitcher';
import type { Language } from '../types';
import type { Translations } from '../i18n/translations';

interface LoginViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: Translations;
  unauthorizedEmail: string | null;
  onClearUnauthorized: () => void;
}

export function LoginView({
  language,
  onLanguageChange,
  t,
  unauthorizedEmail,
  onClearUnauthorized,
}: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    onClearUnauthorized();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage(t.invalidCredentials);
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found' ||
        code === 'auth/invalid-email'
      ) {
        setErrorMessage(t.invalidCredentials);
      } else if (code === 'auth/too-many-requests') {
        setErrorMessage(t.tooManyAttempts);
      } else if (code === 'auth/network-request-failed') {
        setErrorMessage(t.networkError);
      } else {
        setErrorMessage(t.genericAuthError);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full px-5 py-4 flex items-center justify-between max-w-5xl mx-auto">
        <span className="font-display text-lg font-bold tracking-tight text-[#f5e8d7] whitespace-nowrap shrink-0">
          {t.appName}
        </span>
        <LanguageSwitcher
          language={language}
          onChange={onLanguageChange}
          ariaLabel={t.languageLabel}
          compact
        />
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-8">
        <div className="w-full max-w-md">
          <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl animate-surface-in">
            {/* Melissa Bee & Samuel Panda paired badges */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center -space-x-2">
                <div className="w-11 h-11 rounded-2xl bg-[#f9a8c3] text-2xl flex items-center justify-center shadow-md border-2 border-[#261b29]">
                  🐝
                </div>
                <div className="w-11 h-11 rounded-2xl bg-[#f5e8d7] text-2xl flex items-center justify-center shadow-md border-2 border-[#261b29]">
                  🐼
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f5e8d7]/65">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.privatePortal}</span>
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#f5e8d7]">
              {t.loginTitle}
            </h1>
            <p className="mt-1.5 text-sm text-[#f5e8d7]/75 leading-relaxed">
              {t.loginSubtitle}
            </p>

            {unauthorizedEmail && (
              <div
                role="alert"
                className="mt-5 rounded-2xl bg-rose-500/15 border border-rose-400/35 p-4 text-rose-100"
              >
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="h-5 w-5 mt-0.5 shrink-0 text-rose-300" aria-hidden="true" />
                  <div className="text-sm leading-relaxed">
                    <p className="font-bold text-rose-100">{t.unauthorizedTitle}</p>
                    <p className="mt-1 text-rose-100/85">{t.unauthorizedBody}</p>
                    <p className="mt-1.5 text-xs font-semibold text-rose-200 break-all">
                      {unauthorizedEmail}
                    </p>
                    <p className="mt-1 text-xs text-rose-200/75">{t.unauthorizedHint}</p>
                  </div>
                </div>
              </div>
            )}

            {errorMessage && !unauthorizedEmail && (
              <div
                role="alert"
                className="mt-5 rounded-2xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-sm text-rose-100 font-medium"
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-semibold text-[#f5e8d7] mb-1.5"
                >
                  {t.emailLabel}
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={t.emailPlaceholder}
                  className="w-full min-h-[46px] rounded-xl border border-white/15 bg-[#1f1621]/80 px-3.5 text-sm text-[#f5e8d7] placeholder:text-[#f5e8d7]/35 focus:border-[#f9a8c3] focus:outline-none focus:ring-2 focus:ring-[#f9a8c3]/25 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-[#f5e8d7] mb-1.5"
                >
                  {t.passwordLabel}
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder={t.passwordPlaceholder}
                    className="w-full min-h-[46px] rounded-xl border border-white/15 bg-[#1f1621]/80 pl-3.5 pr-12 text-sm text-[#f5e8d7] placeholder:text-[#f5e8d7]/35 focus:border-[#f9a8c3] focus:outline-none focus:ring-2 focus:ring-[#f9a8c3]/25 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.hidePassword : t.showPassword}
                    className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#f5e8d7]/60 hover:text-[#f5e8d7] hover:bg-white/10 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-tap w-full min-h-[48px] mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#f5e8d7] px-5 py-3 text-sm font-bold text-[#2c2320] hover:bg-[#efe0cb] disabled:opacity-60 disabled:cursor-not-allowed shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f9a8c3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#261b29]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{t.signingIn}</span>
                  </>
                ) : (
                  <>
                    <span>{t.signIn}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 pt-5 border-t border-white/10 text-xs text-[#f5e8d7]/55 text-center leading-relaxed">
              {t.privateNotice}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
