import React, { useState } from 'react';
import GlobalHeader from '../../components/common/GlobalHeader';
import BrandLogo from '../auth/BrandLogo';
import {
  ArrowLeft,
  User,
  CreditCard,
  Bell,
  ShieldCheck,
  AlertTriangle,
  Plus,
  Trash2,
  Lock,
  LogOut,
  Smartphone,
  Mail
} from 'lucide-react';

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
}) {
  const [emailNotify, setEmailNotify] = useState(true);
  const [smsNotify, setSmsNotify] = useState(true);
  const [pushNotify, setPushNotify] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [deleteConfirming, setDeleteConfirming] = useState(false);

  const [cards, setCards] = useState([
    { id: 1, type: 'Visa', last4: '4242', exp: '12/28', isDefault: true },
    { id: 2, type: 'Mastercard', last4: '8890', exp: '08/27', isDefault: false },
  ]);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [name, setName] = useState(user?.name || 'Noura Almasri');
  const [email, setEmail] = useState(user?.email || 'noura.almasri@example.sa');
  const [phone, setPhone] = useState('+966 50 123 4567');

  return (
    <div className="min-h-screen bg-[#050606] text-[#F4F3EE] font-sans flex flex-col justify-between selection:bg-[#68E6A0] selection:text-[#0B1120]">

      {/* ── TOP NAVIGATION BAR ── */}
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

      {/* ── MAIN CONTENT (SINGLE COLUMN) ── */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <button
          onClick={() => onNavigateBack?.('dashboard')}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#F4F3EE]/10 px-3 text-xs font-bold text-[#F4F3EE]/82 hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {/* Page Header */}
        <div>
          <h1 className="font-['Space_Grotesk'] text-3xl sm:text-4xl font-bold text-[#F4F3EE] tracking-tight">
            Account settings
          </h1>
          <p className="text-sm text-[#A4AAA6] mt-1.5">
            Manage your personal profile, payment options, security settings, and notifications.
          </p>
        </div>

        {/* ── SECTION 1: PROFILE CARD ── */}
        <div className="bg-[#101313] border border-[#F4F3EE]/10 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-[#F4F3EE]/10 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#68E6A0]/15 border border-[#68E6A0]/30 flex items-center justify-center text-[#68E6A0]">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#F4F3EE]">Profile information</h2>
                <p className="text-xs text-[#A4AAA6]">Update your photo and personal details.</p>
              </div>
            </div>

            <button
              onClick={() => setIsEditingProfile(!isEditingProfile)}
              className="bg-[#050606] border border-[#F4F3EE]/10 hover:border-[#68E6A0] text-[#68E6A0] font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
            >
              {isEditingProfile ? 'Done' : 'Edit profile'}
            </button>
          </div>

          {/* Avatar & Photo Action */}
          <div className="flex items-center gap-5">
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#F4F3EE]/14 shadow-md flex-shrink-0">
              <img
                src="/PHOTO-2026-07-26-01-35-47.jpg"
                alt={name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1.5">
              <button className="bg-[#050606] border border-[#F4F3EE]/10 hover:border-[#F4F3EE]/14 text-[#F4F3EE]/82 hover:text-[#F4F3EE] text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer">
                Change photo
              </button>
              <p className="text-[11px] text-[#A4AAA6]/70">JPG, PNG or WebP. Max 2MB.</p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-[#A4AAA6] uppercase tracking-widest block">
                FULL NAME
              </label>
              {isEditingProfile ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#050606] border border-[#F4F3EE]/10 focus:border-[#68E6A0] rounded-xl px-4 py-2.5 text-xs text-[#F4F3EE] outline-none"
                />
              ) : (
                <div className="bg-[#050606] border border-[#F4F3EE]/10 rounded-xl px-4 py-2.5 text-xs text-[#F4F3EE] font-medium">
                  {name}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-[#A4AAA6] uppercase tracking-widest block">
                EMAIL ADDRESS
              </label>
              {isEditingProfile ? (
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#050606] border border-[#F4F3EE]/10 focus:border-[#68E6A0] rounded-xl px-4 py-2.5 text-xs text-[#F4F3EE] outline-none"
                />
              ) : (
                <div className="bg-[#050606] border border-[#F4F3EE]/10 rounded-xl px-4 py-2.5 text-xs text-[#F4F3EE] font-medium">
                  {email}
                </div>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-[10px] font-mono font-bold text-[#A4AAA6] uppercase tracking-widest block">
                PHONE NUMBER
              </label>
              {isEditingProfile ? (
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#050606] border border-[#F4F3EE]/10 focus:border-[#68E6A0] rounded-xl px-4 py-2.5 text-xs text-[#F4F3EE] font-mono outline-none"
                />
              ) : (
                <div className="bg-[#050606] border border-[#F4F3EE]/10 rounded-xl px-4 py-2.5 text-xs text-[#F4F3EE] font-mono">
                  {phone}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── SECTION 2: PAYMENT METHODS CARD ── */}
        <div className="bg-[#101313] border border-[#F4F3EE]/10 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-[#F4F3EE]/10 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#68E6A0]/15 border border-[#68E6A0]/30 flex items-center justify-center text-[#68E6A0]">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#F4F3EE]">Payment methods</h2>
                <p className="text-xs text-[#A4AAA6]">Manage your saved payment cards and billing options.</p>
              </div>
            </div>

            <button className="bg-[#050606] border border-[#F4F3EE]/10 hover:border-[#68E6A0] text-[#68E6A0] font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Add card</span>
            </button>
          </div>

          {/* Cards List */}
          <div className="space-y-3">
            {cards.map((card) => (
              <div
                key={card.id}
                className="bg-[#050606] border border-[#F4F3EE]/10 rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
	                  <div className="w-10 h-10 rounded-xl border border-[#F4F3EE]/14 bg-[#050606] flex items-center justify-center font-mono font-bold text-xs text-[#F4F3EE]">
                    {card.type === 'Visa' ? 'VISA' : 'MC'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#F4F3EE]">
                        •••• •••• •••• {card.last4}
                      </span>
                      {card.isDefault && (
                        <span className="bg-[#68E6A0]/15 border border-[#68E6A0]/30 text-[#68E6A0] text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase">
                          DEFAULT
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#A4AAA6] mt-0.5">Expires {card.exp}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!card.isDefault && (
                    <button
                      onClick={() =>
                        setCards(
                          cards.map((c) => ({
                            ...c,
                            isDefault: c.id === card.id,
                          }))
                        )
                      }
	                      className="text-xs text-[#A4AAA6] hover:text-[#F4F3EE] transition-colors cursor-pointer px-3 py-1.5 rounded-lg hover:bg-[#F4F3EE]/8"
                    >
                      Make default
                    </button>
                  )}
                  <button
                    onClick={() => setCards(cards.filter((c) => c.id !== card.id))}
                    className="text-[#A4AAA6]/70 hover:text-rose-400 p-2 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 3: NOTIFICATIONS CARD ── */}
        <div className="bg-[#101313] border border-[#F4F3EE]/10 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-[#F4F3EE]/10 pb-5">
            <div className="w-10 h-10 rounded-xl bg-[#68E6A0]/15 border border-[#68E6A0]/30 flex items-center justify-center text-[#68E6A0]">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#F4F3EE]">Notifications</h2>
              <p className="text-xs text-[#A4AAA6]">Choose how you want to be notified about ticket sales and event alerts.</p>
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="space-y-5">
            {/* Email Notifications */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#F4F3EE] flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#68E6A0]" />
                  <span>Email notifications</span>
                </h4>
                <p className="text-xs text-[#A4AAA6] leading-relaxed">
                  Receive order receipts, event updates, and seller messages via email.
                </p>
              </div>
              <button
                onClick={() => setEmailNotify(!emailNotify)}
                aria-label="Toggle email notifications"
                aria-pressed={emailNotify}
                className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 cursor-pointer p-0.5 ${
	                  emailNotify ? 'bg-[#68E6A0]' : 'bg-[#050606] border border-[#F4F3EE]/14'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-[#050606] transition-transform ${
                    emailNotify ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* SMS Notifications */}
            <div className="flex items-start justify-between gap-4 pt-3 border-t border-[#F4F3EE]/10">
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#F4F3EE] flex items-center gap-2">
                  <Smartphone className="w-3.5 h-3.5 text-[#68E6A0]" />
                  <span>SMS notifications</span>
                </h4>
                <p className="text-xs text-[#A4AAA6] leading-relaxed">
                  Get instant text messages for urgent ticket transfer and entry alerts.
                </p>
              </div>
              <button
                onClick={() => setSmsNotify(!smsNotify)}
                aria-label="Toggle SMS notifications"
                aria-pressed={smsNotify}
                className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 cursor-pointer p-0.5 ${
	                  smsNotify ? 'bg-[#68E6A0]' : 'bg-[#050606] border border-[#F4F3EE]/14'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-[#050606] transition-transform ${
                    smsNotify ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Push Notifications */}
            <div className="flex items-start justify-between gap-4 pt-3 border-t border-[#F4F3EE]/10">
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#F4F3EE] flex items-center gap-2">
                  <Bell className="w-3.5 h-3.5 text-[#68E6A0]" />
                  <span>Push notifications</span>
                </h4>
                <p className="text-xs text-[#A4AAA6] leading-relaxed">
                  Receive real-time mobile updates when listed tickets are sold.
                </p>
              </div>
              <button
                onClick={() => setPushNotify(!pushNotify)}
                aria-label="Toggle push notifications"
                aria-pressed={pushNotify}
                className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 cursor-pointer p-0.5 ${
	                  pushNotify ? 'bg-[#68E6A0]' : 'bg-[#050606] border border-[#F4F3EE]/14'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-[#050606] transition-transform ${
                    pushNotify ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* ── SECTION 4: SECURITY CARD ── */}
        <div className="bg-[#101313] border border-[#F4F3EE]/10 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-3 border-b border-[#F4F3EE]/10 pb-5">
            <div className="w-10 h-10 rounded-xl bg-[#68E6A0]/15 border border-[#68E6A0]/30 flex items-center justify-center text-[#68E6A0]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-['Space_Grotesk'] text-lg font-bold text-[#F4F3EE]">Security</h2>
              <p className="text-xs text-[#A4AAA6]">Protect your account with password updates and multi-factor authentication.</p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Change Password */}
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#F4F3EE] flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-[#68E6A0]" />
                  <span>Account password</span>
                </h4>
                <p className="text-xs text-[#A4AAA6]">Last changed 3 months ago.</p>
              </div>
              <button className="bg-[#050606] border border-[#F4F3EE]/10 hover:border-[#F4F3EE]/14 text-[#F4F3EE] text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shrink-0">
                Change password
              </button>
            </div>

            {/* 2FA Toggle */}
            <div className="flex items-start justify-between gap-4 pt-4 border-t border-[#F4F3EE]/10">
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#F4F3EE] flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#68E6A0]" />
                  <span>Two-factor authentication (2FA)</span>
                </h4>
                <p className="text-xs text-[#A4AAA6] leading-relaxed">
                  Secure your account with 2-step verification using your mobile number or authenticator app.
                </p>
              </div>
              <button
                onClick={() => setTwoFactorAuth(!twoFactorAuth)}
                aria-label="Toggle two-factor authentication"
                aria-pressed={twoFactorAuth}
                className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 cursor-pointer p-0.5 ${
	                  twoFactorAuth ? 'bg-[#68E6A0]' : 'bg-[#050606] border border-[#F4F3EE]/14'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-[#050606] transition-transform ${
                    twoFactorAuth ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* ── SECTION 5: SMALL MUTED DANGER ZONE ── */}
        <div className="bg-[#101313]/60 border border-rose-900/30 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-['Space_Grotesk'] text-base font-bold text-[#F4F3EE]">Danger zone</h3>
              <p className="text-xs text-[#A4AAA6]">Actions here are permanent or will log you out of active sessions.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onNavigateToAuth}
	              className="bg-[#050606] hover:bg-[#F4F3EE]/8 text-[#F4F3EE]/82 text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log out</span>
            </button>

	            <button
                onClick={() => setDeleteConfirming((current) => !current)}
                aria-describedby={deleteConfirming ? 'delete-account-warning' : undefined}
                className="bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-400 text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
              >
	              <Trash2 className="w-3.5 h-3.5" />
	              <span>{deleteConfirming ? 'Cancel delete' : 'Delete account'}</span>
	            </button>
	          </div>
            {deleteConfirming && (
              <p id="delete-account-warning" role="status" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-bold leading-5 text-rose-200">
                Account deletion is not connected in this frontend prototype. No account data was removed.
              </p>
            )}
	        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="flex w-full flex-col items-center gap-3 border-t border-[#F4F3EE]/10 bg-[#050606] px-4 py-6 text-center text-xs text-[#A4AAA6]/70 sm:px-8">
        <BrandLogo imgClassName="h-6 w-auto object-contain" />
        <span>© 2026. All rights reserved.</span>
      </footer>
    </div>
  );
}
