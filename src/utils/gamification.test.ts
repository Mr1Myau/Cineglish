import test from 'node:test';
import assert from 'node:assert/strict';
import {
  awardOnce,
  calculateQuizPercentage,
  computeAverageQuizScore,
  computeCompletedMoviesCount,
  computeLearnedWordsCount,
  consumeInventoryItem,
  createEmptyMovieProgress,
  createInitialStudentState,
  estimateCEFRFromScore,
  evaluateAchievements,
  extractYouTubeVideoId,
  purchaseShopItem,
  updateLearningStreak,
} from './gamification';

test('quiz percentage and CEFR level estimation', () => {
  assert.equal(calculateQuizPercentage(8, 10), 80);
  assert.equal(calculateQuizPercentage(0, 0), 0);
  assert.equal(estimateCEFRFromScore(2, 12), 'A1');
  assert.equal(estimateCEFRFromScore(5, 12), 'A2');
  assert.equal(estimateCEFRFromScore(8, 12), 'B1');
  assert.equal(estimateCEFRFromScore(11, 12), 'B2');
});

test('awardOnce prevents duplicate reward claims and separates XP from CineCoins', () => {
  const s0 = createInitialStudentState('Amina');
  const first = awardOnce(s0, 'movie_1_lesson', 30, 60, 'Completed movie lesson');
  assert.equal(first.granted, true);
  assert.equal(first.nextState.cineCoins, 50);
  assert.equal(first.nextState.xp, 60);

  const second = awardOnce(first.nextState, 'movie_1_lesson', 30, 60, 'Duplicate attempt');
  assert.equal(second.granted, false);
  assert.equal(second.nextState.cineCoins, 50);
  assert.equal(second.nextState.xp, 60);
});

test('shop purchases prevent negative balance and update inventory', () => {
  const s0 = createInitialStudentState('Timur');
  // Starts with 20 CineCoins
  const buyFail = purchaseShopItem(s0, 'bonus_vocab_pack'); // costs 30
  assert.equal(buyFail.ok, false);
  assert.equal(buyFail.nextState.cineCoins, 20);

  const buyOk = purchaseShopItem(s0, 'vocab_hint'); // costs 10
  assert.equal(buyOk.ok, true);
  assert.equal(buyOk.nextState.cineCoins, 10);
  assert.equal(buyOk.nextState.inventory.vocab_hint, 1);

  const used = consumeInventoryItem(buyOk.nextState, 'vocab_hint');
  assert.equal(used.ok, true);
  assert.equal(used.nextState.inventory.vocab_hint, 0);
});

test('achievements and stats compute accurately from actual student progress', () => {
  let state = createInitialStudentState('Dana');
  const progress = createEmptyMovieProgress('m1');
  progress.completed = true;
  progress.lastQuizPercentage = 100;
  progress.studiedVocabIds = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9', 'w10'];
  state = {
    ...state,
    movieProgress: { m1: progress },
  };

  assert.equal(computeCompletedMoviesCount(state), 1);
  assert.equal(computeLearnedWordsCount(state), 10);
  assert.equal(computeAverageQuizScore(state), 100);

  const evalRes = evaluateAchievements(state);
  assert.ok(evalRes.newlyUnlocked.includes('first_movie'));
  assert.ok(evalRes.newlyUnlocked.includes('vocab_explorer'));
  assert.ok(evalRes.newlyUnlocked.includes('perfect_score'));
  assert.ok(!evalRes.newlyUnlocked.includes('words_20'));
});

test('learning streak increments on consecutive days and resets after gap', () => {
  let state = createInitialStudentState('Nurlan');
  state = updateLearningStreak(state, '2026-12-01');
  assert.equal(state.streakDays, 1);
  state = updateLearningStreak(state, '2026-12-01');
  assert.equal(state.streakDays, 1);
  state = updateLearningStreak(state, '2026-12-02');
  assert.equal(state.streakDays, 2);
  state = updateLearningStreak(state, '2026-12-05');
  assert.equal(state.streakDays, 1);
});

test('YouTube video ID extraction handles URLs and IDs safely', () => {
  assert.equal(extractYouTubeVideoId('cqGjhVJWtEg'), 'cqGjhVJWtEg');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/watch?v=cqGjhVJWtEg&t=5s'), 'cqGjhVJWtEg');
  assert.equal(extractYouTubeVideoId('https://youtu.be/TcMBFSGVi1c'), 'TcMBFSGVi1c');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/embed/LEjhY15eCx0'), 'LEjhY15eCx0');
  assert.equal(extractYouTubeVideoId('not-a-valid-url'), null);
});
