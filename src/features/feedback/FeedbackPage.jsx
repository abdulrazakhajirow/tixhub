import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, MessageSquareHeart, Star } from 'lucide-react';
import GlobalHeader from '../../components/common/GlobalHeader';
import { api } from '../../api/client';

const SCALE = [
  { value: 1, label: 'Strongly disagree' },
  { value: 2, label: 'Disagree' },
  { value: 3, label: 'Neutral' },
  { value: 4, label: 'Agree' },
  { value: 5, label: 'Strongly agree' },
];

// Feedback form for friends / testers (user acceptance testing). Answers are saved in the Feedback table.
export default function FeedbackPage(props) {
  const { user, onNavigateBack, onNavigateToMarketplace } = props;
  const [setup, setSetup] = useState(null);
  const [form, setForm] = useState({ name: user?.name || '', role: '', device: '', tasksTried: [], ratings: {}, overall: 0, likedMost: '', improve: '', problems: '' });
  const [state, setState] = useState({ status: 'idle', error: '' });

  useEffect(() => {
    api('/feedback/questions').then(setSetup).catch(() => setState({ status: 'load-error', error: '' }));
  }, []);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const toggleTask = (task) => update('tasksTried', form.tasksTried.includes(task) ? form.tasksTried.filter((t) => t !== task) : [...form.tasksTried, task]);

  const submit = (event) => {
    event.preventDefault();
    const unanswered = setup.questions.findIndex((question) => !form.ratings[question.id]);
    if (unanswered >= 0) {
      setState({ status: 'idle', error: `Please answer question ${unanswered + 1}.` });
      document.getElementById(`q-${setup.questions[unanswered].id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!form.overall) {
      setState({ status: 'idle', error: 'Please give an overall star rating.' });
      return;
    }
    setState({ status: 'sending', error: '' });
    api('/feedback', { method: 'POST', body: form })
      .then(() => {
        setState({ status: 'done', error: '' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
      .catch((error) => setState({ status: 'idle', error: error.message }));
  };

  return (
    <div className="min-h-screen bg-[#050606] text-[#F4F3EE]">
      <GlobalHeader activeTab="" {...props} />
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <button onClick={() => onNavigateBack?.('matches')} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#F4F3EE]/10 px-3 text-xs font-bold text-[#F4F3EE]/82 hover:text-[#F4F3EE]">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="mt-6 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#68E6A0]/30 bg-[#68E6A0]/15 text-[#68E6A0]"><MessageSquareHeart className="h-6 w-6" /></div>
          <div>
            <h1 className="font-['Space_Grotesk'] text-3xl font-bold sm:text-4xl">Give feedback on TixHub</h1>
            <p className="mt-2 text-sm leading-6 text-[#A4AAA6]">
              TixHub is a final-year university project: a safer marketplace for reselling event tickets in Saudi Arabia.
              Please try it (browse, register, buy or sell with the test card <span className="font-mono text-[#F4F3EE]">4242 4242 4242 4242</span>), then answer below. It takes about 3 minutes.
              Use a made-up password, not one you use elsewhere.
            </p>
          </div>
        </div>

        {state.status === 'done' ? (
          <div className="mt-10 rounded-3xl border border-[#68E6A0]/30 bg-[#101313] p-8 text-center" role="status">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#68E6A0]" />
            <h2 className="mt-4 font-['Space_Grotesk'] text-2xl font-bold">Thank you!</h2>
            <p className="mt-2 text-sm text-[#A4AAA6]">Your feedback was saved and will help improve TixHub.</p>
            <button onClick={onNavigateToMarketplace} className="mt-6 rounded-xl bg-[#68E6A0] px-5 py-3 text-sm font-black text-[#050606]">Back to events</button>
          </div>
        ) : state.status === 'load-error' ? (
          <p className="mt-10 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm font-bold text-rose-200" role="alert">The feedback form could not be loaded. Please refresh the page.</p>
        ) : !setup ? (
          <p className="mt-10 text-sm text-[#A4AAA6]">Loading...</p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-6">
            <Section title="About you (optional)">
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#A4AAA6]">Name</span>
                  <input value={form.name} onChange={(e) => update('name', e.target.value)} maxLength={80} placeholder="First name" className="w-full rounded-xl border border-[#F4F3EE]/10 bg-[#050606] px-4 py-2.5 text-sm outline-none focus:border-[#68E6A0]" />
                </label>
                <Select label="You are" value={form.role} options={setup.roles} onChange={(v) => update('role', v)} />
                <Select label="Device used" value={form.device} options={['Phone', 'Laptop / PC', 'Tablet']} onChange={(v) => update('device', v)} />
              </div>
              <fieldset className="mt-5">
                <legend className="text-[11px] font-bold uppercase tracking-widest text-[#A4AAA6]">What did you try?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {setup.tasks.map((task) => (
                    <button type="button" key={task} onClick={() => toggleTask(task)} aria-pressed={form.tasksTried.includes(task)}
                      className={`rounded-full border px-3.5 py-2 text-xs font-bold ${form.tasksTried.includes(task) ? 'border-[#68E6A0] bg-[#68E6A0]/15 text-[#68E6A0]' : 'border-[#F4F3EE]/14 text-[#A4AAA6]'}`}>
                      {task}
                    </button>
                  ))}
                </div>
              </fieldset>
            </Section>

            <Section title="How much do you agree?">
              <ol className="space-y-5">
                {setup.questions.map((question, index) => (
                  <li key={question.id} id={`q-${question.id}`}>
                    <fieldset>
                      <legend className="text-sm font-semibold leading-6"><span className="mr-2 font-mono text-[#68E6A0]">{index + 1}.</span>{question.text}</legend>
                      <div className="mt-2 grid grid-cols-5 gap-1.5">
                        {SCALE.map((option) => {
                          const selected = form.ratings[question.id] === option.value;
                          return (
                            <button type="button" key={option.value} onClick={() => update('ratings', { ...form.ratings, [question.id]: option.value })} aria-pressed={selected} aria-label={`${question.text}: ${option.label}`}
                              className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-1 py-2 text-center ${selected ? 'border-[#68E6A0] bg-[#68E6A0] text-[#050606]' : 'border-[#F4F3EE]/10 bg-[#050606] text-[#A4AAA6] hover:border-[#68E6A0]/50'}`}>
                              <span className="text-base font-black">{option.value}</span>
                              <span className="text-[9px] font-bold leading-tight sm:text-[10px]">{option.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  </li>
                ))}
              </ol>
            </Section>

            <Section title="Overall rating">
              <div className="flex gap-2" role="radiogroup" aria-label="Overall rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button type="button" key={value} onClick={() => update('overall', value)} role="radio" aria-checked={form.overall === value} aria-label={`${value} star${value > 1 ? 's' : ''}`}>
                    <Star className={`h-9 w-9 ${value <= form.overall ? 'fill-[#F2B766] text-[#F2B766]' : 'text-[#F4F3EE]/25'}`} />
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Your comments (optional)">
              <TextArea label="What did you like most?" value={form.likedMost} onChange={(v) => update('likedMost', v)} />
              <TextArea label="What should be improved?" value={form.improve} onChange={(v) => update('improve', v)} />
              <TextArea label="Did anything not work? (bugs, errors, confusing parts)" value={form.problems} onChange={(v) => update('problems', v)} />
            </Section>

            {state.error && <p className="text-sm font-bold text-rose-300" role="alert">{state.error}</p>}
            <button type="submit" disabled={state.status === 'sending'} className="w-full rounded-2xl bg-[#68E6A0] px-6 py-4 text-sm font-black text-[#050606] disabled:opacity-60">
              {state.status === 'sending' ? 'Sending...' : 'Send feedback'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="space-y-4 rounded-3xl border border-[#F4F3EE]/10 bg-[#101313] p-5 sm:p-7">
      <h2 className="font-['Space_Grotesk'] text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Select({ label, value, options, onChange }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-bold uppercase tracking-widest text-[#A4AAA6]">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-[#F4F3EE]/10 bg-[#050606] px-4 py-2.5 text-sm outline-none focus:border-[#68E6A0]">
        <option value="">Choose...</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function TextArea({ label, value, onChange }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-bold uppercase tracking-widest text-[#A4AAA6]">{label}</span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} maxLength={1000} className="w-full rounded-xl border border-[#F4F3EE]/10 bg-[#050606] px-4 py-3 text-sm outline-none focus:border-[#68E6A0]" />
    </label>
  );
}
