import React, { useEffect, useMemo, useRef, useState } from 'react';
import GlobalHeader from '../../components/common/GlobalHeader';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  FileUp,
  Search,
  X,
} from 'lucide-react';
import { prototypeEvents } from '../../data/events';
import { ticketsApi } from '../../api/client';
import { readJson, readText, removeItem, storageKeys, writeJson, writeText } from '../../storage/prototypeStorage';
import { eventKind, formatSellLocation, locationSchema } from '../../utils/ticketLocation';

// Events come from the API (loaded at start-up into prototypeEvents).
// range = smart price suggestion, cap = face value + 30% (FR4).
const fixtures = prototypeEvents.map((event) => {
  const [rangeMin, rangeMax] = String(event.marketRange || '').replace('SAR ', '').split('-').map((value) => Number(value));
  const hasRange = Number.isFinite(rangeMin) && Number.isFinite(rangeMax);
  return {
    id: event.id,
    homeTeam: event.title,
    awayTeam: event.type,
    competition: event.category,
    title: event.title,
    date: event.date,
    matchDate: event.isoDate || prototypeDateToIso(event.date),
    kickoff: event.kickoff,
    stadium: event.venueName,
    venue: `${event.venueName}, ${event.city}`,
    city: event.city,
    country: event.country,
    range: hasRange ? [rangeMin, rangeMax] : null,
    cap: event.resaleCap || (hasRange ? rangeMax : null),
    suggested: event.suggestedPrice || null,
    comparables: event.comparablePrices || [],
    faceValue: event.faceValue || null,
  };
});

const steps = [
  { id: 0, short: 'Enter Event', title: 'Which event is your ticket for?' },
  { id: 1, short: 'Ticket Details', title: 'Tell us about your ticket.' },
  { id: 2, short: 'Upload Ticket', title: 'Upload your ticket for review.' },
  { id: 3, short: 'Price Suggestion', title: 'Choose your listing price.' },
  { id: 4, short: 'Review', title: 'Review your listing.' },
];

const initialForm = {
  fixtureId: '',
  ignoredFixtureId: '',
  homeTeam: '',
  awayTeam: '',
  competition: '',
  matchDate: '',
  kickoff: '',
  stadium: '',
  city: '',
  country: 'Saudi Arabia',
  stand: '',
  section: '',
  row: '',
  seatStart: '',
  seatEnd: '',
  quantity: '1',
  together: true,
  format: 'Mobile transfer',
  originalPrice: '',
  restrictions: '',
  price: '540',
  authorised: false,
  accurate: false,
  reviewRequired: false,
};

export default function SellPage({ user, onNavigateToMarketplace, onNavigateToAuth, onNavigateToDashboard, onNavigateToStubs, onNavigateToProfile, onNavigateToSettings, onNavigateToReview, onSearchSubmit, onLogout }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [query, setQuery] = useState('');
  const [errors, setErrors] = useState({});
  const [upload, setUpload] = useState({ status: 'idle', fileName: '', error: '' });
  const [submission, setSubmission] = useState({ status: 'idle', reference: '', error: '' });
  const ticketFileRef = useRef(null);
  const [draftNotice, setDraftNotice] = useState('');
  const [hasStoredDraft, setHasStoredDraft] = useState(() => Boolean(readText(storageKeys.sellDraft)));
  const [previewOpen, setPreviewOpen] = useState(false);
  const uploadInputRef = useRef(null);
  const priceInputRef = useRef(null);
  const didMountRef = useRef(false);
  const [correction, setCorrection] = useState(() => readCorrection());

  useEffect(() => {
    if (hasStoredDraft) return;
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    writeJson(storageKeys.sellDraft, { form, upload: upload.fileName ? upload : { status: 'idle', fileName: '', error: '' } });
    setDraftNotice('Draft saved');
    const timer = window.setTimeout(() => setDraftNotice(''), 1200);
    return () => window.clearTimeout(timer);
  }, [form, upload, hasStoredDraft]);

  const possibleFixture = findPossibleFixture(form);
  const selectedFixture = fixtures.find((fixture) => fixture.id === form.fixtureId);
  const matchStatus = selectedFixture ? 'Existing marketplace event' : 'New Event — Requires Review';
  const pricing = useMemo(() => calculatePricing(form.price), [form.price]);
  const progress = Math.round(((step + 1) / steps.length) * 100);
  const currentErrors = validateStep(step, form, upload, selectedFixture);
  const actionDisabled = submission.status === 'loading' || (step !== 3 && Object.keys(currentErrors).length > 0);

  useEffect(() => {
    if (!correction) return;
    setStep(correction.step ?? 1);
    setErrors((current) => ({ ...current, [correction.field]: correction.message }));
    setForm((current) => ({
      ...current,
      homeTeam: correction.match || current.homeTeam,
      competition: correction.category || current.competition,
      stadium: correction.venue?.split(',')[0] || current.stadium,
      city: correction.venue?.split(',')[1]?.trim() || current.city,
    }));
  }, [correction]);

  const updateForm = (key, value) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (['homeTeam', 'awayTeam', 'matchDate', 'kickoff', 'stadium', 'city'].includes(key)) {
        next.fixtureId = '';
        next.ignoredFixtureId = '';
      }
      return next;
    });
    setErrors((current) => ({ ...current, [key]: '' }));
    if (correction?.field === key && String(value).trim()) {
      removeItem(storageKeys.sellCorrection);
      setCorrection(null);
    }
  };

  const applyFixture = (fixture) => {
    setForm((current) => ({
      ...current,
      fixtureId: fixture.id,
      ignoredFixtureId: '',
      homeTeam: fixture.homeTeam,
      awayTeam: fixture.awayTeam,
      competition: fixture.competition,
      matchDate: fixture.matchDate,
      kickoff: fixture.kickoff,
      stadium: fixture.stadium,
      city: fixture.city,
      country: fixture.country,
      price: fixture.suggested ? String(fixture.suggested) : current.price,
      originalPrice: current.originalPrice || (fixture.faceValue ? String(fixture.faceValue) : ''),
    }));
    setErrors((current) => ({ ...current, match: '' }));
  };

  const rejectFixture = (fixture) => {
    setForm((current) => ({ ...current, fixtureId: '', ignoredFixtureId: fixture.id }));
  };

  const continueStep = () => {
    const nextErrors = validateStep(step, form, upload, selectedFixture);
    setErrors(nextErrors);
    if (step === 3 && nextErrors.price) {
      window.setTimeout(() => priceInputRef.current?.focus(), 0);
    }
    if (Object.keys(nextErrors).length > 0) return;
    if (step === 4) {
      submitListing();
      return;
    }
    setStep((current) => Math.min(current + 1, 4));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToStep = (nextStep) => {
    if (nextStep > step) return;
    setStep(nextStep);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadDraft = () => {
    const draft = readJson(storageKeys.sellDraft, null);
    if (!draft) return;
    setForm({ ...initialForm, ...draft.form });
    setUpload(draft.upload || { status: 'idle', fileName: '', error: '' });
    setHasStoredDraft(false);
    setDraftNotice('Draft restored');
  };

  const discardDraft = () => {
    if (!window.confirm('Discard the saved listing draft?')) return;
    removeItem(storageKeys.sellDraft);
    setForm(initialForm);
    setUpload({ status: 'idle', fileName: '', error: '' });
    setHasStoredDraft(false);
    setStep(0);
  };

  const handleFile = (file) => {
    if (!file) return;
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      setUpload({ status: 'invalid', fileName: file.name, error: 'Use a PDF, JPG or PNG file.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUpload({ status: 'invalid', fileName: file.name, error: 'The file must be 5 MB or smaller.' });
      return;
    }
    // The file is kept in memory and sent to the server with the listing.
    ticketFileRef.current = file;
    setUpload({ status: 'ready', fileName: file.name, error: '' });
  };

  const retryUpload = () => {
    if (!upload.fileName) return;
    setUpload({ status: 'uploading', fileName: upload.fileName, error: '' });
    window.setTimeout(() => {
      setUpload({ status: 'ready', fileName: upload.fileName, error: '' });
    }, 700);
  };

  // FR3: send the listing (and ticket file) to POST /api/tickets.
  const submitListing = () => {
    setSubmission({ status: 'loading', reference: '', error: '' });
    ticketsApi.create(buildListingFormData(form, ticketFileRef.current))
      .then(({ listing }) => {
        setSubmission({ status: 'success', reference: listing.reference, error: '' });
        removeItem(storageKeys.sellDraft);
      })
      .catch((error) => {
        setSubmission({ status: 'error', reference: '', error: error.message });
      });
  };

  if (submission.status === 'success') {
    return (
      <SellShell user={user} onLogout={onLogout} onNavigateToMarketplace={onNavigateToMarketplace} onNavigateToAuth={onNavigateToAuth} onNavigateToDashboard={onNavigateToDashboard} onNavigateToStubs={onNavigateToStubs} onNavigateToProfile={onNavigateToProfile} onNavigateToSettings={onNavigateToSettings} onNavigateToReview={onNavigateToReview} onSearchSubmit={onSearchSubmit}>
        <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
          <div className="bg-[#101313] p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#68E6A0]">Listing is live.</p>
            <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-black text-[#F4F3EE]">LISTING PUBLISHED.</h1>
            <div className="mt-6 grid gap-3 text-sm font-bold text-[#A4AAA6]">
              <SummaryLine label="Reference" value={submission.reference} />
              <SummaryLine label="Event" value={matchTitle(form)} />
              <SummaryLine label="Ticket" value={formatSellLocation(form)} />
              <SummaryLine label="Entered price" value={`SAR ${pricing.price}`} />
              <SummaryLine label="Status" value="Active · passed automated checks" />
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => {
                  writeText(storageKeys.accountPreferredTab, 'listings');
                  onNavigateToDashboard();
                }}
                className="min-h-12 bg-[#68E6A0] px-5 text-sm font-black text-[#050606]"
              >
                View My Listings
              </button>
              <button onClick={onNavigateToMarketplace} className="min-h-12 border border-[#F4F3EE]/14 px-5 text-sm font-black text-[#F4F3EE]">Return to Events</button>
            </div>
          </div>
        </main>
      </SellShell>
    );
  }

  return (
    <SellShell user={user} onLogout={onLogout} onNavigateToMarketplace={onNavigateToMarketplace} onNavigateToAuth={onNavigateToAuth} onNavigateToDashboard={onNavigateToDashboard} onNavigateToStubs={onNavigateToStubs} onNavigateToProfile={onNavigateToProfile} onNavigateToSettings={onNavigateToSettings} onNavigateToReview={onNavigateToReview} onSearchSubmit={onSearchSubmit}>
      <main className="mx-auto w-full max-w-[1440px] px-5 pb-28 pt-8 sm:px-8 lg:px-12 lg:pb-16">
        <header className="border-b border-[#F4F3EE]/10 pb-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-stretch">
            <div>
              <button onClick={onNavigateToMarketplace} className="mb-5 inline-flex items-center gap-2 text-sm font-black text-[#68E6A0]">
                <ArrowLeft className="h-4 w-4" />
                Back to Events
              </button>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">Sell a ticket</p>
              <h1 className="mt-3 font-['Space_Grotesk'] text-5xl font-black leading-none text-[#F4F3EE] sm:text-6xl">
                LIST IT WITH<br />CONFIDENCE.
              </h1>
              <p className="mt-4 max-w-xl text-base font-semibold leading-7 text-[#A4AAA6]">
                Create a clear, verified event ticket listing in a few guided steps.
              </p>
              <p className="mt-3 text-sm font-bold text-[#F4F3EE]">You can review every detail before publishing.</p>
              {(hasStoredDraft || draftNotice) && (
                <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-bold">
                  {hasStoredDraft && <button onClick={loadDraft} className="border border-[#68E6A0]/35 px-3 py-2 text-[#68E6A0]">Continue draft</button>}
                  {hasStoredDraft && <button onClick={discardDraft} className="px-3 py-2 text-[#A4AAA6]">Discard draft</button>}
                  {draftNotice && <span className="text-[#A4AAA6]">{draftNotice}</span>}
                </div>
              )}
            </div>
            <div className="relative min-h-36 overflow-hidden bg-[#101313] sm:min-h-44 lg:min-h-full" aria-hidden="true">
              <img
                src="/event-imagery/category-panels.png"
                alt=""
                width="2172"
                height="724"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: '63% center' }}
              />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(20,61,54,0.22),rgba(5,6,6,0.72))]" />
            </div>
          </div>
        </header>

        <MobileProgress step={step} progress={progress} />

        <section className="mt-8 grid gap-6 lg:grid-cols-[20%_minmax(0,50%)_30%] lg:items-start">
          <StepNavigator step={step} progress={progress} onStep={goToStep} />

          <section className="min-w-0 bg-[#101313] p-5 sm:p-6">
            <StepContent
              step={step}
              form={form}
              updateForm={updateForm}
              fixtures={fixtures}
              selectedFixture={selectedFixture}
              possibleFixture={possibleFixture}
              matchStatus={matchStatus}
              applyFixture={applyFixture}
              rejectFixture={rejectFixture}
              query={query}
              setQuery={setQuery}
              errors={errors}
              upload={upload}
              handleFile={handleFile}
              uploadInputRef={uploadInputRef}
              setUpload={setUpload}
              retryUpload={retryUpload}
              pricing={pricing}
              priceInputRef={priceInputRef}
              setStep={setStep}
              submission={submission}
              correction={correction}
            />
          </section>

          <aside className="hidden lg:block">
            <div className="sticky top-6 bg-[#101313] p-5">
              <ListingPreview form={form} selectedFixture={selectedFixture} upload={upload} pricing={pricing} matchStatus={matchStatus} />
            </div>
          </aside>
        </section>

        <section className="mt-5 lg:hidden">
          <button
            onClick={() => setPreviewOpen((current) => !current)}
            className="flex min-h-12 w-full items-center justify-between bg-[#101313] px-4 text-sm font-black text-[#F4F3EE]"
            aria-expanded={previewOpen}
          >
            Preview listing
            <ChevronDown className={`h-4 w-4 transition-transform ${previewOpen ? 'rotate-180' : ''}`} />
          </button>
          {previewOpen && (
            <div className="mt-2 bg-[#101313] p-4">
              <ListingPreview form={form} selectedFixture={selectedFixture} upload={upload} pricing={pricing} matchStatus={matchStatus} />
            </div>
          )}
        </section>

        <div className="sticky bottom-0 z-40 -mx-5 mt-6 border-t border-[#F4F3EE]/10 bg-[#101313] px-5 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setStep((current) => Math.max(current - 1, 0))}
              disabled={step === 0}
              className="min-h-12 border border-[#F4F3EE]/14 px-4 text-sm font-black text-[#F4F3EE] disabled:opacity-40"
            >
              Back
            </button>
            <button
              onClick={continueStep}
              disabled={actionDisabled}
              className="min-h-12 bg-[#68E6A0] px-4 text-sm font-black text-[#050606] disabled:opacity-60"
            >
              {step === 4 ? 'PUBLISH LISTING' : 'Continue'}
            </button>
          </div>
        </div>

        <div className="mt-6 hidden items-center justify-between lg:flex">
          <button
            onClick={() => setStep((current) => Math.max(current - 1, 0))}
            disabled={step === 0}
            className="min-h-12 border border-[#F4F3EE]/14 px-5 text-sm font-black text-[#F4F3EE] disabled:opacity-40"
          >
            Back
          </button>
          <button
            onClick={continueStep}
            disabled={actionDisabled}
            className="min-h-12 bg-[#68E6A0] px-6 text-sm font-black text-[#050606] disabled:opacity-60"
          >
            {step === 4 ? (submission.status === 'loading' ? 'Submitting...' : 'PUBLISH LISTING') : 'Continue'}
          </button>
        </div>
      </main>
    </SellShell>
  );
}

function SellShell({ children, user, onLogout, onNavigateToMarketplace, onNavigateToAuth, onNavigateToDashboard, onNavigateToStubs, onNavigateToProfile, onNavigateToSettings, onNavigateToReview, onSearchSubmit }) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <GlobalHeader
        activeTab="sell"
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToSell={() => {}}
        onNavigateToAuth={onNavigateToAuth}
        onNavigateToStubs={onNavigateToStubs}
        onNavigateToDashboard={onNavigateToDashboard}
        onNavigateToProfile={onNavigateToProfile}
        onNavigateToSettings={onNavigateToSettings}
        onNavigateToReview={onNavigateToReview}
        onSearchSubmit={onSearchSubmit}
        onLogout={onLogout}
        user={user}
      />
      {children}
    </div>
  );
}

function StepNavigator({ step, progress, onStep }) {
  return (
    <aside className="hidden bg-[#101313] p-5 lg:block">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">Progress</p>
      <div className="mt-4 h-2 bg-[#050606]">
        <div className="h-full bg-[#68E6A0]" style={{ width: `${progress}%` }} />
      </div>
      <ol className="mt-6 space-y-2">
        {steps.map((item) => {
          const isCompleted = item.id < step;
          const isCurrent = item.id === step;
          return (
            <li key={item.id}>
              <button
                onClick={() => onStep(item.id)}
                disabled={item.id > step}
                className={`flex w-full items-center gap-3 px-2 py-3 text-left text-sm font-black disabled:cursor-not-allowed disabled:opacity-45 ${
                  isCurrent ? 'bg-[#050606] text-[#F4F3EE]' : isCompleted ? 'text-[#68E6A0]' : 'text-[#A4AAA6]'
                }`}
              >
                <span>{String(item.id + 1).padStart(2, '0')}</span>
                <span>{item.short}</span>
                {isCompleted && <Check className="ml-auto h-4 w-4" />}
              </button>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function MobileProgress({ step, progress }) {
  return (
    <div className="mt-6 bg-[#101313] p-4 lg:hidden">
      <div className="flex items-center justify-between text-sm font-black">
        <span>Step {step + 1} of 5</span>
        <span className="text-[#68E6A0]">{steps[step].short}</span>
      </div>
      <div className="mt-3 h-2 bg-[#050606]">
        <div className="h-full bg-[#68E6A0]" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

function StepContent(props) {
  const { step } = props;
  return (
    <div>
      <h2 className="font-['Space_Grotesk'] text-3xl font-black text-[#F4F3EE]">{steps[step].title}</h2>
      {step === 0 && <SelectMatchStep {...props} />}
      {step === 1 && <SeatDetailsStep {...props} />}
      {step === 2 && <VerifyTicketStep {...props} />}
      {step === 3 && <PriceStep {...props} />}
      {step === 4 && <ReviewStep {...props} />}
    </div>
  );
}

function SelectMatchStep({ fixtures, selectedFixture, possibleFixture, form, updateForm, applyFixture, rejectFixture, errors }) {
  const typedText = `${form.homeTeam} ${form.awayTeam} ${form.stadium} ${form.city}`.trim().toLowerCase();
  const suggestions = typedText.length < 2
    ? []
    : fixtures.filter((fixture) => {
      const text = `${fixture.homeTeam} ${fixture.awayTeam} ${fixture.stadium} ${fixture.city}`.toLowerCase();
      return text.includes(typedText) || typedText.split(/\s+/).some((part) => part.length > 2 && text.includes(part));
    }).slice(0, 3);

  return (
    <div className="mt-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Event name" required value={form.homeTeam} error={errors.homeTeam} onChange={(value) => updateForm('homeTeam', value)} placeholder="Sound Valley Live: Raneem" />
        <TextField label="Performer, opponent or production" required value={form.awayTeam} error={errors.awayTeam} onChange={(value) => updateForm('awayTeam', value)} placeholder="Arena concert, football match or theatre show" />
        <TextField label="Category or competition" value={form.competition} onChange={(value) => updateForm('competition', value)} placeholder="Concerts, Sports, Theatre and comedy" />
        <TextField label="Event date" required type="date" value={form.matchDate} error={errors.matchDate} onChange={(value) => updateForm('matchDate', value)} />
        <TextField label="Start time" required type="time" value={form.kickoff} error={errors.kickoff} onChange={(value) => updateForm('kickoff', value)} />
        <TextField label="Venue" required value={form.stadium} error={errors.stadium} onChange={(value) => updateForm('stadium', value)} placeholder="Riyadh Arena" />
        <TextField label="City" required value={form.city} error={errors.city} onChange={(value) => updateForm('city', value)} placeholder="Riyadh" />
        <TextField label="Country" required value={form.country} error={errors.country} onChange={(value) => updateForm('country', value)} placeholder="Saudi Arabia" />
      </div>

      {suggestions.length > 0 && !selectedFixture && (
        <div className="bg-[#050606] p-4">
          <p className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-[#A4AAA6]">
            <Search className="h-4 w-4 text-[#68E6A0]" />
            Suggestions
          </p>
          <div className="space-y-2">
            {suggestions.map((fixture) => (
              <button
                key={fixture.id}
                onClick={() => applyFixture(fixture)}
                className="w-full p-3 text-left text-sm font-bold text-[#F4F3EE] ring-1 ring-[#F4F3EE]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68E6A0]"
              >
                {fixture.title}
                <span className="block pt-1 text-xs text-[#A4AAA6]">{fixture.date} · {fixture.kickoff} · {fixture.venue}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {possibleFixture && !selectedFixture && (
        <div className="bg-[#050606] p-4 ring-1 ring-[#68E6A0]/35">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#68E6A0]">Possible event found</p>
          <p className="mt-3 font-['Space_Grotesk'] text-xl font-black text-[#F4F3EE]">{possibleFixture.title}</p>
          <p className="mt-2 text-sm font-bold text-[#A4AAA6]">{possibleFixture.date} · {possibleFixture.kickoff} · {possibleFixture.venue}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={() => applyFixture(possibleFixture)} className="bg-[#68E6A0] px-4 py-3 text-sm font-black text-[#050606]">Use this event</button>
            <button onClick={() => rejectFixture(possibleFixture)} className="border border-[#F4F3EE]/14 px-4 py-3 text-sm font-black text-[#F4F3EE]">This is not my event</button>
          </div>
        </div>
      )}

      {!selectedFixture && isMatchDetailsComplete(form) && (!possibleFixture || form.ignoredFixtureId === possibleFixture.id) && (
        <div className="bg-[#050606] p-4">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#F2B766]">New Event — Requires Review</p>
          <p className="mt-2 text-sm font-semibold leading-6 text-[#A4AAA6]">
            This submission can continue for review, but it will not automatically create a public marketplace event.
          </p>
        </div>
      )}

      {selectedFixture && (
        <div className="bg-[#050606] p-4">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#68E6A0]">Existing marketplace event</p>
          <p className="mt-2 text-sm font-bold text-[#F4F3EE]">{selectedFixture.title}</p>
        </div>
      )}
      <FieldError message={errors.match} />
    </div>
  );
}

function SeatDetailsStep({ form, updateForm, errors, correction }) {
  const quantity = Number(form.quantity) || 1;
  const schema = locationSchema({ category: form.competition, type: form.awayTeam });
  const kind = eventKind(`${form.competition} ${form.awayTeam}`);
  const correctionId = correction ? `${correction.field}-correction` : undefined;
  return (
    <div className="mt-6 grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {schema.fields.map((field) => field.options ? (
          <SelectField
            key={field.key}
            label={field.label}
            required
            value={form[field.key]}
            error={errors[field.key]}
            correction={correction?.field === field.key ? correction.message : ''}
            correctionId={correctionId}
            onChange={(value) => updateForm(field.key, value)}
            options={['', ...field.options]}
          />
        ) : (
          <TextField
            key={field.key}
            label={field.key === 'seatStart' && quantity > 1 ? 'First seat number' : field.label}
            required
            value={form[field.key]}
            error={errors[field.key]}
            correction={correction?.field === field.key ? correction.message : ''}
            correctionId={correctionId}
            onChange={(value) => updateForm(field.key, value)}
            placeholder={field.placeholder}
          />
        ))}
        {quantity > 1 && kind !== 'festival' && <TextField label="Last seat number" required value={form.seatEnd} error={errors.seatEnd} onChange={(value) => updateForm('seatEnd', value)} placeholder="12" />}
        <TextField label="Number of tickets" required type="number" min="1" max="8" value={form.quantity} error={errors.quantity} onChange={(value) => updateForm('quantity', value)} placeholder="2" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {kind !== 'festival' && <SelectField label="Seats together" required value={form.together ? 'Yes' : 'No'} onChange={(value) => updateForm('together', value === 'Yes')} options={['Yes', 'No']} />}
        <SelectField label="Ticket type" required value={form.format} onChange={(value) => updateForm('format', value)} options={['Mobile transfer', 'Digital ticket', 'Physical ticket']} />
        <TextField label="Original purchase price" type="number" min="0" value={form.originalPrice} onChange={(value) => updateForm('originalPrice', value)} placeholder="Optional SAR amount" />
      </div>
      <label className="block">
        <span className="mb-2 block text-sm font-black text-[#F4F3EE]">Any important ticket restrictions</span>
        <textarea
          value={form.restrictions}
          onChange={(event) => updateForm('restrictions', event.target.value)}
          placeholder="Optional. Example: restricted view, entry gate, age policy."
          className="min-h-28 w-full bg-[#050606] px-3 py-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 ring-[#F4F3EE]/10 focus:ring-2 focus:ring-[#68E6A0]"
        />
      </label>
    </div>
  );
}

function VerifyTicketStep({ upload, handleFile, uploadInputRef, setUpload, retryUpload, errors }) {
  const uploadStatus = {
    idle: 'Ready for review',
    uploading: 'Uploading prototype file...',
    ready: 'File received · Verification pending',
    invalid: 'Invalid file',
    error: 'Upload error',
  }[upload.status];

  return (
    <div className="mt-6 space-y-5">
      <p className="text-sm font-semibold leading-6 text-[#A4AAA6]">
        This is a prototype verification step. Upload a PDF, JPG or PNG so the listing can be reviewed. Avoid exposing unnecessary personal information.
      </p>
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          handleFile(event.dataTransfer.files?.[0]);
        }}
        className="bg-[#050606] p-6 text-center ring-1 ring-[#F4F3EE]/10"
      >
        <FileUp className="mx-auto h-9 w-9 text-[#68E6A0]" />
        <p className="mt-3 font-black text-[#F4F3EE]">Drag and drop your ticket file</p>
        <p className="mt-1 text-sm font-semibold text-[#A4AAA6]">PDF, JPG or PNG · prototype upload only</p>
        <input
          ref={uploadInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className="sr-only"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
        <button onClick={() => uploadInputRef.current?.click()} className="mt-4 bg-[#68E6A0] px-5 py-3 text-sm font-black text-[#050606]">Choose file</button>
      </div>
      <div className="bg-[#050606] p-4">
        <p className="font-black text-[#F4F3EE]">{uploadStatus}</p>
        {upload.fileName && <p className="mt-1 text-sm font-bold text-[#A4AAA6]">{upload.fileName}</p>}
        {upload.status === 'uploading' && <div className="mt-3 h-2 bg-[#101313]"><div className="h-full w-2/3 bg-[#68E6A0]" /></div>}
        {(upload.status === 'ready' || upload.status === 'invalid' || upload.status === 'error') && (
          <div className="mt-4 flex flex-wrap gap-3">
            {upload.status === 'error' && <button onClick={retryUpload} className="bg-[#68E6A0] px-4 py-2 text-sm font-black text-[#050606]">Retry</button>}
            <button onClick={() => uploadInputRef.current?.click()} className="border border-[#F4F3EE]/14 px-4 py-2 text-sm font-black text-[#F4F3EE]">Replace file</button>
            <button onClick={() => setUpload({ status: 'idle', fileName: '', error: '' })} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-black text-[#A4AAA6]"><X className="h-4 w-4" />Remove</button>
          </div>
        )}
        {upload.error && <FieldError message={upload.error} />}
        <FieldError message={errors.upload} />
      </div>
    </div>
  );
}

function PriceStep({ form, updateForm, selectedFixture, pricing, errors, priceInputRef }) {
  const range = selectedFixture?.range;
  const cap = selectedFixture?.cap;
  const price = Number(form.price);
  const capError = cap && price > cap
    ? `Your asking price of SAR ${price} exceeds the permitted maximum of SAR ${cap}. Reduce the price to continue.`
    : '';
  const position = range
    ? Number(form.price) < range[0] ? 'Below range' : Number(form.price) > range[1] ? 'Above range' : 'Fair range'
    : 'Not enough data';
  return (
    <div className="mt-6 space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm font-black text-[#F4F3EE]">Seller’s ticket price <Required /></span>
        <span className="flex min-h-16 items-center bg-[#050606] px-4 ring-1 ring-[#F4F3EE]/10 focus-within:ring-2 focus-within:ring-[#68E6A0]">
          <input
            value={form.price}
            ref={priceInputRef}
            onChange={(event) => updateForm('price', event.target.value)}
            inputMode="numeric"
            id="seller-price"
            aria-invalid={Boolean(errors.price || capError)}
            aria-describedby={errors.price || capError ? 'seller-price-error' : undefined}
            className="w-full bg-transparent font-['Space_Grotesk'] text-4xl font-black text-[#F2B766] outline-none"
            aria-label="Seller ticket price in SAR"
          />
          <span className="font-black text-[#F2B766]">SAR</span>
        </span>
        <FieldError id="seller-price-error" message={errors.price || capError} />
      </label>
      {range ? (
        <div className="bg-[#050606] p-4">
          <p className="text-sm font-black text-[#F4F3EE]">Suggested price: SAR {selectedFixture.suggested || range[0]} · range SAR {range[0]}–{range[1]}</p>
          <p className="mt-1 text-xs font-semibold text-[#A4AAA6]">Based on recent sales and current demand for this event. Maximum allowed: SAR {cap} (face value + 30%).</p>
          <div className="mt-4 grid grid-cols-3 text-center text-xs font-black">
            {['Below range', 'Fair range', 'Above range'].map((item) => (
              <span key={item} className={`py-2 ${position === item ? 'bg-[#68E6A0] text-[#050606]' : 'bg-[#101313] text-[#A4AAA6]'}`}>{item}</span>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-[#050606] p-4">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#F2B766]">Not enough market data</p>
          <p className="mt-2 text-sm font-semibold leading-6 text-[#A4AAA6]">
            We don’t have enough comparable listings to suggest an accurate price. You can still enter your preferred price for review.
          </p>
        </div>
      )}
      <div className="grid gap-3 bg-[#050606] p-4 text-sm font-bold">
        <SummaryLine label="Your price" value={`SAR ${pricing.price}`} />
        <SummaryLine label="Estimated marketplace fee" value={`SAR ${pricing.fee}`} />
        <SummaryLine label="Buyer total" value={`SAR ${pricing.total}`} />
        <SummaryLine label="Seller receives" value={`SAR ${pricing.sellerReceives}`} />
      </div>
      {range && selectedFixture.comparables?.length > 0 && <div className="bg-[#050606] p-4 text-sm font-semibold text-[#A4AAA6]">Similar listings: {selectedFixture.comparables.map((value) => `SAR ${value}`).join(' · ')}</div>}
    </div>
  );
}

function ReviewStep({ form, upload, pricing, errors, updateForm, setStep, submission, matchStatus }) {
  return (
    <div className="mt-6 space-y-5">
      {submission.status === 'error' && (
        <div className="flex gap-3 bg-[#E87064]/10 p-4 text-sm font-bold text-[#F4F3EE]">
          <AlertTriangle className="h-5 w-5 text-[#E87064]" />
          {submission.error || 'Submission failed. Retry after checking your details.'}
        </div>
      )}
      <div className="grid gap-3 bg-[#050606] p-4 text-sm font-bold">
        <EditableSummary label="Event" value={matchTitle(form)} onEdit={() => setStep(0)} />
        <EditableSummary label="Category or competition" value={form.competition || 'Not provided'} onEdit={() => setStep(0)} />
        <EditableSummary label="Date and start time" value={`${form.matchDate} · ${form.kickoff}`} onEdit={() => setStep(0)} />
        <EditableSummary label="Venue, city and country" value={`${form.stadium}, ${form.city}, ${form.country}`} onEdit={() => setStep(0)} />
        <EditableSummary label="Event status" value={matchStatus} onEdit={() => setStep(0)} />
        <EditableSummary label="Ticket" value={formatSellLocation(form)} onEdit={() => setStep(1)} />
        <EditableSummary label="Quantity" value={form.quantity} onEdit={() => setStep(1)} />
        <EditableSummary label="Ticket type" value={form.format} onEdit={() => setStep(1)} />
        <EditableSummary label="Uploaded-file status" value={upload.status === 'ready' ? 'File received · Verification pending' : 'Ready for review'} onEdit={() => setStep(2)} />
        <EditableSummary label="Seller’s price" value={`SAR ${pricing.price}`} onEdit={() => setStep(3)} />
        <SummaryLine label="Estimated fee" value={`SAR ${pricing.fee}`} />
        <SummaryLine label="Estimated seller proceeds" value={`SAR ${pricing.sellerReceives}`} />
        <SummaryLine label="Buyer-facing total" value={`SAR ${pricing.total}`} />
      </div>
      <div className="space-y-3">
        <CheckField label="I confirm that these event and ticket details are accurate." checked={form.accurate} onChange={(value) => updateForm('accurate', value)} error={errors.accurate} />
        <CheckField label="I confirm that I am authorised to list this ticket." checked={form.authorised} onChange={(value) => updateForm('authorised', value)} error={errors.authorised} />
        <CheckField label="I understand that the listing may require review." checked={form.reviewRequired} onChange={(value) => updateForm('reviewRequired', value)} error={errors.reviewRequired} />
      </div>
    </div>
  );
}

function ListingPreview({ form, selectedFixture, upload, pricing, matchStatus }) {
  return (
    <div>
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#68E6A0]">Live preview</p>
      <div className="mt-4 overflow-hidden bg-[#050606]">
        <div className="h-28 bg-[linear-gradient(135deg,#143D36,#101313)] p-4">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#68E6A0]">{form.competition || selectedFixture?.competition || 'Event details'}</p>
          <p className="mt-2 font-['Space_Grotesk'] text-xl font-black text-[#F4F3EE]">{matchTitle(form) || 'Your event appears here'}</p>
        </div>
        <div className="p-4">
          <p className="text-sm font-bold text-[#A4AAA6]">{form.matchDate || 'Event date'} · {form.kickoff || 'Start time'} · {form.stadium || 'Venue'}, {form.city || 'City'}</p>
          <p className="mt-2 text-xs font-black uppercase tracking-[0.14em] text-[#F2B766]">{matchStatus}</p>
          <p className="mt-3 font-black text-[#F4F3EE]">{formatSellLocation(form)}</p>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#A4AAA6]">Buyer total</p>
              <p className="font-['Space_Grotesk'] text-3xl font-black text-[#F2B766]">SAR {pricing.total}</p>
            </div>
            <span className="text-xs font-black text-[#68E6A0]">{upload.status === 'ready' ? 'Pending review' : 'Ready for review'}</span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs font-semibold leading-5 text-[#A4AAA6]">Public previews never show ticket barcodes, QR codes or sensitive reference numbers.</p>
    </div>
  );
}

function TextField({ label, value, onChange, error, correction, correctionId, required = false, ...props }) {
  const describedBy = correction ? correctionId : undefined;
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-[#F4F3EE]">{label} {required && <Required />}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={describedBy}
        className={`min-h-12 w-full bg-[#050606] px-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 focus:ring-2 focus:ring-[#68E6A0] ${correction ? 'ring-[#F2B766]' : 'ring-[#F4F3EE]/10'}`}
        {...props}
      />
      <FieldError message={error} />
      {correction && <CorrectionNotice id={correctionId} message={correction} />}
    </label>
  );
}

function SelectField({ label, value, onChange, options, error, correction, correctionId, required = false }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-[#F4F3EE]">{label} {required && <Required />}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={correction ? correctionId : undefined}
        className={`min-h-12 w-full bg-[#050606] px-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 focus:ring-2 focus:ring-[#68E6A0] ${correction ? 'ring-[#F2B766]' : 'ring-[#F4F3EE]/10'}`}
      >
        {options.map((option) => <option key={option} value={option}>{option || 'Select'}</option>)}
      </select>
      <FieldError message={error} />
      {correction && <CorrectionNotice id={correctionId} message={correction} />}
    </label>
  );
}

function CheckField({ label, checked, onChange, error }) {
  return (
    <label className="block bg-[#050606] p-4">
      <span className="flex items-start gap-3 text-sm font-bold text-[#F4F3EE]">
        <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-5 w-5 accent-[#68E6A0]" />
        {label}
      </span>
      <FieldError message={error} />
    </label>
  );
}

function EditableSummary({ label, value, onEdit }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#F4F3EE]/10 pb-3">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[#A4AAA6]">{label}</p>
        <p className="mt-1 text-[#F4F3EE]">{value}</p>
      </div>
      <button onClick={onEdit} className="text-sm font-black text-[#68E6A0]">Edit</button>
    </div>
  );
}

function SummaryLine({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-[#A4AAA6]">{label}</span>
      <span className="text-right text-[#F4F3EE]">{value}</span>
    </div>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return <p id={id} className="mt-2 text-sm font-bold text-[#E87064]">{message}</p>;
}

function CorrectionNotice({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 border-l-2 border-[#F2B766] pl-3 text-sm font-bold text-[#F4F3EE]">
      Requested correction: {message}
    </p>
  );
}

function Required() {
  return <span className="text-[#F2B766]" aria-label="required">*</span>;
}

function calculatePricing(rawPrice) {
  const price = Math.max(0, Number(rawPrice) || 0);
  const fee = Math.round(price * 0.06);
  return {
    price,
    fee,
    total: price + fee,
    sellerReceives: Math.max(0, price - fee),
  };
}

function matchTitle(form) {
  if (!form.homeTeam && !form.awayTeam) return '';
  if (!form.awayTeam) return form.homeTeam || '';
  return `${form.homeTeam || 'Event'} · ${form.awayTeam}`;
}

function isMatchDetailsComplete(form) {
  return ['homeTeam', 'awayTeam', 'matchDate', 'kickoff', 'stadium', 'city', 'country'].every((key) => String(form[key]).trim());
}

function findPossibleFixture(form) {
  if (!isMatchDetailsComplete(form)) return null;
  return fixtures.find((fixture) => {
    if (fixture.id === form.ignoredFixtureId) return false;
    const teamsMatch = normalize(fixture.homeTeam) === normalize(form.homeTeam) && normalize(fixture.awayTeam) === normalize(form.awayTeam);
    const scheduleMatch = fixture.matchDate === form.matchDate && fixture.kickoff === form.kickoff;
    const venueMatch = normalize(fixture.stadium) === normalize(form.stadium) && normalize(fixture.city) === normalize(form.city);
    return teamsMatch && scheduleMatch && venueMatch;
  }) || null;
}

function normalize(value) {
  return String(value).trim().toLowerCase().replace(/\s+/g, ' ');
}

function buildListingFormData(form, file) {
  const data = new FormData();
  if (form.fixtureId) data.append('eventId', form.fixtureId);
  // Used only when the seller typed in an event that is not in the catalogue yet.
  data.append('title', form.homeTeam);
  data.append('category', form.competition || 'Sports');
  data.append('type', form.awayTeam || '');
  data.append('eventDate', form.matchDate);
  data.append('kickoff', form.kickoff);
  data.append('venueName', form.stadium);
  data.append('city', form.city);
  data.append('country', form.country);
  data.append('stand', form.stand || '');
  data.append('section', form.section || '');
  data.append('row', form.row || '');
  data.append('seatStart', form.seatStart || '');
  data.append('seatEnd', form.seatEnd || '');
  data.append('quantity', form.quantity);
  data.append('transferType', form.format || 'Mobile transfer');
  data.append('originalPrice', form.originalPrice || '');
  data.append('price', form.price);
  data.append('locationDisplay', formatSellLocation(form));
  data.append('location', JSON.stringify({ stand: form.stand, section: form.section, row: form.row, seatStart: form.seatStart, seatEnd: form.seatEnd, restrictions: form.restrictions }));
  if (file) data.append('ticketFile', file);
  return data;
}

function validateStep(step, form, upload, selectedFixture) {
  const errors = {};
  if (step === 0) {
    ['homeTeam', 'awayTeam', 'matchDate', 'kickoff', 'stadium', 'city', 'country'].forEach((key) => {
      if (!String(form[key]).trim()) errors[key] = 'Required.';
    });
    const possibleFixture = findPossibleFixture(form);
    if (possibleFixture && !form.fixtureId && form.ignoredFixtureId !== possibleFixture.id) {
      errors.match = 'Review the possible event before continuing.';
    }
  }
  if (step === 1) {
    const requiredFields = locationSchema({ category: form.competition, type: form.awayTeam }).fields.map((field) => field.key);
    requiredFields.forEach((key) => {
      if (!String(form[key]).trim()) errors[key] = 'Required.';
    });
    const quantity = Number(form.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 8) errors.quantity = 'Enter 1 to 8 tickets.';
    if (eventKind(`${form.competition} ${form.awayTeam}`) !== 'festival' && quantity > 1 && !String(form.seatEnd).trim()) errors.seatEnd = 'Add the last seat number.';
  }
  if (step === 2 && upload.status !== 'ready') errors.upload = 'Upload a valid prototype ticket file before continuing.';
  if (step === 3) {
    const price = Number(form.price);
    if (!Number.isFinite(price) || price <= 0) errors.price = 'Enter a valid SAR price.';
    const cap = selectedFixture?.cap;
    if (Number.isFinite(price) && cap && price > cap) {
      errors.price = `Your asking price of SAR ${price} exceeds the permitted maximum of SAR ${cap}. Reduce the price to continue.`;
    }
  }
  if (step === 4) {
    if (!form.authorised) errors.authorised = 'Required before submitting.';
    if (!form.accurate) errors.accurate = 'Required before submitting.';
    if (!form.reviewRequired) errors.reviewRequired = 'Required before submitting.';
  }
  return errors;
}

function readCorrection() {
  const value = readJson(storageKeys.sellCorrection, null);
  if (!value?.field || !value?.message) return null;
  return value;
}

function prototypeDateToIso(dateLabel) {
  const [, day, month] = String(dateLabel).match(/(\d{1,2})\s+([A-Za-z]+)/) || [];
  const monthIndex = {
    January: '01',
    February: '02',
    March: '03',
    April: '04',
    May: '05',
    June: '06',
    July: '07',
    August: '08',
    September: '09',
    October: '10',
    November: '11',
    December: '12',
  }[month];
  if (!day || !monthIndex) return '';
  return `2026-${monthIndex}-${String(day).padStart(2, '0')}`;
}
