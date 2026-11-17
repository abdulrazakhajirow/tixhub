import React from 'react';
import BrandLogo from './BrandLogo';
import { ArrowLeft, KeyRound } from 'lucide-react';

export default function ForgotPasswordPage({
  onNavigateToMarketplace,
  onNavigateToAuth,
}) {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1180px] flex-col px-5 py-6 sm:px-8">
        <header className="flex items-center justify-between">
          <button onClick={onNavigateToMarketplace} className="text-left">
            <BrandLogo />
          </button>
          <button onClick={onNavigateToAuth} className="inline-flex min-h-11 items-center gap-2 text-sm font-black text-[#A4AAA6] hover:text-[#F4F3EE]">
            <ArrowLeft className="h-4 w-4 text-[#68E6A0]" />
            Return to Login
          </button>
        </header>

        <section className="grid flex-1 place-items-center py-10">
          <div className="w-full max-w-[480px] bg-[#101313] p-6 sm:p-8">
            <div className="grid h-12 w-12 place-items-center bg-[#050606] text-[#68E6A0]">
              <KeyRound className="h-6 w-6" />
            </div>
            <p className="mt-5 text-xs font-black uppercase tracking-[0.2em] text-[#68E6A0]">Password recovery</p>
            <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-black text-[#F4F3EE]">Recovery not connected</h1>
            <p className="mt-3 text-sm font-semibold leading-6 text-[#A4AAA6]">
              Password reset by email is not available yet. Return to Login, or change your password in Settings once you are logged in.
            </p>
            <button onClick={onNavigateToAuth} className="mt-6 min-h-12 w-full bg-[#68E6A0] px-5 text-sm font-black text-[#050606]">
              Return to Login
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
