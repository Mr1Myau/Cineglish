import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVIES } from './movies';

test('catalog contains 50 unique movies with complete educational content', () => {
  assert.equal(MOVIES.length, 50);

  const ids = new Set<string>();
  const slugs = new Set<string>();

  for (const movie of MOVIES) {
    assert.ok(!ids.has(movie.id), `Duplicate id: ${movie.id}`);
    assert.ok(!slugs.has(movie.slug), `Duplicate slug: ${movie.slug}`);
    ids.add(movie.id);
    slugs.add(movie.slug);

    assert.ok(movie.vocabulary.length >= 6, `${movie.title} missing vocab`);
    assert.ok(movie.bonusVocabulary.length >= 4, `${movie.title} missing bonus vocab`);
    assert.ok(movie.predictionPrompts.length >= 2, `${movie.title} missing predictions`);
    assert.ok(movie.quizQuestions.length >= 5, `${movie.title} missing quiz questions`);
    assert.ok(movie.actualSummary.length > 20, `${movie.title} missing actualSummary`);
  }
});
