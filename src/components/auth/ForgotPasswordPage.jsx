import React, { useState } from 'react';
import BrandLogo from './BrandLogo';
import TrustBadges from './TrustBadges';
import HeroSection from './HeroSection';
import {
  ArrowLeft,
  Mail,
  CheckCircle2,
  KeyRound,
  RotateCw,
  Send
} from 'lucide-react';

export default function ForgotPasswordPage({
  onNavigateToMarketplace,
  onNavigateToAuth
}) {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(1); // 1: form, 2: confirmation
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setStep(2);
    }
  };

  const handleResend = () => {
    setIsResending(true);
    setTimeout(() => {
      setIsResending(false);
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 4000);
    }, 1200);
  };

  return (
    <main className="flex min-h-screen w-full bg-[#0B1120] text-slate-100 overflow-x-hidden font-sans">

      {/* Left Side: Auth Form Section */}
      <section className="w-full md:w-[48%] lg:w-[42%] bg-[#0B1120] flex flex-col justify-between p-6 sm:p-8 lg:p-10 overflow-y-auto min-h-screen">

        {/* Top Header Branding & Back Button */}
        <div className="w-full mb-4 flex items-center justify-between">
          <div onClick={onNavigateToMarketplace} className="cursor-pointer">
            <BrandLogo />
          </div>
          <button
            onClick={onNavigateToAuth}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#1FCB8C] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#1FCB8C]" />
            <span>Back to sign in</span>
          </button>
        </div>

        {/* Form Card Box */}
        <div className="w-full max-w-md mx-auto my-auto py-2">
          <div className="bg-[#141B2E] rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative space-y-6">

            {step === 1 ? (
              /* STEP 1: EMAIL INPUT FORM */
              <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
                {/* Header Icon & Title */}
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#1FCB8C]/15 border border-[#1FCB8C]/30 flex items-center justify-center text-[#1FCB8C]">
                    <KeyRound className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="font-['Space_Grotesk'] text-2xl font-bold text-white tracking-tight">
                      Reset your password
                    </h1>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1">
                      Enter your registered email address and we'll send you a secure link to reset your password.
                    </p>
                  </div>
                </div>

                {/* Reset Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
                      EMAIL ADDRESS
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-4 py-3.5 pl-10 bg-[#0B1120] border border-slate-800 focus:border-[#1FCB8C] rounded-xl text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
                      />
                      <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 rounded-xl bg-[#1FCB8C] hover:bg-[#1bb87e] text-[#0B1120] font-bold text-sm shadow-lg shadow-[#1FCB8C]/25 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    <span>Send reset link</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            ) : (
              /* STEP 2: CONFIRMATION STATE */
              <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
                {/* Header Icon & Title */}
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#1FCB8C]/15 border border-[#1FCB8C]/30 flex items-center justify-center text-[#1FCB8C]">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="font-['Space_Grotesk'] text-2xl font-bold text-white tracking-tight">
                      Check your email
                    </h1>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1">
                      We've sent a password reset link to{' '}
                      <span className="text-[#1FCB8C] font-mono font-bold">{email}</span>. Please check your inbox.
                    </p>
                  </div>
                </div>

                {/* Sub-Card Notice */}
                <div className="bg-[#0B1120] border border-slate-800 rounded-2xl p-4 space-y-2 text-xs text-slate-400">
                  <p className="leading-relaxed">
                    Didn't receive the email? Check your spam folder or request a new reset link below.
                  </p>
                  {resendSuccess && (
                    <p className="text-[#1FCB8C] font-semibold text-[11px] pt-1">
                      ✓ A new reset link has been sent to your email!
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="space-y-3 pt-1">
                  <button
                    onClick={handleResend}
                    disabled={isResending}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#0B1120] border border-slate-800 hover:border-[#1FCB8C] text-[#1FCB8C] font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <RotateCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                    <span>{isResending ? 'Resending...' : 'Resend reset link'}</span>
                  </button>

                  <button
                    onClick={onNavigateToAuth}
                    className="w-full py-3.5 px-6 rounded-xl bg-transparent hover:bg-slate-800 text-slate-300 hover:text-white font-bold text-xs transition-all cursor-pointer text-center block"
                  >
                    Back to sign in
                  </button>
                </div>
              </div>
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
