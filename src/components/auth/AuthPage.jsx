import React, { useState } from 'react';
import BrandLogo from './BrandLogo';
import AuthTabs from './AuthTabs';
import LoginForm from './LoginForm';
import SignUpForm from './SignUpForm';
import TrustBadges from './TrustBadges';
import HeroSection from './HeroSection';
import { CheckCircle2, AlertCircle, X, ArrowLeft } from 'lucide-react';

export default function AuthPage({ onNavigateToMarketplace, onNavigateToForgotPassword }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'signup'
  const [notification, setNotification] = useState(null); // { type: 'success'|'info'|'error', title, message }

  const handleLoginSubmit = (data) => {
    setNotification({
      type: 'success',
      title: 'Welcome back!',
      message: `Successfully logged in with ${data.email}`,
    });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleSignUpSubmit = (data) => {
    const roleLabel = data.role === 'seller' ? 'Ticket Seller' : 'Ticket Buyer';
    setNotification({
      type: 'success',
      title: 'Account created!',
      message: `Registered ${data.fullName} (${data.email}) as a ${roleLabel}.`,
    });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleSocialAuth = (provider, role = null) => {
    if (role) {
      const roleLabel = role === 'seller' ? 'Ticket Seller' : 'Ticket Buyer';
      setNotification({
        type: 'info',
        title: `${provider} Sign-Up`,
        message: `Authenticating with ${provider} as a ${roleLabel}...`,
      });
    } else {
      setNotification({
        type: 'info',
        title: `${provider} Login`,
        message: `Authenticating with ${provider}...`,
      });
    }
    setTimeout(() => setNotification(null), 5000);
  };

  return (
    <main className="flex min-h-screen w-full bg-[#0B1120] text-slate-100 overflow-x-hidden font-sans">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 max-w-md w-full animate-in slide-in-from-top-5 duration-300">
          <div
            className={`p-4 rounded-2xl border flex items-start gap-3 shadow-2xl ${
              notification.type === 'success'
                ? 'border-[#1FCB8C]/50 bg-[#141B2E] text-slate-100'
                : 'border-slate-700 bg-[#141B2E] text-slate-100'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-[#1FCB8C] shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <h4 className="font-bold text-sm text-white">
                {notification.title}
              </h4>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                {notification.message}
              </p>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="text-slate-500 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Left Side: Auth Form Section */}
      <section className="w-full md:w-[48%] lg:w-[42%] bg-[#0B1120] flex flex-col justify-between p-6 sm:p-8 lg:p-10 overflow-y-auto min-h-screen">
        {/* Top Header Branding & Back Button */}
        <div className="w-full mb-4 flex items-center justify-between">
          <div onClick={onNavigateToMarketplace} className="cursor-pointer">
            <BrandLogo />
          </div>
          {onNavigateToMarketplace && (
            <button
              onClick={onNavigateToMarketplace}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#1FCB8C] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#1FCB8C]" />
              <span>Back to market</span>
            </button>
          )}
        </div>

        {/* Auth Card Box */}
        <div className="w-full max-w-md mx-auto my-auto py-2">
          <div className="bg-[#141B2E] rounded-3xl p-6 sm:p-7 border border-slate-800 shadow-2xl relative">
            <AuthTabs activeTab={activeTab} setActiveTab={setActiveTab} />

            {activeTab === 'login' ? (
              <LoginForm
                onSubmit={handleLoginSubmit}
                onForgotPassword={onNavigateToForgotPassword}
                onSocialAuth={(provider) => handleSocialAuth(provider)}
              />
            ) : (
              <SignUpForm
                onSubmit={handleSignUpSubmit}
                onSocialAuth={(provider, role) => handleSocialAuth(provider, role)}
              />
            )}
          </div>

          {/* Trust Badges */}
          <TrustBadges />
        </div>

        {/* Footer info */}
        <footer className="mt-6 text-center border-t border-slate-800/80 pt-3">
          <p className="text-[11px] font-mono text-slate-500">
            © {new Date().getFullYear()} Green Ticket Hub. Eco-friendly resale.
          </p>
        </footer>
      </section>

      {/* Right Side: Hero Showcase */}
      <HeroSection />
    </main>
  );
}
