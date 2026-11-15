import React, { useEffect, useRef, useState } from 'react';
import GlobalHeader from '../../components/common/GlobalHeader';
import BrandLogo from '../auth/BrandLogo';
import { accountApi } from '../../api/client';
import {
  ArrowLeft,
  User,
  CreditCard,
  Bell,
  ShieldCheck,
  AlertTriangle,
  Trash2,
  Lock,
  LogOut,
  Mail,
  Inbox,
  RefreshCw,
} from 'lucide-react';

// Account settings: every section reads from and saves to the API (database).
export default function AccountSettingsPage({
  user,
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToStubs,
  onNavigateToProfile,
  onNavigateToDashboard,
  onNavigateToReview,
  onLogout,
  onSearchSubmit,
  onNavigateBack,
  onAccountUpdated,
}) {
  const [loadState, setLoadState] = useState('loading');
  const [account, setAccount] = useState(null);
  const [cards, setCards] = useState([]);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const photoInput = useRef(null);

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  const [emails, setEmails] = useState([]);
  const [emailDelivery, setEmailDelivery] = useState('inbox-only');
  const [openEmailId, setOpenEmailId] = useState(null);
  const [settingsMessage, setSettingsMessage] = useState('');

  const [deleteConfirming, setDeleteConfirming] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteMessage, setDeleteMessage] = useState('');

  const applyAccount = (next) => {
    setAccount(next);
    setForm({ name: next.name || '', email: next.email || '', phone: next.phone || '' });
  };

  const loadEmails = () => accountApi.emails()
    .then(({ emails: list, delivery }) => {
      setEmails(list);
      setEmailDelivery(delivery);
    })
    .catch(() => {});

  useEffect(() => {
    Promise.all([accountApi.get(), accountApi.paymentCards(), accountApi.emails()])
      .then(([{ account: loaded }, { cards: usedCards }, inbox]) => {
        applyAccount(loaded);
        setCards(usedCards);
        setEmails(inbox.emails);
        setEmailDelivery(inbox.delivery);
        setLoadState('ready');
      })
      .catch(() => setLoadState('error'));
  }, []);

  const saveProfile = () => {
    setSavingProfile(true);
    setProfileMessage({ type: '', text: '' });
    accountApi.update({ fullName: form.name, email: form.email, phone: form.phone })
      .then(({ account: saved }) => {
        applyAccount(saved);
        onAccountUpdated?.(saved);
        setIsEditingProfile(false);
        setProfileMessage({ type: 'ok', text: 'Profile saved.' });
        window.setTimeout(loadEmails, 400);
      })
      .catch((error) => setProfileMessage({ type: 'error', text: error.message }))
      .finally(() => setSavingProfile(false));
  };

  const uploadPhoto = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setProfileMessage({ type: 'error', text: 'Photo must be 2 MB or smaller.' });
      return;
    }
    accountApi.uploadAvatar(file)
      .then(({ account: saved }) => {
        applyAccount(saved);
        onAccountUpdated?.(saved);
        setProfileMessage({ type: 'ok', text: 'Photo updated.' });
      })
      .catch((error) => setProfileMessage({ type: 'error', text: error.message }));
  };

  const changePassword = (event) => {
    event.preventDefault();
    if (passwords.next !== passwords.confirm) {
      setPasswordMessage({ type: 'error', text: 'The new passwords do not match.' });
      return;
    }
    accountApi.changePassword(passwords.current, passwords.next)
      .then(({ passwordChangedAt }) => {
        setAccount((current) => ({ ...current, passwordChangedAt }));
        setPasswords({ current: '', next: '', confirm: '' });
        setPasswordOpen(false);
        setPasswordMessage({ type: 'ok', text: 'Password changed. A security email was added to your inbox.' });
        window.setTimeout(loadEmails, 400);
      })
      .catch((error) => setPasswordMessage({ type: 'error', text: error.message }));
  };

  const toggleEmailNotifications = () => {
    const next = !account.notifyEmail;
    setAccount((current) => ({ ...current, notifyEmail: next }));
    accountApi.updateSettings({ notifyEmail: next })
      .then(({ account: saved }) => {
        setAccount(saved);
        setSettingsMessage(next ? 'Email notifications turned on.' : 'Email notifications turned off. Security emails are still sent.');
      })
      .catch((error) => {
        setAccount((current) => ({ ...current, notifyEmail: !next }));
        setSettingsMessage(error.message);
      });
  };

  const deleteAccount = () => {
    setDeleteMessage('');
    accountApi.remove(deletePassword)
      .then(() => onLogout?.())
      .catch((error) => setDeleteMessage(error.message));
  };

  const displayName = account?.name || user?.name || '';
  const initials = displayName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'TX';

  return (
    <div className="min-h-screen bg-[#050606] text-[#F4F3EE] font-sans flex flex-col justify-between selection:bg-[#68E6A0] selection:text-[#0B1120]">
      <GlobalHeader
        activeTab="account"
        user={user}
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToEvents={onNavigateToEvents}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToProfile={onNavigateToProfile}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToSettings={() => {}}
        onNavigateToReview={onNavigateToReview}
        onLogout={onLogout}
        onSearchSubmit={onSearchSubmit}
      />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <button
          onClick={() => onNavigateBack?.('dashboard')}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#F4F3EE]/10 px-3 text-xs font-bold text-[#F4F3EE]/82 hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div>
          <h1 className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-bold text-[#F4F3EE] tracking-tight">Account settings</h1>
          <p className="text-sm text-[#A4AAA6] mt-1.5">Manage your profile, payment history, notifications, emails and security.</p>
        </div>

        {loadState === 'loading' && <p className="text-sm text-[#A4AAA6]" role="status">Loading your account...</p>}
        {loadState === 'error' && (
          <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm font-bold text-rose-200" role="alert">
            Your account could not be loaded. Check that the TixHub server is running, then refresh.
          </p>
        )}

        {loadState === 'ready' && account && (
          <>
            {/* ── PROFILE ── */}
            <Card icon={User} title="Profile information" subtitle="Your name, email, phone and photo."
              action={(
                <button
                  onClick={() => (isEditingProfile ? saveProfile() : setIsEditingProfile(true))}
                  disabled={savingProfile}
                  className="bg-[#050606] border border-[#F4F3EE]/10 hover:border-[#68E6A0] text-[#68E6A0] font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer disabled:opacity-60"
                >
                  {isEditingProfile ? (savingProfile ? 'Saving...' : 'Save changes') : 'Edit profile'}
                </button>
              )}
            >
              <div className="flex items-center gap-5">
                <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#F4F3EE]/14 shadow-md flex-shrink-0 bg-[#143D36] flex items-center justify-center font-['Space_Grotesk'] text-2xl font-black text-[#68E6A0]">
                  {account.avatarUrl ? <img src={account.avatarUrl} alt={displayName} className="w-full h-full object-cover" /> : initials}
                </div>
                <div className="space-y-1.5">
                  <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={uploadPhoto} aria-label="Upload profile photo" />
                  <button onClick={() => photoInput.current?.click()} className="bg-[#050606] border border-[#F4F3EE]/10 hover:border-[#F4F3EE]/14 text-[#F4F3EE]/82 hover:text-[#F4F3EE] text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer">
                    Change photo
                  </button>
                  <p className="text-[11px] text-[#A4AAA6]/70">JPG, PNG or WebP. Max 2MB.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                <Field label="Full name" editing={isEditingProfile} value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
                <Field label="Email address" type="email" editing={isEditingProfile} value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
                <div className="sm:col-span-2">
                  <Field label="Phone number" editing={isEditingProfile} value={form.phone} mono onChange={(value) => setForm({ ...form, phone: value })} />
                </div>
              </div>
              {isEditingProfile && (
                <button onClick={() => { applyAccount(account); setIsEditingProfile(false); setProfileMessage({ type: '', text: '' }); }} className="text-xs font-bold text-[#A4AAA6] hover:text-[#F4F3EE]">
                  Cancel
                </button>
              )}
              <Message message={profileMessage} />
            </Card>

            {/* ── PAYMENT HISTORY ── */}
            <Card icon={CreditCard} title="Payment cards" subtitle="Cards used for your TixHub orders. Only the last 4 digits are stored.">
              {cards.length === 0 ? (
                <p className="text-xs text-[#A4AAA6]">No payments yet. Cards you use at checkout appear here.</p>
              ) : (
                <div className="space-y-3">
                  {cards.map((card, index) => (
                    <div key={card.last4} className="bg-[#050606] border border-[#F4F3EE]/10 rounded-2xl p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl border border-[#F4F3EE]/14 bg-[#050606] flex items-center justify-center font-mono font-bold text-xs text-[#F4F3EE]">
                          {card.last4.startsWith('4') ? 'VISA' : 'CARD'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#F4F3EE]">•••• •••• •••• {card.last4}</span>
                            {index === 0 && <span className="bg-[#68E6A0]/15 border border-[#68E6A0]/30 text-[#68E6A0] text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase">Last used</span>}
                          </div>
                          <p className="text-[11px] text-[#A4AAA6] mt-0.5">Used for {card.uses} order{card.uses === 1 ? '' : 's'} · last on {new Date(card.lastUsed).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-[#A4AAA6]/70">Payments use test cards in this prototype; no real charge is made.</p>
            </Card>

            {/* ── NOTIFICATIONS + INBOX ── */}
            <Card icon={Bell} title="Notifications & email inbox" subtitle="Order, sale, delivery and review emails from TixHub.">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-[#F4F3EE] flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#68E6A0]" />
                    <span>Email notifications</span>
                  </h4>
                  <p className="text-xs text-[#A4AAA6] leading-relaxed">
                    {emailDelivery === 'gmail'
                      ? `Emails are delivered to ${account.email} and kept in the inbox below.`
                      : 'Emails are kept in the inbox below. Real delivery to your mailbox is turned on when Gmail is set up on the server.'}
                  </p>
                </div>
                <Toggle on={account.notifyEmail} label="Toggle email notifications" onClick={toggleEmailNotifications} />
              </div>
              {settingsMessage && <p className="text-xs font-bold text-[#68E6A0]" role="status">{settingsMessage}</p>}

              <div className="pt-4 border-t border-[#F4F3EE]/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-[#F4F3EE] flex items-center gap-2">
                    <Inbox className="w-3.5 h-3.5 text-[#68E6A0]" />
                    <span>Inbox ({emails.length})</span>
                  </h4>
                  <button onClick={loadEmails} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#68E6A0]">
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh
                  </button>
                </div>
                {emails.length === 0 && <p className="text-xs text-[#A4AAA6]">No emails yet.</p>}
                <ul className="space-y-2">
                  {emails.map((email) => (
                    <li key={email.id} className="bg-[#050606] border border-[#F4F3EE]/10 rounded-2xl">
                      <button onClick={() => setOpenEmailId(openEmailId === email.id ? null : email.id)} className="w-full text-left p-4 flex items-start justify-between gap-3" aria-expanded={openEmailId === email.id}>
                        <span className="min-w-0">
                          <span className="block text-xs font-bold text-[#F4F3EE] truncate">{email.subject}</span>
                          <span className="block text-[11px] text-[#A4AAA6] mt-1">To {email.toEmail} · {new Date(email.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                        </span>
                        <EmailStatus status={email.status} />
                      </button>
                      {openEmailId === email.id && (
                        <div className="px-4 pb-4">
                          <pre className="whitespace-pre-wrap font-sans text-xs leading-6 text-[#F4F3EE]/82 border-t border-[#F4F3EE]/10 pt-3">{email.body}</pre>
                          {email.error && <p className="mt-2 text-[11px] text-rose-300">Delivery error: {email.error}</p>}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>

            {/* ── SECURITY ── */}
            <Card icon={ShieldCheck} title="Security" subtitle="Keep your account safe with a strong password.">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-[#F4F3EE] flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-[#68E6A0]" />
                    <span>Account password</span>
                  </h4>
                  <p className="text-xs text-[#A4AAA6]">
                    {account.passwordChangedAt
                      ? `Last changed ${new Date(account.passwordChangedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}.`
                      : 'Set when you created your account.'} Stored securely as a bcrypt hash.
                  </p>
                </div>
                <button onClick={() => { setPasswordOpen(!passwordOpen); setPasswordMessage({ type: '', text: '' }); }} className="bg-[#050606] border border-[#F4F3EE]/10 hover:border-[#F4F3EE]/14 text-[#F4F3EE] text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shrink-0">
                  {passwordOpen ? 'Cancel' : 'Change password'}
                </button>
              </div>
              {passwordOpen && (
                <form onSubmit={changePassword} className="grid gap-3 sm:grid-cols-3">
                  <PasswordInput label="Current password" value={passwords.current} onChange={(value) => setPasswords({ ...passwords, current: value })} autoComplete="current-password" />
                  <PasswordInput label="New password" value={passwords.next} onChange={(value) => setPasswords({ ...passwords, next: value })} autoComplete="new-password" />
                  <PasswordInput label="Confirm new password" value={passwords.confirm} onChange={(value) => setPasswords({ ...passwords, confirm: value })} autoComplete="new-password" />
                  <div className="sm:col-span-3 flex items-center gap-3">
                    <button type="submit" className="bg-[#68E6A0] text-[#050606] text-xs font-black px-4 py-2.5 rounded-xl">Save new password</button>
                    <span className="text-[11px] text-[#A4AAA6]">At least 8 characters, one letter and one number.</span>
                  </div>
                </form>
              )}
              <Message message={passwordMessage} />
            </Card>

            {/* ── DANGER ZONE ── */}
            <div className="bg-[#101313]/60 border border-rose-900/30 rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#F4F3EE]">Danger zone</h3>
                  <p className="text-xs text-[#A4AAA6]">Deleting your account removes your personal details and withdraws your active listings.</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button onClick={onLogout} className="bg-[#050606] hover:bg-[#F4F3EE]/8 text-[#F4F3EE]/82 text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-2">
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log out</span>
                </button>
                <button
                  onClick={() => { setDeleteConfirming((current) => !current); setDeleteMessage(''); setDeletePassword(''); }}
                  className="bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-400 text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{deleteConfirming ? 'Cancel delete' : 'Delete account'}</span>
                </button>
              </div>
              {deleteConfirming && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-3">
                  <p className="text-xs font-bold leading-5 text-rose-200">This cannot be undone. Enter your password to confirm.</p>
                  <div className="flex flex-wrap gap-3">
                    <input type="password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} placeholder="Your password" aria-label="Password to confirm account deletion" autoComplete="current-password" className="bg-[#050606] border border-rose-500/30 rounded-xl px-4 py-2.5 text-xs text-[#F4F3EE] outline-none" />
                    <button onClick={deleteAccount} disabled={!deletePassword} className="bg-rose-500 text-white text-xs font-black px-4 py-2.5 rounded-xl disabled:opacity-50">Delete my account</button>
                  </div>
                  {deleteMessage && <p className="text-xs font-bold text-rose-200" role="alert">{deleteMessage}</p>}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <footer className="flex w-full flex-col items-center gap-3 border-t border-[#F4F3EE]/10 bg-[#050606] px-4 py-6 text-center text-xs text-[#A4AAA6]/70 sm:px-8">
        <BrandLogo imgClassName="h-6 w-auto object-contain" />
        <span>© 2026. All rights reserved.</span>
      </footer>
    </div>
  );
}

function Card({ icon: Icon, title, subtitle, action, children }) {
  return (
    <section className="bg-[#101313] border border-[#F4F3EE]/10 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
      <div className="flex items-center justify-between gap-4 border-b border-[#F4F3EE]/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#68E6A0]/15 border border-[#68E6A0]/30 flex items-center justify-center text-[#68E6A0]">
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#F4F3EE]">{title}</h2>
            <p className="text-xs text-[#A4AAA6]">{subtitle}</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Field({ label, value, onChange, editing, type = 'text', mono = false }) {
  const id = `field-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-[10px] font-mono font-bold text-[#A4AAA6] uppercase tracking-widest block">{label}</label>
      {editing ? (
        <input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} className={`w-full bg-[#050606] border border-[#F4F3EE]/10 focus:border-[#68E6A0] rounded-xl px-4 py-2.5 text-xs text-[#F4F3EE] outline-none ${mono ? 'font-mono' : ''}`} />
      ) : (
        <div id={id} className={`bg-[#050606] border border-[#F4F3EE]/10 rounded-xl px-4 py-2.5 text-xs text-[#F4F3EE] ${mono ? 'font-mono' : 'font-medium'}`}>{value || '—'}</div>
      )}
    </div>
  );
}

function PasswordInput({ label, value, onChange, autoComplete }) {
  return (
    <label className="space-y-1.5 block">
      <span className="text-[10px] font-mono font-bold text-[#A4AAA6] uppercase tracking-widest block">{label}</span>
      <input type="password" required value={value} onChange={(event) => onChange(event.target.value)} autoComplete={autoComplete} className="w-full bg-[#050606] border border-[#F4F3EE]/10 focus:border-[#68E6A0] rounded-xl px-4 py-2.5 text-xs text-[#F4F3EE] outline-none" />
    </label>
  );
}

function Toggle({ on, onClick, label }) {
  return (
    <button onClick={onClick} aria-label={label} aria-pressed={on} className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 cursor-pointer p-0.5 ${on ? 'bg-[#68E6A0]' : 'bg-[#050606] border border-[#F4F3EE]/14'}`}>
      <div className={`w-5 h-5 rounded-full bg-[#050606] transition-transform ${on ? 'translate-x-6' : 'translate-x-0'}`} />
    </button>
  );
}

function Message({ message }) {
  if (!message?.text) return null;
  return (
    <p role={message.type === 'error' ? 'alert' : 'status'} className={`text-xs font-bold ${message.type === 'error' ? 'text-rose-300' : 'text-[#68E6A0]'}`}>
      {message.text}
    </p>
  );
}

function EmailStatus({ status }) {
  const styles = {
    sent: ['Sent to mailbox', 'text-[#68E6A0] border-[#68E6A0]/30'],
    saved: ['In TixHub inbox', 'text-[#A4AAA6] border-[#F4F3EE]/14'],
    failed: ['Delivery failed', 'text-rose-300 border-rose-500/30'],
    muted: ['Notifications off', 'text-[#F2B766] border-[#F2B766]/30'],
  };
  const [text, cls] = styles[status] || styles.saved;
  return <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase ${cls}`}>{text}</span>;
}
