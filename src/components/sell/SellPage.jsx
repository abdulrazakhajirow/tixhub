import React, { useEffect, useMemo, useRef, useState } from 'react';
import GlobalHeader from '../common/GlobalHeader';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  FileUp,
  Search,
  X,
} from 'lucide-react';

const fixtures = [
  {
    id: 'RF-JW-1024',
    homeTeam: 'Riyadh Falcons',
    awayTeam: 'Jeddah Waves',
    competition: 'Prototype Saudi Matchday',
    title: 'Riyadh Falcons vs Jeddah Waves',
    date: 'Saturday, 24 October',
    matchDate: '2026-10-24',
    kickoff: '20:30',
    stadium: 'Kingdom Arena',
    venue: 'Kingdom Arena, Riyadh',
    city: 'Riyadh',
    country: 'Saudi Arabia',
    range: [505, 580],
  },
  {
    id: 'DL-ES-1101',
    homeTeam: 'Desert Lions',
    awayTeam: 'Eastern Stars',
    competition: 'Prototype Cup Night',
    title: 'Desert Lions vs Eastern Stars',
    date: 'Friday, 1 November',
    matchDate: '2026-11-01',
    kickoff: '21:00',
    stadium: 'Prince Abdullah Al Faisal Stadium',
    venue: 'Prince Abdullah Al Faisal Stadium, Jeddah',
    city: 'Jeddah',
    country: 'Saudi Arabia',
    range: [390, 455],
  },
  {
    id: 'CU-RSA-1107',
    homeTeam: 'Capital United',
    awayTeam: 'Red Sea Athletic',
    competition: 'Prototype Derby',
    title: 'Capital United vs Red Sea Athletic',
    date: 'Thursday, 7 November',
    matchDate: '2026-11-07',
    kickoff: '19:45',
    stadium: 'Al-Awwal Park',
    venue: 'Al-Awwal Park, Riyadh',
    city: 'Riyadh',
    country: 'Saudi Arabia',
    range: [505, 610],
  },
  {
    id: 'NK-CFC-1115',
    homeTeam: 'Najd Knights',
    awayTeam: 'Coastal FC',
    competition: 'Prototype League Fixture',
    title: 'Najd Knights vs Coastal FC',
    date: 'Friday, 15 November',
    matchDate: '2026-11-15',
    kickoff: '20:15',
    stadium: 'Mrsool Park',
    venue: 'Mrsool Park, Riyadh',
    city: 'Riyadh',
    country: 'Saudi Arabia',
    range: [280, 360],
  },
  {
    id: 'KC-OU-1122',
    homeTeam: 'Kingdom Club',
    awayTeam: 'Oasis United',
    competition: 'Prototype Matchday',
    title: 'Kingdom Club vs Oasis United',
    date: 'Friday, 22 November',
    matchDate: '2026-11-22',
    kickoff: '18:50',
    stadium: 'King Abdullah Sports City',
    venue: 'King Abdullah Sports City, Jeddah',
    city: 'Jeddah',
    country: 'Saudi Arabia',
    range: [335, 420],
  },
];

const steps = [
  { id: 0, short: 'Enter Match', title: 'Which match is your ticket for?' },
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

const draftKey = 'greenticket-sell-draft-v1';

export default function SellPage({ onNavigateToMarketplace, onNavigateToAuth, onNavigateToDashboard }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [query, setQuery] = useState('');
  const [errors, setErrors] = useState({});
  const [upload, setUpload] = useState({ status: 'idle', fileName: '', error: '' });
  const [submission, setSubmission] = useState({ status: 'idle', reference: '' });
  const [draftNotice, setDraftNotice] = useState('');
  const [hasStoredDraft, setHasStoredDraft] = useState(() => Boolean(window.localStorage.getItem(draftKey)));
  const [previewOpen, setPreviewOpen] = useState(false);
  const uploadInputRef = useRef(null);
  const didMountRef = useRef(false);

  useEffect(() => {
    if (hasStoredDraft) return;
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    const payload = JSON.stringify({ form, upload: upload.fileName ? upload : { status: 'idle', fileName: '', error: '' } });
    window.localStorage.setItem(draftKey, payload);
    setDraftNotice('Draft saved');
    const timer = window.setTimeout(() => setDraftNotice(''), 1200);
    return () => window.clearTimeout(timer);
  }, [form, upload, hasStoredDraft]);

  const possibleFixture = findPossibleFixture(form);
  const selectedFixture = fixtures.find((fixture) => fixture.id === form.fixtureId);
  const matchStatus = selectedFixture ? 'Existing fixture match' : 'New Match — Requires Review';
  const pricing = useMemo(() => calculatePricing(form.price), [form.price]);
  const progress = Math.round(((step + 1) / steps.length) * 100);
  const actionDisabled = submission.status === 'loading' || Object.keys(validateStep(step, form, upload)).length > 0;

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
    }));
    setErrors((current) => ({ ...current, match: '' }));
  };

  const rejectFixture = (fixture) => {
    setForm((current) => ({ ...current, fixtureId: '', ignoredFixtureId: fixture.id }));
  };

  const continueStep = () => {
    const nextErrors = validateStep(step, form, upload);
    setErrors(nextErrors);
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
    const rawDraft = window.localStorage.getItem(draftKey);
    if (!rawDraft) return;
    try {
      const draft = JSON.parse(rawDraft);
      setForm({ ...initialForm, ...draft.form });
      setUpload(draft.upload || { status: 'idle', fileName: '', error: '' });
      setHasStoredDraft(false);
      setDraftNotice('Draft restored');
    } catch {
      setHasStoredDraft(false);
    }
  };

  const discardDraft = () => {
    if (!window.confirm('Discard the saved listing draft?')) return;
    window.localStorage.removeItem(draftKey);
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
    setUpload({ status: 'uploading', fileName: file.name, error: '' });
    window.setTimeout(() => {
      if (file.name.toLowerCase().includes('error')) {
        setUpload({ status: 'error', fileName: file.name, error: 'Prototype upload failed. Retry or choose another file.' });
        return;
      }
      setUpload({ status: 'ready', fileName: file.name, error: '' });
    }, 700);
  };

  const retryUpload = () => {
    if (!upload.fileName) return;
    setUpload({ status: 'uploading', fileName: upload.fileName, error: '' });
    window.setTimeout(() => {
      setUpload({ status: 'ready', fileName: upload.fileName, error: '' });
    }, 700);
  };

  const submitListing = () => {
    setSubmission({ status: 'loading', reference: '' });
    window.setTimeout(() => {
      if (form.section.toLowerCase() === 'error') {
        setSubmission({ status: 'error', reference: '' });
        return;
      }
      const reference = `GTH-LIST-${Math.floor(1000 + Math.random() * 9000)}`;
      setSubmission({ status: 'success', reference });
      window.localStorage.removeItem(draftKey);
    }, 800);
  };

  if (submission.status === 'success') {
    return (
      <SellShell onNavigateToMarketplace={onNavigateToMarketplace} onNavigateToAuth={onNavigateToAuth}>
        <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
          <div className="bg-[#101313] p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#68E6A0]">Listing submitted for review.</p>
            <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-black text-[#F4F3EE]">LISTING SUBMITTED FOR REVIEW.</h1>
            <div className="mt-6 grid gap-3 text-sm font-bold text-[#A4AAA6]">
              <SummaryLine label="Reference" value={submission.reference} />
              <SummaryLine label="Match" value={matchTitle(form)} />
              <SummaryLine label="Seat" value={`${form.stand} Stand · Section ${form.section} · Row ${form.row} · Seat ${seatLabel(form)}`} />
              <SummaryLine label="Entered price" value={`SAR ${pricing.price}`} />
              <SummaryLine label="Review status" value="Verification pending" />
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button onClick={onNavigateToDashboard} className="min-h-12 bg-[#68E6A0] px-5 text-sm font-black text-[#050606]">View My Listings</button>
              <button onClick={onNavigateToMarketplace} className="min-h-12 border border-[#F4F3EE]/14 px-5 text-sm font-black text-[#F4F3EE]">Return to Matches</button>
            </div>
          </div>
        </main>
      </SellShell>
    );
  }

  return (
    <SellShell onNavigateToMarketplace={onNavigateToMarketplace} onNavigateToAuth={onNavigateToAuth}>
      <main className="mx-auto w-full max-w-[1440px] px-5 pb-28 pt-8 sm:px-8 lg:px-12 lg:pb-16">
        <header className="border-b border-[#F4F3EE]/10 pb-6">
          <button onClick={onNavigateToMarketplace} className="mb-5 inline-flex items-center gap-2 text-sm font-black text-[#68E6A0]">
            <ArrowLeft className="h-4 w-4" />
            Back to Matches
          </button>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-[#68E6A0]">Sell a ticket</p>
          <h1 className="mt-3 font-['Space_Grotesk'] text-5xl font-black leading-none text-[#F4F3EE] sm:text-6xl">
            LIST IT WITH<br />CONFIDENCE.
          </h1>
          <p className="mt-4 max-w-xl text-base font-semibold leading-7 text-[#A4AAA6]">
            Create a clear, verified football ticket listing in a few guided steps.
          </p>
          <p className="mt-3 text-sm font-bold text-[#F4F3EE]">You can review every detail before publishing.</p>
          {(hasStoredDraft || draftNotice) && (
            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-bold">
              {hasStoredDraft && <button onClick={loadDraft} className="border border-[#68E6A0]/35 px-3 py-2 text-[#68E6A0]">Continue draft</button>}
              {hasStoredDraft && <button onClick={discardDraft} className="px-3 py-2 text-[#A4AAA6]">Discard draft</button>}
              {draftNotice && <span className="text-[#A4AAA6]">{draftNotice}</span>}
            </div>
          )}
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
              setStep={setStep}
              submission={submission}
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
              {step === 4 ? 'SUBMIT FOR REVIEW' : 'Continue'}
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
            {step === 4 ? (submission.status === 'loading' ? 'Submitting...' : 'SUBMIT LISTING FOR REVIEW') : 'Continue'}
          </button>
        </div>
      </main>
    </SellShell>
  );
}

function SellShell({ children, onNavigateToMarketplace, onNavigateToAuth }) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050606] text-[#F4F3EE] selection:bg-[#68E6A0] selection:text-[#050606]">
      <GlobalHeader
        activeTab="sell"
        onNavigateToMarketplace={onNavigateToMarketplace}
        onNavigateToSell={() => {}}
        onNavigateToAuth={onNavigateToAuth}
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
        <TextField label="Home team" required value={form.homeTeam} error={errors.homeTeam} onChange={(value) => updateForm('homeTeam', value)} placeholder="Riyadh Falcons" />
        <TextField label="Away team" required value={form.awayTeam} error={errors.awayTeam} onChange={(value) => updateForm('awayTeam', value)} placeholder="Jeddah Waves" />
        <TextField label="Competition" value={form.competition} onChange={(value) => updateForm('competition', value)} placeholder="Prototype Saudi Matchday" />
        <TextField label="Match date" required type="date" value={form.matchDate} error={errors.matchDate} onChange={(value) => updateForm('matchDate', value)} />
        <TextField label="Kickoff time" required type="time" value={form.kickoff} error={errors.kickoff} onChange={(value) => updateForm('kickoff', value)} />
        <TextField label="Stadium" required value={form.stadium} error={errors.stadium} onChange={(value) => updateForm('stadium', value)} placeholder="Kingdom Arena" />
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
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#68E6A0]">Possible match found</p>
          <p className="mt-3 font-['Space_Grotesk'] text-xl font-black text-[#F4F3EE]">{possibleFixture.title}</p>
          <p className="mt-2 text-sm font-bold text-[#A4AAA6]">{possibleFixture.date} · {possibleFixture.kickoff} · {possibleFixture.venue}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={() => applyFixture(possibleFixture)} className="bg-[#68E6A0] px-4 py-3 text-sm font-black text-[#050606]">Use this match</button>
            <button onClick={() => rejectFixture(possibleFixture)} className="border border-[#F4F3EE]/14 px-4 py-3 text-sm font-black text-[#F4F3EE]">This is not my match</button>
          </div>
        </div>
      )}

      {!selectedFixture && isMatchDetailsComplete(form) && (!possibleFixture || form.ignoredFixtureId === possibleFixture.id) && (
        <div className="bg-[#050606] p-4">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#F2B766]">New Match — Requires Review</p>
          <p className="mt-2 text-sm font-semibold leading-6 text-[#A4AAA6]">
            This submission can continue for review, but it will not automatically create a public marketplace fixture.
          </p>
        </div>
      )}

      {selectedFixture && (
        <div className="bg-[#050606] p-4">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#68E6A0]">Existing fixture match</p>
          <p className="mt-2 text-sm font-bold text-[#F4F3EE]">{selectedFixture.title}</p>
        </div>
      )}
      <FieldError message={errors.match} />
    </div>
  );
}

function SeatDetailsStep({ form, updateForm, errors }) {
  const quantity = Number(form.quantity) || 1;
  return (
    <div className="mt-6 grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Stand" required value={form.stand} error={errors.stand} onChange={(value) => updateForm('stand', value)} options={['', 'North', 'South', 'East', 'West', 'Not shown on ticket']} />
        <TextField label="Section" required value={form.section} error={errors.section} onChange={(value) => updateForm('section', value)} placeholder="N2 or Not shown on ticket" />
        <TextField label="Row" required value={form.row} error={errors.row} onChange={(value) => updateForm('row', value)} placeholder="C or Not shown on ticket" />
        <TextField label={quantity > 1 ? 'First seat number' : 'Seat number'} required value={form.seatStart} error={errors.seatStart} onChange={(value) => updateForm('seatStart', value)} placeholder="11" />
        {quantity > 1 && <TextField label="Last seat number" required value={form.seatEnd} error={errors.seatEnd} onChange={(value) => updateForm('seatEnd', value)} placeholder="12" />}
        <TextField label="Number of tickets" required type="number" min="1" max="8" value={form.quantity} error={errors.quantity} onChange={(value) => updateForm('quantity', value)} placeholder="2" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Seats together" required value={form.together ? 'Yes' : 'No'} onChange={(value) => updateForm('together', value === 'Yes')} options={['Yes', 'No']} />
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

function PriceStep({ form, updateForm, selectedFixture, pricing, errors }) {
  const range = selectedFixture?.range;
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
            onChange={(event) => updateForm('price', event.target.value)}
            inputMode="numeric"
            className="w-full bg-transparent font-['Space_Grotesk'] text-4xl font-black text-[#F2B766] outline-none"
            aria-label="Seller ticket price in SAR"
          />
          <span className="font-black text-[#F2B766]">SAR</span>
        </span>
        <FieldError message={errors.price} />
      </label>
      {range ? (
        <div className="bg-[#050606] p-4">
          <p className="text-sm font-black text-[#F4F3EE]">Suggested prototype range: SAR {range[0]}–{range[1]}</p>
          <p className="mt-1 text-xs font-semibold text-[#A4AAA6]">Based on comparable prototype listings for this fixture and section.</p>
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
      {range && <div className="bg-[#050606] p-4 text-sm font-semibold text-[#A4AAA6]">Similar prototype listings: SAR 525 · SAR 540 · SAR 560</div>}
    </div>
  );
}

function ReviewStep({ form, upload, pricing, errors, updateForm, setStep, submission, matchStatus }) {
  return (
    <div className="mt-6 space-y-5">
      {submission.status === 'error' && (
        <div className="flex gap-3 bg-[#E87064]/10 p-4 text-sm font-bold text-[#F4F3EE]">
          <AlertTriangle className="h-5 w-5 text-[#E87064]" />
          Prototype submission failed. Retry after checking your details.
        </div>
      )}
      <div className="grid gap-3 bg-[#050606] p-4 text-sm font-bold">
        <EditableSummary label="Home team vs away team" value={matchTitle(form)} onEdit={() => setStep(0)} />
        <EditableSummary label="Competition" value={form.competition || 'Not provided'} onEdit={() => setStep(0)} />
        <EditableSummary label="Date and kickoff" value={`${form.matchDate} · ${form.kickoff}`} onEdit={() => setStep(0)} />
        <EditableSummary label="Stadium, city and country" value={`${form.stadium}, ${form.city}, ${form.country}`} onEdit={() => setStep(0)} />
        <EditableSummary label="Fixture status" value={matchStatus} onEdit={() => setStep(0)} />
        <EditableSummary label="Seat" value={`${form.stand} Stand · Section ${form.section} · Row ${form.row} · Seat ${seatLabel(form)}`} onEdit={() => setStep(1)} />
        <EditableSummary label="Quantity" value={form.quantity} onEdit={() => setStep(1)} />
        <EditableSummary label="Ticket type" value={form.format} onEdit={() => setStep(1)} />
        <EditableSummary label="Uploaded-file status" value={upload.status === 'ready' ? 'File received · Verification pending' : 'Ready for review'} onEdit={() => setStep(2)} />
        <EditableSummary label="Seller’s price" value={`SAR ${pricing.price}`} onEdit={() => setStep(3)} />
        <SummaryLine label="Estimated fee" value={`SAR ${pricing.fee}`} />
        <SummaryLine label="Estimated seller proceeds" value={`SAR ${pricing.sellerReceives}`} />
        <SummaryLine label="Buyer-facing total" value={`SAR ${pricing.total}`} />
      </div>
      <div className="space-y-3">
        <CheckField label="I confirm that these match and ticket details are accurate." checked={form.accurate} onChange={(value) => updateForm('accurate', value)} error={errors.accurate} />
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
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#68E6A0]">{form.competition || selectedFixture?.competition || 'Match details'}</p>
          <p className="mt-2 font-['Space_Grotesk'] text-xl font-black text-[#F4F3EE]">{matchTitle(form) || 'Your match appears here'}</p>
        </div>
        <div className="p-4">
          <p className="text-sm font-bold text-[#A4AAA6]">{form.matchDate || 'Match date'} · {form.kickoff || 'Kickoff'} · {form.stadium || 'Stadium'}, {form.city || 'City'}</p>
          <p className="mt-2 text-xs font-black uppercase tracking-[0.14em] text-[#F2B766]">{matchStatus}</p>
          <p className="mt-3 font-black text-[#F4F3EE]">{form.stand || 'Stand'} · Section {form.section || '--'}</p>
          <p className="mt-1 text-sm font-bold text-[#A4AAA6]">Row {form.row || '--'} · Seat {seatLabel(form) || '--'}</p>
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

function TextField({ label, value, onChange, error, required = false, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-[#F4F3EE]">{label} {required && <Required />}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-12 w-full bg-[#050606] px-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 ring-[#F4F3EE]/10 focus:ring-2 focus:ring-[#68E6A0]"
        {...props}
      />
      <FieldError message={error} />
    </label>
  );
}

function SelectField({ label, value, onChange, options, error, required = false }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-[#F4F3EE]">{label} {required && <Required />}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-12 w-full bg-[#050606] px-3 text-sm font-bold text-[#F4F3EE] outline-none ring-1 ring-[#F4F3EE]/10 focus:ring-2 focus:ring-[#68E6A0]"
      >
        {options.map((option) => <option key={option} value={option}>{option || 'Select'}</option>)}
      </select>
      <FieldError message={error} />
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

function FieldError({ message }) {
  if (!message) return null;
  return <p className="mt-2 text-sm font-bold text-[#E87064]">{message}</p>;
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
  return `${form.homeTeam || 'Home team'} vs ${form.awayTeam || 'Away team'}`;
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

function seatLabel(form) {
  if (Number(form.quantity) > 1 && form.seatEnd) return `${form.seatStart}-${form.seatEnd}`;
  return form.seatStart;
}

function validateStep(step, form, upload) {
  const errors = {};
  if (step === 0) {
    ['homeTeam', 'awayTeam', 'matchDate', 'kickoff', 'stadium', 'city', 'country'].forEach((key) => {
      if (!String(form[key]).trim()) errors[key] = 'Required.';
    });
    const possibleFixture = findPossibleFixture(form);
    if (possibleFixture && !form.fixtureId && form.ignoredFixtureId !== possibleFixture.id) {
      errors.match = 'Review the possible match before continuing.';
    }
  }
  if (step === 1) {
    ['stand', 'section', 'row', 'seatStart'].forEach((key) => {
      if (!String(form[key]).trim()) errors[key] = 'Required.';
    });
    const quantity = Number(form.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 8) errors.quantity = 'Enter 1 to 8 tickets.';
    if (quantity > 1 && !String(form.seatEnd).trim()) errors.seatEnd = 'Add the last seat number.';
  }
  if (step === 2 && upload.status !== 'ready') errors.upload = 'Upload a valid prototype ticket file before continuing.';
  if (step === 3) {
    const price = Number(form.price);
    if (!Number.isFinite(price) || price <= 0) errors.price = 'Enter a valid SAR price.';
  }
  if (step === 4) {
    if (!form.authorised) errors.authorised = 'Required before submitting.';
    if (!form.accurate) errors.accurate = 'Required before submitting.';
    if (!form.reviewRequired) errors.reviewRequired = 'Required before submitting.';
  }
  return errors;
}
