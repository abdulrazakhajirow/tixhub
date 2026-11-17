import React, { useMemo, useState } from 'react';
import GlobalHeader from '../../components/common/GlobalHeader';
import { ArrowLeft, HelpCircle, Search, Send } from 'lucide-react';

const topics = [
  {
    group: 'Buying help',
    items: [
      ['How do I choose a ticket?', 'Open an event, compare the location, seller trust, transfer method and final total, then continue to checkout.'],
      ['Where do purchased tickets appear?', 'Purchases are saved to your account and appear in My Tickets on any device you log in from.'],
    ],
  },
  {
    group: 'Selling help',
    items: [
      ['Can I sell with the same account?', 'Yes. One TixHub account can buy tickets, sell tickets and manage account settings.'],
      ['When does my listing go live?', 'Immediately after automated checks: the event exists, the price is not above face value + 30%, and the ticket file is a PDF, JPG or PNG under 5 MB.'],
    ],
  },
  {
    group: 'Payment',
    items: [
      ['Will my card be charged?', 'No. TixHub is a university project and uses test cards only, so no real charge is made.'],
      ['Are fees final?', 'The marketplace fee is 6% of the ticket price and is shown before you pay.'],
    ],
  },
  {
    group: 'Ticket access',
    items: [
      ['Can I view a real QR code?', 'No. TixHub never shows barcodes, QR codes or personal ticket data on the website.'],
      ['What does transfer pending mean?', 'Your payment is confirmed and the seller is transferring the ticket. Click Confirm received in My Tickets when it arrives.'],
    ],
  },
];

export default function SupportPage({
  user,
  onNavigateToMarketplace,
  onNavigateToEvents,
  onNavigateToCategories,
  onNavigateToSell,
  onNavigateToAuth,
  onNavigateToStubs,
  onNavigateToProfile,
  onNavigateToDashboard,
  onNavigateToSettings,
  onNavigateToReview,
  onNavigateToSupport,
  onNavigateBack,
  onSearchSubmit,
  onLogout,
}) {
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const filteredTopics = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return topics;
    return topics
      .map((topic) => ({
        ...topic,
        items: topic.items.filter(([question, answer]) => `${topic.group} ${question} ${answer}`.toLowerCase().includes(needle)),
      }))
      .filter((topic) => topic.items.length);
  }, [query]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] pb-20 text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606] md:pb-0">
      <GlobalHeader
        activeTab="account"
        user={user}
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToEvents={onNavigateToEvents}
        onNavigateToCategories={onNavigateToCategories}
        onNavigateToSell={onNavigateToSell}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToProfile={onNavigateToProfile}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToSettings={onNavigateToSettings}
        onNavigateToReview={onNavigateToReview}
        onNavigateToSupport={onNavigateToSupport}
        onSearchSubmit={onSearchSubmit}
        onLogout={onLogout}
      />
      <main className="mx-auto w-full max-w-[1100px] px-5 py-8 sm:px-8 lg:px-10">
        <button
          onClick={() => onNavigateBack?.('dashboard')}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#F4F3EE]/12 px-3 text-sm font-black text-[#A4AAA6] hover:text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <header className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">Help & Support</p>
            <h1 className="mt-3 font-['Space_Grotesk'] text-4xl font-black leading-none text-[#F4F3EE] sm:text-6xl">Get help with TixHub.</h1>
            <p className="mt-4 max-w-2xl text-sm font-semibold leading-6 text-[#A4AAA6]">
              Help for buying, selling, checkout and ticket access.
            </p>
          </div>
          <form role="search" className="relative">
            <label htmlFor="support-search" className="sr-only">Search support topics</label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#68E6A0]" />
            <input
              id="support-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search support topics"
              className="min-h-12 w-full bg-[#101313] pl-11 pr-4 text-sm font-bold text-[#F4F3EE] outline-none ring-1 ring-[#F4F3EE]/10 focus:ring-2 focus:ring-[#68E6A0]"
            />
          </form>
        </header>

        <section className="mt-8 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {filteredTopics.length ? filteredTopics.map((topic) => (
              <section key={topic.group} className="bg-[#101313] p-5">
                <h2 className="font-['Space_Grotesk'] text-xl font-black text-[#F4F3EE]">{topic.group}</h2>
                <div className="mt-4 space-y-3">
                  {topic.items.map(([question, answer]) => (
                    <details key={question} className="bg-[#050606] p-4">
                      <summary className="cursor-pointer text-sm font-black text-[#F4F3EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]">{question}</summary>
                      <p className="mt-3 text-sm font-semibold leading-6 text-[#A4AAA6]">{answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )) : (
              <div className="bg-[#101313] p-8 text-center">
                <HelpCircle className="mx-auto h-8 w-8 text-[#68E6A0]" />
                <h2 className="mt-4 font-['Space_Grotesk'] text-2xl font-black">No support topics found.</h2>
                <p className="mt-2 text-sm font-semibold text-[#A4AAA6]">Try buying, selling, payment or ticket access.</p>
              </div>
            )}
          </div>

          <aside className="bg-[#101313] p-5">
            <h2 className="font-['Space_Grotesk'] text-2xl font-black">Contact form demo</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-[#A4AAA6]">This form demonstrates support messaging. It does not send a real support ticket.</p>
            <label className="mt-5 block">
              <span className="mb-2 block text-sm font-black">Message</span>
              <textarea
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setSubmitted(false);
                }}
                className="min-h-32 w-full bg-[#050606] p-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 ring-[#F4F3EE]/10 focus:ring-2 focus:ring-[#68E6A0]"
                placeholder="Describe the issue you want help with."
              />
            </label>
            <button
              onClick={() => setSubmitted(true)}
              disabled={!message.trim()}
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#68E6A0] px-4 text-sm font-black text-[#050606] disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Send className="h-4 w-4" />
              Simulate message
            </button>
            {submitted && (
              <p role="status" className="mt-4 bg-[#050606] p-3 text-sm font-bold text-[#F4F3EE]">
                Support messages are not sent yet in this version. Please contact us by email instead.
              </p>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}
