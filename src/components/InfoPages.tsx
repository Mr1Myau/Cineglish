import { ArrowRight, BookOpen, CheckCircle2, Film, ShieldCheck } from 'lucide-react';
import type { AppView } from './Navbar';

interface InfoPageProps {
  onNavigate: (view: AppView) => void;
}

export function HowItWorksPage({ onNavigate }: InfoPageProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6">
      <div className="space-y-3 border-b border-white/10 pb-8">
        <p className="text-sm font-medium text-amber-400">Learning Architecture</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          How Cineglish Works
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-slate-300">
          Every Cineglish lesson follows a proven three-stage sequence so 7th–8th grade students actively build vocabulary, listening comprehension, and critical thinking instead of passively scrolling.
        </p>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-white/10 bg-[#111726] p-6 sm:p-8">
          <div className="text-xs font-semibold text-amber-400">Stage 1 · Before Watching</div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Prepare Vocabulary & Write Predictions
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Start with a spoiler-free overview, study 6 essential words (with simple English definitions, natural examples, and optional Kazakh or Russian translations), and examine visual scene prompts to write your own predictions about the story.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111726] p-6 sm:p-8">
          <div className="text-xs font-semibold text-amber-400">Stage 2 · Watching</div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Watch Official Clips & Trailers in English
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Watch verified official studio trailers directly inside Cineglish with listening guidance tailored to British or American English. Administrators can also configure authorized streams or embed URLs per movie at any time.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111726] p-6 sm:p-8">
          <div className="text-xs font-semibold text-amber-400">Stage 3 · After Watching</div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Interactive Quizzes, Prediction Review & Rewards
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Match new words to definitions, answer comprehension questions, compare your Stage 1 predictions against what really happened, and earn non-transferable virtual CineCoins and XP to unlock helpful study hints.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-300"
        >
          <span>Choose Your First Movie</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('assessment')}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
        >
          <span>Take English Level Test</span>
        </button>
      </div>
    </div>
  );
}

export function AboutPage({ onNavigate }: InfoPageProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6">
      <div className="space-y-3 border-b border-white/10 pb-8">
        <p className="text-sm font-medium text-amber-400">About Cineglish</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Watch. Learn. Grow.
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-slate-300">
          Cineglish was designed to bridge the gap between entertainment and structured English learning for 7th–8th grade students around A2–B1 proficiency.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#111726] p-6 space-y-3">
          <Film className="h-5 w-5 text-amber-400" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-white">
            Authorized Media First
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Cineglish strictly uses verified official studio trailers and authorized embeds—never pirated streams—and clearly indicates video availability for every title.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111726] p-6 space-y-3">
          <BookOpen className="h-5 w-5 text-amber-400" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-white">
            Kazakh & Russian Support
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Every vocabulary card includes a simple English definition, natural movie-themed sentence, and optional Kazakh and Russian translations learners can reveal on demand.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111726] p-6 space-y-3">
          <ShieldCheck className="h-5 w-5 text-amber-400" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-white">
            Transparent Prototype Storage
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            In this MVP, your progress, predictions, XP, and virtual CineCoins are persisted locally in your browser via localStorage. Cloud accounts and sync would be added with a backend in a future release.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#111726] p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Ready to start learning?</span>
          </div>
          <p className="text-sm text-slate-300">
            Explore 50 curated movies or check your current estimated CEFR level.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300 whitespace-nowrap shrink-0"
        >
          <span>Explore Movies</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
