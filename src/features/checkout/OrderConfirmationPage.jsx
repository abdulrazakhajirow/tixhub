import React from 'react';
import GlobalHeader from '../../components/common/GlobalHeader';
import { Calendar, CheckCircle2, Download, ShieldCheck, TicketCheck } from 'lucide-react';

export default function OrderConfirmationPage({
  order,
  ticket,
  user,
  onNavigateToMarketplace,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToStubs,
  onNavigateToDashboard,
  onNavigateToProfile,
  onNavigateToSettings,
  onNavigateToReview,
  onSearchSubmit,
  onLogout,
}) {
  const eventTitle = ticket?.matchTitle || ticket?.eventTitle || ticket?.title || order?.match || 'Sound Valley Live';
  const reference = order?.orderId || 'TXH-CONF-8849';
  const total = order?.totalAmount || ticket?.totalFormatted || 'SAR 572';


  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] pb-20 text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606] md:pb-0">
      <GlobalHeader
        activeTab="stubs"
        user={user}
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToProfile={onNavigateToProfile}
        onNavigateToSettings={onNavigateToSettings}
        onNavigateToReview={onNavigateToReview}
        onSearchSubmit={onSearchSubmit}
        onLogout={onLogout}
      />

      <main className="mx-auto grid min-h-[calc(100vh-76px)] w-full max-w-[980px] place-items-center px-5 py-12 sm:px-8">
        <section className="w-full rounded-[24px] border border-[#F4F3EE]/10 bg-[#101313] p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#68E6A0]/30 bg-[#68E6A0]/12 text-[#68E6A0]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">Prototype purchase complete</p>
              <h1 className="mt-3 font-['Space_Grotesk'] text-4xl font-black leading-none text-[#F4F3EE] sm:text-6xl">Your order is recorded.</h1>
              <p className="mt-4 max-w-xl text-sm font-semibold leading-6 text-[#A4AAA6]">
                No real payment was charged and no real ticket was transferred. This confirmation shows how TixHub would summarize a completed prototype purchase.
              </p>
            </div>
            <div className="rounded-2xl border border-[#F4F3EE]/10 bg-[#050606] p-4 sm:min-w-[220px]">
              <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#A4AAA6]">Order reference</p>
              <p className="mt-2 font-mono text-sm font-black text-[#F4F3EE]">{reference}</p>
              <p className="mt-5 text-[11px] font-black uppercase tracking-[0.16em] text-[#A4AAA6]">Final total</p>
              <p className="mt-2 font-['Space_Grotesk'] text-3xl font-black text-[#F2B766]">{total}</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <article className="rounded-[20px] border border-[#F4F3EE]/10 bg-[#050606] p-5">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">Event</p>
              <h2 className="mt-3 font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">{eventTitle}</h2>
              <div className="mt-5 grid gap-3 text-sm font-bold text-[#A4AAA6] sm:grid-cols-2">
                <span className="inline-flex items-center gap-2"><Calendar className="h-4 w-4 text-[#68E6A0]" />Saturday, 24 October · 20:30</span>
                <span className="inline-flex items-center gap-2"><TicketCheck className="h-4 w-4 text-[#68E6A0]" />Ticket delivery pending review</span>
              </div>
            </article>

            <article className="rounded-[20px] border border-[#68E6A0]/20 bg-[#143D36]/30 p-5">
              <ShieldCheck className="h-5 w-5 text-[#68E6A0]" />
              <h2 className="mt-3 font-['Space_Grotesk'] text-2xl font-black text-[#F4F3EE]">Marketplace safety note</h2>
              <p className="mt-3 text-sm font-semibold leading-6 text-[#A4AAA6]">
                Prototype records never expose barcodes, QR codes, personal ticket data or real transfer access.
              </p>
            </article>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button onClick={onNavigateToStubs} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#68E6A0] px-6 text-sm font-black text-[#050606] focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <TicketCheck className="h-4 w-4" />
              View My Tickets
            </button>
            <button onClick={onNavigateToMarketplace} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#F4F3EE]/14 px-6 text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">
              Browse Events
            </button>
            <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#F4F3EE]/14 px-6 text-sm font-black text-[#A4AAA6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">
              <Download className="h-4 w-4" />
              Download prototype receipt
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
