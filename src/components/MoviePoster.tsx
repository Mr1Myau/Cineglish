import { useState } from 'react';
import { Film } from 'lucide-react';
import type { Movie } from '../types/cineglish';

const BACKDROP_MAP: Record<Movie['posterTheme']['backdrop'], string> = {
  fantasy: '/src/assets/images/poster_fantasy_magic_1796653453131.jpg',
  scifi: '/src/assets/images/poster_scifi_cosmos_1796653467705.jpg',
  animation: '/src/assets/images/poster_animation_wonder_1796653460772.jpg',
  comedy: '/src/assets/images/poster_comedy_mystery_1796653455435.jpg',
};

interface MoviePosterProps {
  movie: Movie;
  compact?: boolean;
  className?: string;
}

export function MoviePoster({ movie, compact = false, className = '' }: MoviePosterProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = BACKDROP_MAP[movie.posterTheme.backdrop];

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-white/10 select-none ${
        compact ? 'aspect-[3/4]' : 'aspect-[3/4]'
      } ${className}`}
      style={{
        background: `linear-gradient(155deg, ${movie.posterTheme.primaryHex} 0%, ${movie.posterTheme.secondaryHex} 100%)`,
      }}
    >
      {!imgFailed && (
        <img
          src={src}
          alt={`${movie.title} theatrical backdrop`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-300 group-hover:scale-[1.03]"
        />
      )}

      {/* Atmospheric contrast scrim for crisp WCAG AA typography */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(9,13,22,0.22) 0%, rgba(9,13,22,0.52) 48%, ${movie.posterTheme.secondaryHex} 95%)`,
        }}
      />

      {/* Subtle cinema frame corner accent */}
      <div className="relative z-10 flex h-full flex-col justify-between p-4">
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-200/90 tabular-nums">
          <span>{movie.releaseYear}</span>
          <span
            className="inline-flex items-center gap-1"
            style={{ color: movie.posterTheme.accentHex }}
          >
            <Film className="h-3 w-3" aria-hidden="true" />
            <span>{movie.difficulty}</span>
          </span>
        </div>

        <div className="space-y-1.5">
          <div
            className="h-0.5 w-8 rounded-full"
            style={{ backgroundColor: movie.posterTheme.accentHex }}
          />
          <h4
            className={`font-display font-semibold leading-tight text-white text-balance ${
              compact ? 'text-base' : 'text-lg'
            }`}
          >
            {movie.title}
          </h4>
          {!compact && (
            <p className="line-clamp-2 text-xs leading-relaxed text-slate-300/90">
              {movie.posterTheme.tagline}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
