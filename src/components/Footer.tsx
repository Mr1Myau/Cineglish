import type { AppView } from './Navbar';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#070A11] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-2.5">
            <div className="font-display text-lg font-bold tracking-tight text-white">
              Cine<span className="text-amber-400">glish</span>
            </div>
            <p className="text-sm font-medium text-amber-300/90">
              Watch. Learn. Grow.
            </p>
            <p className="text-xs leading-relaxed text-slate-400">
              An interactive English-through-cinema platform designed for 7th–8th grade learners (A2–B1). Progress and virtual CineCoins are stored locally in your browser for this prototype.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 text-sm">
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-200">Platform</h3>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button type="button" onClick={() => onNavigate('home')} className="hover:text-white transition-colors">
                    Home
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('explore')} className="hover:text-white transition-colors">
                    Explore 50 Movies
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('how-it-works')} className="hover:text-white transition-colors">
                    How It Works
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-200">Student Tools</h3>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <button type="button" onClick={() => onNavigate('hub')} className="hover:text-white transition-colors">
                    My Progress & Shop
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('assessment')} className="hover:text-white transition-colors">
                    English Level Test
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors">
                    About Cineglish
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Cineglish Educational Prototype — Designed for 7th–8th Grade English Learners</p>
          <p>Official studio trailers embedded only where authorized; CineCoins are non-transferable virtual rewards.</p>
        </div>
      </div>
    </footer>
  );
}
