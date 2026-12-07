import { MOVIES_PART_1 } from './movies_part1';
import { MOVIES_PART_2 } from './movies_part2';
import type { Movie } from '../types/cineglish';

export const MOVIES: Movie[] = [...MOVIES_PART_1, ...MOVIES_PART_2];

export const ALL_GENRES = [
  'Fantasy',
  'Adventure',
  'Science Fiction',
  'Animation',
  'Comedy',
  'Mystery',
] as const;

export const ALL_ACCENTS = ['American English', 'British English'] as const;
export const ALL_LEVELS = ['A2', 'A2–B1', 'B1'] as const;
