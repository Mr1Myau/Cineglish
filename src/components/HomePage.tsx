import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Play, Sparkles } from 'lucide-react';
import type { Movie, StudentState } from '../types/cineglish';
import { computeCompletedMoviesCount, computeLearnedWordsCount } from '../utils/gamification';
import { MoviePoster } from './MoviePoster';
import type { AppView } from './Navbar';

interface HomePageProps {
  movies: Movie[];
  studentState: StudentState;
  onNavigate: (view: AppView) => void;
  onSelectMovie: (movieId: string) => void;
}

export function HomePage({
  movies,
  studentState,
  onNavigate,
  onSelectMovie,
}: HomePageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [stageImgError, setStageImgError] = useState(false);

  const featuredMovies = movies.filter((m) => m.featured).slice(0, 6);
  const completedCount = computeCompletedMoviesCount(studentState);
  const wordsCount = computeLearnedWordsCount(studentState);

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
            <p className="text-sm font-medium text-amber-400">
              Watch. Learn. Grow. · English A2–B1 for Grades 7–8
            </p>
            <h1
              className="font-display font-bold tracking-tight text-white text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', lineHeight: 1.08 }}
            >
              Your Favorite Movies. Your Next English Level.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Turn movie time into learning time. Discover new vocabulary, make predictions, watch in English, and test your understanding.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
              >
                <span>Explore Movies</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('how-it-works')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap shrink-0"
              >
                <span>How It Works</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#162038] to-[#0B101B]">
              {!heroImgError && (
                <img
                  src="/src/assets/images/hero_cinema_learning_1796653453137.jpg"
                  alt="Atmospheric modern screening room with golden projector beam"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-amber-300">
                    Structured 3-Stage Cinema Lessons
                  </p>
                  <p className="font-display text-lg font-semibold text-white text-balance">
                    50 Movies · Vocabulary · Predictions · Quizzes
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width Student Quick Overview Strip */}
        <div className="mt-8 grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-[#111726] p-5 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate('assessment')}
            className="text-left transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg p-1"
          >
            <div className="text-xs text-slate-400">Estimated Level</div>
            <div className="mt-1 font-display text-lg font-semibold text-white tabular-nums">
              {studentState.estimatedLevel ? `${studentState.estimatedLevel} (Est.)` : 'Take Level Test'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('hub')}
            className="text-left transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg p-1"
          >
            <div className="text-xs text-slate-400">CineCoins Balance</div>
            <div className="mt-1 font-mono text-lg font-semibold text-amber-400 tabular-nums">
              {studentState.cineCoins} CC
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('hub')}
            className="text-left transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg p-1"
          >
            <div className="text-xs text-slate-400">Experience & Streak</div>
            <div className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
              {studentState.xp} XP · {studentState.streakDays}d
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('hub')}
            className="text-left transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg p-1"
          >
            <div className="text-xs text-slate-400">Your Learning</div>
            <div className="mt-1 font-mono text-lg font-semibold text-white tabular-nums">
              {completedCount} {completedCount === 1 ? 'Movie' : 'Movies'} · {wordsCount} {wordsCount === 1 ? 'Word' : 'Words'}
            </div>
          </button>
        </div>
      </section>

      {/* How the 3-Stage Process Works */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-white/10 bg-[#111726]">
              {!stageImgError && (
                <img
                  src="/src/assets/images/how_it_works_stage_1796653452649.jpg"
                  alt="Vintage cinema film reels beside an open leather study notebook"
                  referrerPolicy="no-referrer"
                  onError={() => setStageImgError(true)}
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#090D16]/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="font-display text-lg font-semibold text-white">
                  Active viewing beats passive subtitles
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center space-y-6 lg:col-span-7">
            <div className="space-y-2">
              <p className="text-sm font-medium text-amber-400">The Cineglish Method</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white text-balance">
                Three structured stages turn any movie into a real English lesson
              </h2>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-[#111726] p-5">
                <h3 className="font-display text-lg font-semibold text-white">
                  01. Before Watching — Prepare & Predict
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  Learn 6 key words with English definitions and optional Kazakh/Russian translations, then study spoiler-free scene clues to write your own predictions.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111726] p-5">
                <h3 className="font-display text-lg font-semibold text-white">
                  02. Watching — Listen in English
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  Watch verified official trailers and authorized clips right inside the player with clear English listening prompts and pronunciation notes.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111726] p-5">
                <h3 className="font-display text-lg font-semibold text-white">
                  03. After Watching — Quiz, Review & Earn
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  Match vocabulary, test your comprehension, compare your predictions with what actually happened, and earn XP plus virtual CineCoins.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Movie Cards */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-amber-400">Featured Curriculum</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white">
              Start with student favorites
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Browse all {movies.length} movies</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredMovies.map((movie) => (
            <article
              key={movie.id}
              className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#111726] p-4 transition-colors duration-150 hover:border-amber-400/40"
            >
              <div>
                <MoviePoster movie={movie} />
                <div className="mt-4 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                    <span>{movie.genres.slice(0, 2).join(' / ')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{movie.accent}</span>
                    <span aria-hidden="true">·</span>
                    <span>{movie.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{movie.duration}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {movie.title}
                  </h3>
                  <p className="line-clamp-2 text-sm leading-relaxed text-slate-300">
                    {movie.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectMovie(movie.id)}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Start Learning</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Why Learning Through Movies Works */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl border border-white/10 bg-[#111726] p-8 sm:p-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium text-amber-400">Why Cinema Works</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white text-balance">
              Built for how 7th–8th graders actually acquire English
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Memorizing isolated word lists fades quickly. Connecting new words to memorable scenes, real British and American accents, and personal predictions builds lasting fluency.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-2 border-t border-white/10 pt-5">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                <BookOpen className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span>Context Before Dialogue</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                Previewing 6 essential words before pressing play reduces frustration and lets students catch real idioms naturally.
              </p>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-5">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span>Prediction Sparks Curiosity</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                Writing predictions turns passive watching into active listening—your brain listens closely to check if your guess was right.
              </p>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-5">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                <CheckCircle2 className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span>Motivating Progress Loops</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                Placement checks, streaks, XP, and virtual CineCoins reward steady effort without turning education into noisy clutter.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <p className="text-sm text-slate-300">
              Not sure which difficulty level fits you best? Take our 12-question English placement estimate.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('assessment')}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-400/10 px-5 py-2.5 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-400/20 whitespace-nowrap shrink-0"
            >
              <span>Check My Level</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
