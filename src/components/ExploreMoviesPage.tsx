import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Play, Search, ShieldAlert, Sparkles } from 'lucide-react';
import { ALL_ACCENTS, ALL_GENRES, ALL_LEVELS } from '../data/movies';
import type {
  AccentType,
  CEFRLevel,
  EnglishLevel,
  Movie,
  MovieGenre,
  StudentState,
  VideoOverride,
} from '../types/cineglish';
import { getResolvedMovieVideo } from '../utils/storage';
import { MoviePoster } from './MoviePoster';

interface ExploreMoviesPageProps {
  movies: Movie[];
  studentState: StudentState;
  videoOverrides: Record<string, VideoOverride>;
  onSelectMovie: (movieId: string) => void;
}

function matchesCEFR(movieDiff: EnglishLevel, est: CEFRLevel | null): boolean {
  if (!est) return true;
  if (est === 'A1' || est === 'A2') return movieDiff === 'A2' || movieDiff === 'A2–B1';
  return movieDiff === 'A2–B1' || movieDiff === 'B1';
}

export function ExploreMoviesPage({
  movies,
  studentState,
  videoOverrides,
  onSelectMovie,
}: ExploreMoviesPageProps) {
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<'All' | MovieGenre>('All');
  const [selectedAccent, setSelectedAccent] = useState<'All' | AccentType>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | EnglishLevel>('All');
  const [onlyPlayable, setOnlyPlayable] = useState(false);
  const [matchMyLevel, setMatchMyLevel] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movies.filter((movie) => {
      if (selectedGenre !== 'All' && !movie.genres.includes(selectedGenre)) return false;
      if (selectedAccent !== 'All' && movie.accent !== selectedAccent) return false;
      if (selectedLevel !== 'All' && movie.difficulty !== selectedLevel) return false;
      if (matchMyLevel && !matchesCEFR(movie.difficulty, studentState.estimatedLevel)) {
        return false;
      }
      const resolved = getResolvedMovieVideo(movie, videoOverrides);
      if (onlyPlayable && resolved.videoStatus !== 'Verified and playable') return false;
      if (q) {
        const hay = `${movie.title} ${movie.description} ${movie.genres.join(' ')} ${movie.accent}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    movies,
    search,
    selectedGenre,
    selectedAccent,
    selectedLevel,
    onlyPlayable,
    matchMyLevel,
    studentState.estimatedLevel,
    videoOverrides,
  ]);

  const resetFilters = () => {
    setSearch('');
    setSelectedGenre('All');
    setSelectedAccent('All');
    setSelectedLevel('All');
    setOnlyPlayable(false);
    setMatchMyLevel(false);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-amber-400">
            50 Curated Films & Animated Stories
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Explore Movies
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
            Filter by genre, British or American accent, and English level. Every film includes spoiler-free vocabulary prep, predictions, studio trailer playback, and an interactive quiz.
          </p>
        </div>
        <div className="text-sm font-medium text-slate-300 tabular-nums shrink-0">
          Showing {filtered.length} of {movies.length} movies
        </div>
      </div>

      {/* Filter Bar */}
      <div className="space-y-5 rounded-xl border border-white/10 bg-[#111726] p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-6">
            <label htmlFor="movie-search" className="block text-xs font-medium text-slate-300 mb-1.5">
              Search by title, theme, or keyword
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="movie-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Spider-Man, Harry Potter, Pixar, Paddington..."
                className="w-full rounded-lg border border-white/15 bg-[#090D16] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="accent-filter" className="block text-xs font-medium text-slate-300 mb-1.5">
              English Accent
            </label>
            <select
              id="accent-filter"
              value={selectedAccent}
              onChange={(e) => setSelectedAccent(e.target.value as 'All' | AccentType)}
              className="w-full rounded-lg border border-white/15 bg-[#090D16] px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            >
              <option value="All">All Accents</option>
              {ALL_ACCENTS.map((acc) => (
                <option key={acc} value={acc}>
                  {acc}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="level-filter" className="block text-xs font-medium text-slate-300 mb-1.5">
              Difficulty Level
            </label>
            <select
              id="level-filter"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'All' | EnglishLevel)}
              className="w-full rounded-lg border border-white/15 bg-[#090D16] px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            >
              <option value="All">All Levels (A2–B1)</option>
              {ALL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Genre segmented buttons + quick toggles */}
        <div className="flex flex-col gap-3 border-t border-white/10 pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by genre">
            {(['All', ...ALL_GENRES] as const).map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-amber-400 text-slate-950 font-semibold'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {studentState.estimatedLevel && (
              <button
                type="button"
                onClick={() => setMatchMyLevel((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  matchMyLevel
                    ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Recommended for {studentState.estimatedLevel}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setOnlyPlayable((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                onlyPlayable
                  ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-300'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              Verified Playable Only
            </button>
          </div>
        </div>
      </div>

      {/* Movie Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#111726] px-6 py-16 text-center">
          <h2 className="font-display text-xl font-semibold text-white">
            No movies match these filters
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Try clearing your search or switching back to all genres and accents.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((movie) => {
            const progress = studentState.movieProgress[movie.id];
            const resolved = getResolvedMovieVideo(movie, videoOverrides);
            const isVerified = resolved.videoStatus === 'Verified and playable';

            return (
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

                    <h2 className="font-display text-lg font-semibold text-white">
                      {movie.title}
                    </h2>

                    <p className="line-clamp-3 text-sm leading-relaxed text-slate-300">
                      {movie.description}
                    </p>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span
                        className={`inline-flex items-center gap-1.5 ${
                          isVerified ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {isVerified ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{resolved.videoStatus}</span>
                      </span>

                      {progress?.completed ? (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-300 tabular-nums">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Completed ({progress.lastQuizPercentage ?? 0}%)</span>
                        </span>
                      ) : progress ? (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Stage {progress.currentStage}</span>
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectMovie(movie.id)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{progress?.completed ? 'Review Lesson' : 'Start Learning'}</span>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
