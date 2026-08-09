import React, { useMemo, useRef, useState } from 'react';
import BrandLogo from './BrandLogo';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';

const initialLogin = {
  email: '',
  password: '',
};

const initialRegister = {
  fullName: '',
  email: '',
  countryCode: '+966',
  phone: '',
  password: '',
  confirmPassword: '',
  terms: false,
};

export default function AuthPage({
  mode = 'login',
  onNavigateToMarketplace,
  onNavigateToLogin,
  onNavigateToRegister,
  onNavigateToForgotPassword,
  onAuthenticated,
}) {
  const isRegister = mode === 'register';
  const [login, setLogin] = useState(initialLogin);
  const [register, setRegister] = useState(initialRegister);
  const [touched, setTouched] = useState({});
  const [submitState, setSubmitState] = useState('idle');
  const [formError, setFormError] = useState(() => {
    if (mode !== 'login' || window.localStorage.getItem('greenticket-auth-session-expired-v1') !== 'true') return '';
    window.localStorage.removeItem('greenticket-auth-session-expired-v1');
    return 'Your session expired. Log in again to continue.';
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const firstInvalidRef = useRef(null);

  const form = isRegister ? register : login;
  const validation = useMemo(() => isRegister ? validateRegister(register) : validateLogin(login), [isRegister, login, register]);
  const visibleErrors = Object.fromEntries(Object.entries(validation).filter(([key]) => touched[key]));

  const setField = (key, value) => {
    if (isRegister) setRegister((current) => ({ ...current, [key]: value }));
    else setLogin((current) => ({ ...current, [key]: value }));
    setFormError('');
    if (submitState === 'error') setSubmitState('idle');
  };

  const markTouched = (key) => {
    setTouched((current) => ({ ...current, [key]: true }));
  };

  const submit = (event) => {
    event.preventDefault();
    if (submitState === 'loading') return;
    const errors = isRegister ? validateRegister(register) : validateLogin(login);
    setTouched(Object.fromEntries(Object.keys(errors).concat(Object.keys(form)).map((key) => [key, true])));
    if (Object.keys(errors).length > 0) {
      window.setTimeout(() => firstInvalidRef.current?.focus(), 0);
      return;
    }

    setSubmitState('loading');
    setFormError('');
    window.setTimeout(() => {
      const email = String(form.email).toLowerCase();
      if (email.includes('network') || email.includes('temporary')) {
        setSubmitState('error');
        setFormError('Temporary connection problem. Retry without re-entering your details.');
        return;
      }
      if (!isRegister && (email.includes('wrong') || form.password === 'wrongpass1')) {
        setSubmitState('error');
        setFormError("We couldn't log you in with those details. Check your email and password and try again.");
        return;
      }
      if (isRegister && accountExists(email)) {
        setSubmitState('error');
        setFormError('An account using this email may already exist. Try logging in or use another email.');
        return;
      }

      if (isRegister) storePrototypeAccount(register);
      setSubmitState('success');
      window.setTimeout(() => {
        onAuthenticated?.({
          name: isRegister ? register.fullName.trim() : prototypeNameForEmail(login.email),
          email: form.email.trim().toLowerCase(),
        });
      }, 550);
    }, 750);
  };

  const retry = () => {
    setSubmitState('idle');
    setFormError('');
    window.setTimeout(() => {
      const submitButton = document.querySelector('[data-auth-submit="true"]');
      submitButton?.focus();
    }, 0);
  };

  const assignInvalidRef = (key) => (node) => {
    if (node && validation[key] && !firstInvalidRef.current) firstInvalidRef.current = node;
    if (!validation[key] && firstInvalidRef.current === node) firstInvalidRef.current = null;
  };

  firstInvalidRef.current = null;

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <img
        src="/event-imagery/mixed-event-hero.png"
        alt=""
        width="1672"
        height="941"
        aria-hidden="true"
        className="absolute inset-0 hidden h-full w-full object-cover object-center sm:block"
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_32%,rgba(20,61,54,0.28),transparent_42%),linear-gradient(180deg,rgba(5,6,6,0.78),rgba(5,6,6,0.96))]" aria-hidden="true" />
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1180px] flex-col px-5 py-6 sm:px-8">
        <header className="flex items-center justify-between">
          <button onClick={onNavigateToMarketplace} className="text-left">
            <BrandLogo />
          </button>
          <button onClick={onNavigateToMarketplace} className="inline-flex min-h-11 items-center gap-2 text-sm font-black text-[#A4AAA6] hover:text-[#F4F3EE]">
            <ArrowLeft className="h-4 w-4 text-[#68E6A0]" />
            Events
          </button>
        </header>

        <section className="grid flex-1 place-items-center py-10">
          <div className="w-full max-w-[480px] bg-[#101313] p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#68E6A0]">Green Ticket Hub</p>
            <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-black text-[#F4F3EE]">
              {isRegister ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-3 text-sm font-semibold leading-6 text-[#A4AAA6]">
              {isRegister
                ? 'Buy and sell tickets with your details kept in one secure place.'
                : 'Log in to manage your tickets, purchases and listings.'}
            </p>
            {isRegister && (
              <div className="mt-5 bg-[#050606] p-4 text-xs font-bold uppercase tracking-[0.14em] text-[#F2B766]">
                Prototype account — no real account will be created
              </div>
            )}

            {(formError || submitState === 'success') && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-5 flex gap-3 p-4 text-sm font-bold leading-6 ${submitState === 'success' ? 'bg-[#68E6A0]/10 text-[#F4F3EE]' : 'bg-[#E87064]/10 text-[#F4F3EE]'}`}
              >
                {submitState === 'success' ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#68E6A0]" /> : <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#E87064]" />}
                <div>
                  <p>{submitState === 'success' ? (isRegister ? 'Prototype account created. Redirecting...' : 'Logged in. Redirecting...') : formError}</p>
                  {submitState === 'error' && formError.includes('Temporary') && (
                    <button onClick={retry} className="mt-2 min-h-10 text-sm font-black text-[#68E6A0]">Retry</button>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={submit} noValidate className="mt-6 space-y-4">
              {isRegister ? (
                <>
                  <TextField id="fullName" label="Full name" value={register.fullName} error={visibleErrors.fullName} inputRef={assignInvalidRef('fullName')} autoComplete="name" onBlur={() => markTouched('fullName')} onChange={(value) => setField('fullName', value)} placeholder="Alex Rivera" required />
                  <TextField id="email" label="Email address" type="email" value={register.email} error={visibleErrors.email} inputRef={assignInvalidRef('email')} autoComplete="email" onBlur={() => markTouched('email')} onChange={(value) => setField('email', value)} placeholder="alex@example.com" required />
                  <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                    <TextField id="countryCode" label="Country code" value={register.countryCode} error={visibleErrors.countryCode} inputRef={assignInvalidRef('countryCode')} autoComplete="tel-country-code" onBlur={() => markTouched('countryCode')} onChange={(value) => setField('countryCode', value)} placeholder="+966" required />
                    <TextField id="phone" label="Phone number" type="tel" value={register.phone} error={visibleErrors.phone} inputRef={assignInvalidRef('phone')} autoComplete="tel" onBlur={() => markTouched('phone')} onChange={(value) => setField('phone', value)} placeholder="500000000" required />
                  </div>
                  <PasswordField id="password" label="Password" value={register.password} shown={showPassword} error={visibleErrors.password} inputRef={assignInvalidRef('password')} autoComplete="new-password" onToggle={() => setShowPassword((current) => !current)} onBlur={() => markTouched('password')} onChange={(value) => setField('password', value)} placeholder="Create a password" required />
                  <PasswordRequirements password={register.password} />
                  <PasswordField id="confirmPassword" label="Confirm password" value={register.confirmPassword} shown={showConfirmPassword} error={visibleErrors.confirmPassword} inputRef={assignInvalidRef('confirmPassword')} autoComplete="new-password" onToggle={() => setShowConfirmPassword((current) => !current)} onBlur={() => markTouched('confirmPassword')} onChange={(value) => setField('confirmPassword', value)} placeholder="Repeat password" required />
                  <CheckField id="terms" checked={register.terms} error={visibleErrors.terms} inputRef={assignInvalidRef('terms')} onChange={(value) => setField('terms', value)} onBlur={() => markTouched('terms')}>
                    I agree to the Terms and Privacy Policy.
                  </CheckField>
                </>
              ) : (
                <>
                  <TextField id="email" label="Email address" type="email" value={login.email} error={visibleErrors.email} inputRef={assignInvalidRef('email')} autoComplete="email" onBlur={() => markTouched('email')} onChange={(value) => setField('email', value)} placeholder="alex@example.com" required />
                  <PasswordField id="password" label="Password" value={login.password} shown={showPassword} error={visibleErrors.password} inputRef={assignInvalidRef('password')} autoComplete="current-password" onToggle={() => setShowPassword((current) => !current)} onBlur={() => markTouched('password')} onChange={(value) => setField('password', value)} placeholder="Enter your password" required />
                  <button type="button" onClick={onNavigateToForgotPassword} className="min-h-10 text-sm font-black text-[#68E6A0]">Forgot password?</button>
                </>
              )}

              <button
                data-auth-submit="true"
                type="submit"
                disabled={submitState === 'loading'}
                className="min-h-12 w-full bg-[#68E6A0] px-5 text-sm font-black uppercase tracking-[0.04em] text-[#050606] disabled:opacity-60"
              >
                {submitState === 'loading' ? (
                  <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> {isRegister ? 'Creating...' : 'Logging in...'}</span>
                ) : isRegister ? 'Create account' : 'Log in'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm font-bold text-[#A4AAA6]">
              {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button onClick={isRegister ? onNavigateToLogin : onNavigateToRegister} className="min-h-10 text-[#68E6A0]">
                {isRegister ? 'Log in' : 'Create account'}
              </button>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function TextField({ id, label, value, onChange, onBlur, error, inputRef, required = false, type = 'text', ...props }) {
  const errorId = `${id}-error`;
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-sm font-black text-[#F4F3EE]">{label}{required && <span className="text-[#F2B766]"> *</span>}</span>
      <input
        ref={inputRef}
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="min-h-12 w-full bg-[#050606] px-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 ring-[#F4F3EE]/10 placeholder:text-[#A4AAA6] focus:ring-2 focus:ring-[#68E6A0]"
        {...props}
      />
      <FieldError id={errorId} message={error} />
    </label>
  );
}

function PasswordField({ id, label, shown, onToggle, ...props }) {
  return (
    <div>
      <div className="relative">
        <TextField id={id} label={label} type={shown ? 'text' : 'password'} {...props} />
        <button type="button" onClick={onToggle} aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} className="absolute right-2 top-8 grid h-10 w-10 place-items-center text-[#A4AAA6]">
          {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

function PasswordRequirements({ password }) {
  const items = [
    ['At least 8 characters', password.length >= 8],
    ['At least one letter', /[A-Za-z]/.test(password)],
    ['At least one number', /\d/.test(password)],
  ];
  return (
    <ul className="grid gap-1 text-xs font-bold text-[#A4AAA6]">
      {items.map(([label, ok]) => (
        <li key={label} className={ok ? 'text-[#68E6A0]' : 'text-[#A4AAA6]'}>
          {ok ? '✓' : '•'} {label}
        </li>
      ))}
    </ul>
  );
}

function CheckField({ id, checked, onChange, onBlur, error, inputRef, children }) {
  const errorId = `${id}-error`;
  return (
    <label htmlFor={id} className="block bg-[#050606] p-4">
      <span className="flex items-start gap-3 text-sm font-bold text-[#F4F3EE]">
        <input
          ref={inputRef}
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 h-5 w-5 accent-[#68E6A0]"
        />
        {children}
      </span>
      <FieldError id={errorId} message={error} />
    </label>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return <p id={id} className="mt-2 text-sm font-bold text-[#E87064]">{message}</p>;
}

function validateLogin(form) {
  const errors = {};
  if (!form.email.trim()) errors.email = 'Enter your email address.';
  else if (!isEmail(form.email)) errors.email = 'Enter a valid email address.';
  if (!form.password) errors.password = 'Enter your password.';
  return errors;
}

function validateRegister(form) {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = 'Enter your full name.';
  if (!form.email.trim()) errors.email = 'Enter your email address.';
  else if (!isEmail(form.email)) errors.email = 'Enter a valid email address.';
  if (!form.countryCode.trim()) errors.countryCode = 'Enter a country code.';
  if (!/^[0-9\s-]{7,}$/.test(form.phone)) errors.phone = 'Enter a valid phone number.';
  if (form.password.length < 8) errors.password = 'Password must contain at least 8 characters.';
  else if (!/[A-Za-z]/.test(form.password)) errors.password = 'Password must contain at least one letter.';
  else if (!/\d/.test(form.password)) errors.password = 'Password must contain at least one number.';
  if (!form.confirmPassword) errors.confirmPassword = 'Confirm your password.';
  else if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  if (!form.terms) errors.terms = 'You must agree to the Terms and Privacy Policy.';
  return errors;
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function accountExists(email) {
  if (String(email).includes('existing')) return true;
  try {
    const accounts = JSON.parse(window.localStorage.getItem('greenticket-auth-accounts-v1') || '[]');
    return Array.isArray(accounts) && accounts.some((account) => account.email === email);
  } catch {
    return false;
  }
}

function storePrototypeAccount(form) {
  const key = 'greenticket-auth-accounts-v1';
  try {
    const accounts = JSON.parse(window.localStorage.getItem(key) || '[]');
    const safeAccounts = Array.isArray(accounts) ? accounts : [];
    const next = {
      name: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: `${form.countryCode.trim()} ${form.phone.trim()}`,
      prototype: true,
      createdAt: new Date().toISOString(),
    };
    window.localStorage.setItem(key, JSON.stringify([next, ...safeAccounts.filter((account) => account.email !== next.email)]));
  } catch {
    window.localStorage.setItem(key, JSON.stringify([]));
  }
}

function prototypeNameForEmail(email) {
  try {
    const accounts = JSON.parse(window.localStorage.getItem('greenticket-auth-accounts-v1') || '[]');
    const account = Array.isArray(accounts) ? accounts.find((item) => item.email === String(email).trim().toLowerCase()) : null;
    return account?.name || 'Noura Almasri';
  } catch {
    return 'Noura Almasri';
  }
}
