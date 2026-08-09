import React, { useEffect, useRef } from 'react';
import GlobalHeader from './GlobalHeader';
import { ArrowLeft, Search } from 'lucide-react';

export default function NotFoundPage({
  user,
  onNavigateToLanding,
  onNavigateToMarketplace,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToLogin,
  onNavigateToRegister,
  onNavigateToStubs,
  onNavigateToDashboard,
  onNavigateToProfile,
  onNavigateToSettings,
  onNavigateToReview,
  onSearchSubmit,
  onLogout,
}) {
  const mainRef = useRef(null);

  useEffect(() => {
    mainRef.current?.focus();
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <GlobalHeader
        activeTab="marketplace"
        user={user}
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToLogin={onNavigateToLogin}
        onNavigateToRegister={onNavigateToRegister}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToProfile={onNavigateToProfile}
        onNavigateToSettings={onNavigateToSettings}
        onNavigateToReview={onNavigateToReview}
        onSearchSubmit={onSearchSubmit}
        onLogout={onLogout}
      />
      <main ref={mainRef} tabIndex={-1} className="mx-auto grid min-h-[calc(100vh-80px)] w-full max-w-3xl place-items-center px-5 py-12 outline-none sm:px-8">
        <section className="w-full overflow-hidden bg-[#101313]">
          <div className="relative h-32 sm:h-40" aria-hidden="true">
            <picture>
              <source media="(max-width: 640px)" srcSet="/photography/not-found-mobile.webp" />
              <img
                src="/photography/not-found-desktop.webp"
                alt=""
                width="900"
                height="360"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </picture>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,6,0.28),rgba(16,19,19,0.94))]" />
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#68E6A0]">404</p>
            <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-black text-[#F4F3EE]">Page not found</h1>
            <p className="mt-3 text-sm font-semibold leading-6 text-[#A4AAA6]">
              This route does not exist in the Green Ticket Hub prototype. Return home or browse available events.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button onClick={onNavigateToLanding} className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#F4F3EE]/14 px-5 text-sm font-black text-[#F4F3EE]">
                <ArrowLeft className="h-4 w-4" />
                Return home
              </button>
              <button onClick={onNavigateToMarketplace} className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#68E6A0] px-5 text-sm font-black text-[#050606]">
                <Search className="h-4 w-4" />
                Browse all events
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
