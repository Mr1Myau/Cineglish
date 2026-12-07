import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Info, Play, RotateCcw, XCircle } from 'lucide-react';
import { PLACEMENT_QUESTIONS } from '../data/placementTest';
import type { AssessmentRecord, CEFRLevel, Movie, StudentState } from '../types/cineglish';
import { calculateQuizPercentage, estimateCEFRFromScore } from '../utils/gamification';
import { MoviePoster } from './MoviePoster';

interface PlacementTestPageProps {
  movies: Movie[];
  studentState: StudentState;
  onCompleteAssessment: (record: AssessmentRecord) => { coinsEarned: number; xpEarned: number };
  onSelectMovie: (movieId: string) => void;
}

function isRecommendedForLevel(movieDiff: Movie['difficulty'], level: CEFRLevel): boolean {
  if (level === 'A1' || level === 'A2') {
    return movieDiff === 'A2' || movieDiff === 'A2–B1';
  }
  return movieDiff === 'A2–B1' || movieDiff === 'B1';
}

export function PlacementTestPage({
  movies,
  studentState,
  onCompleteAssessment,
  onSelectMovie,
}: PlacementTestPageProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedRecord, setSubmittedRecord] = useState<AssessmentRecord | null>(null);
  const [rewardBanner, setRewardBanner] = useState<{ coinsEarned: number; xpEarned: number } | null>(null);
  const [validationError, setValidationError] = useState('');

  const answeredCount = Object.keys(answers).length;

  const handleSelect = (qId: string, optionIdx: number) => {
    if (submittedRecord) return;
    setValidationError('');
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmit = () => {
    if (answeredCount < PLACEMENT_QUESTIONS.length) {
      setValidationError(
        `Please answer all ${PLACEMENT_QUESTIONS.length} questions before viewing your estimated level (${answeredCount}/${PLACEMENT_QUESTIONS.length} answered).`
      );
      return;
    }

    let totalCorrect = 0;
    const sectionTotals = { vocabulary: 0, grammar: 0, reading: 0, usage: 0 };
    const sectionCorrect = { vocabulary: 0, grammar: 0, reading: 0, usage: 0 };

    for (const q of PLACEMENT_QUESTIONS) {
      sectionTotals[q.section] += 1;
      if (answers[q.id] === q.correctIndex) {
        totalCorrect += 1;
        sectionCorrect[q.section] += 1;
      }
    }

    const percentage = calculateQuizPercentage(totalCorrect, PLACEMENT_QUESTIONS.length);
    const estimatedLevel = estimateCEFRFromScore(totalCorrect, PLACEMENT_QUESTIONS.length);

    const record: AssessmentRecord = {
      id: `assess_${Date.now()}`,
      date: new Date().toISOString(),
      score: totalCorrect,
      total: PLACEMENT_QUESTIONS.length,
      percentage,
      estimatedLevel,
      sectionBreakdown: {
        vocabulary: calculateQuizPercentage(sectionCorrect.vocabulary, sectionTotals.vocabulary),
        grammar: calculateQuizPercentage(sectionCorrect.grammar, sectionTotals.grammar),
        reading: calculateQuizPercentage(sectionCorrect.reading, sectionTotals.reading),
        usage: calculateQuizPercentage(sectionCorrect.usage, sectionTotals.usage),
      },
    };

    const reward = onCompleteAssessment(record);
    setSubmittedRecord(record);
    setRewardBanner(reward);
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmittedRecord(null);
    setRewardBanner(null);
    setValidationError('');
  };

  const recommendedMovies = useMemo(() => {
    const level = submittedRecord?.estimatedLevel || studentState.estimatedLevel;
    if (!level) return [];
    return movies.filter((m) => isRecommendedForLevel(m.difficulty, level)).slice(0, 3);
  }, [movies, submittedRecord, studentState.estimatedLevel]);

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10 sm:px-6">
      <div className="space-y-3 border-b border-white/10 pb-8">
        <p className="text-sm font-medium text-amber-400">English Level Check</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Cineglish Placement Assessment
        </h1>
        <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
          Answer 12 short questions across vocabulary, grammar, reading comprehension, and everyday usage to estimate your current CEFR level and get personalized movie recommendations.
        </p>
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3.5 text-xs leading-relaxed text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>
            Important: This placement score provides an estimated Cineglish level (A1, A2, B1, or B2) to guide movie selection. It is not an official IELTS or CEFR certification.
          </span>
        </div>
      </div>

      {submittedRecord ? (
        <div className="space-y-8">
          {/* Result Summary */}
          <div className="rounded-2xl border border-white/10 bg-[#111726] p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <p className="text-xs font-medium text-amber-400">
                  Estimated English Level (Unofficial)
                </p>
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-5xl font-bold text-white tabular-nums">
                    {submittedRecord.estimatedLevel}
                  </span>
                  <span className="font-mono text-lg text-slate-300 tabular-nums">
                    {submittedRecord.score}/{submittedRecord.total} ({submittedRecord.percentage}%)
                  </span>
                </div>
                <p className="max-w-lg text-sm text-slate-300">
                  {submittedRecord.estimatedLevel === 'A1' &&
                    'Great starting point! Begin with clear A2 animated films like Inside Out 2, Paddington, and The Wild Robot.'}
                  {submittedRecord.estimatedLevel === 'A2' &&
                    'Solid foundation! You are ready for A2 and A2–B1 movies with everyday dialogue like Coco, Paddington 2, and Harry Potter.'}
                  {submittedRecord.estimatedLevel === 'B1' &&
                    'Strong intermediate skills! Challenge yourself with A2–B1 and B1 films like Spider-Man: Across the Spider-Verse and Enola Holmes.'}
                  {submittedRecord.estimatedLevel === 'B2' &&
                    'Impressive comprehension! Enjoy fast-paced B1 blockbusters like Avengers: Endgame, Black Panther, and Soul in original English.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Retake Assessment</span>
              </button>
            </div>

            {rewardBanner && (rewardBanner.coinsEarned > 0 || rewardBanner.xpEarned > 0) && (
              <div className="mt-5 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
                Earned +{rewardBanner.coinsEarned} CineCoins and +{rewardBanner.xpEarned} XP for completing your placement assessment!
              </div>
            )}

            {/* Section Breakdown */}
            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
              {Object.entries(submittedRecord.sectionBreakdown).map(([section, pct]) => (
                <div key={section} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="capitalize text-slate-300">{section}</span>
                    <span className="font-mono font-semibold text-white tabular-nums">{pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Movies for Estimated Level */}
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">
              Recommended Movies for {submittedRecord.estimatedLevel}
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {recommendedMovies.map((movie) => (
                <div
                  key={movie.id}
                  className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#111726] p-4"
                >
                  <div>
                    <MoviePoster movie={movie} compact />
                    <div className="mt-3 space-y-1">
                      <div className="text-xs text-slate-400">
                        {movie.accent} · {movie.difficulty}
                      </div>
                      <h3 className="font-display text-base font-semibold text-white">
                        {movie.title}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectMovie(movie.id)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Start Learning</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Question Review */}
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-white">Answer Review</h2>
            <div className="space-y-3">
              {PLACEMENT_QUESTIONS.map((q, idx) => {
                const chosen = answers[q.id];
                const isRight = chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-white/10 bg-[#111726] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium text-white">
                        {idx + 1}. {q.prompt}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                          isRight ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isRight ? (
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{isRight ? 'Correct' : 'Incorrect'}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      Correct answer: <span className="font-semibold text-emerald-300">{q.options[q.correctIndex]}</span>
                      {!isRight && typeof chosen === 'number' && (
                        <> · Your answer: <span className="text-rose-300">{q.options[chosen]}</span></>
                      )}
                    </p>
                    <p className="text-xs text-slate-400">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111726] px-5 py-3.5">
            <span className="text-sm text-slate-300">Assessment Progress</span>
            <span className="font-mono text-sm font-semibold text-amber-400 tabular-nums">
              {answeredCount} / {PLACEMENT_QUESTIONS.length} answered
            </span>
          </div>

          {PLACEMENT_QUESTIONS.map((q, idx) => (
            <fieldset
              key={q.id}
              className="rounded-xl border border-white/10 bg-[#111726] p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span className="capitalize">{q.section} · Target {q.levelTag}</span>
                <span className="font-mono tabular-nums">Question {idx + 1}</span>
              </div>

              {q.passage && (
                <blockquote className="rounded-lg border border-white/10 bg-[#090D16] p-4 text-sm leading-relaxed text-slate-200">
                  {q.passage}
                </blockquote>
              )}

              <legend className="text-base font-medium text-white">{q.prompt}</legend>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[q.id] === optIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelect(q.id, optIdx)}
                      aria-pressed={selected}
                      className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                        selected
                          ? 'border-amber-400 bg-amber-400/15 text-white font-medium'
                          : 'border-white/10 bg-[#090D16] text-slate-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          {validationError && (
            <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-400/10 p-4 text-sm text-rose-200">
              {validationError}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-300"
            >
              <span>Calculate Estimated Level</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Assessment History */}
      {studentState.assessments.length > 0 && (
        <section className="space-y-4 border-t border-white/10 pt-8">
          <h2 className="font-display text-xl font-bold text-white">
            Your Level Assessment History
          </h2>
          <div className="space-y-2.5">
            {studentState.assessments.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111726] px-4 py-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="font-display font-bold text-amber-400">
                    {item.estimatedLevel} (Estimated)
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="font-mono text-slate-200 tabular-nums">
                    {item.score}/{item.total} ({item.percentage}%)
                  </span>
                </div>
                <span className="text-xs text-slate-400 tabular-nums">
                  {new Date(item.date).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
