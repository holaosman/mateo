import { Coins, Flame, Star, Volume2, VolumeX } from 'lucide-react';
import type { AppView } from '../types';

interface TopHudProps {
  view: AppView;
  stars: number;
  coins: number;
  streakDays: number;
  explorerLevel: number;
  reviewCount: number;
  muted: boolean;
  onNavigate: (view: AppView) => void;
  onToggleMute: () => void;
}

export function TopHud({
  view,
  stars,
  coins,
  streakDays,
  explorerLevel,
  reviewCount,
  muted,
  onNavigate,
  onToggleMute,
}: TopHudProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'map', label: 'Mapa' },
    { id: 'review', label: reviewCount > 0 ? `Repaso (${reviewCount})` : 'Repaso' },
    { id: 'rewards', label: 'Recompensas' },
    { id: 'parent', label: 'Padres' },
  ];

  return (
    <header className="sticky top-0 z-30 w-full bg-[#fbf7ee]/95 border-b border-[#e5d9c0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="text-left font-display text-lg sm:text-xl font-extrabold tracking-tight text-ink hover:text-emerald-andes transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Mateo Aventura
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-sm font-semibold transition-colors whitespace-nowrap shrink-0 pb-0.5 cursor-pointer border-b-2 ${
                  active
                    ? 'text-emerald-andes border-emerald-andes'
                    : 'text-ink-muted border-transparent hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact live game stats + Mute control */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0 tabular-nums">
          <div className="hidden sm:flex items-center gap-1.5 text-sm font-bold text-ink" title={`Nivel de explorador ${explorerLevel}`}>
            <span className="text-xs font-semibold text-ink-muted">Nv.</span>
            <span>{explorerLevel}</span>
          </div>
          <div className="flex items-center gap-1 text-sm font-bold text-ink" title="Estrellas ganadas">
            <Star className="w-4 h-4 text-gold-dorado fill-gold-dorado" aria-hidden="true" />
            <span>{stars}</span>
          </div>
          <div className="flex items-center gap-1 text-sm font-bold text-ink" title="Monedas de oro">
            <Coins className="w-4 h-4 text-[#c27b0e]" aria-hidden="true" />
            <span>{coins}</span>
          </div>
          <div className="hidden sm:flex items-center gap-1 text-sm font-bold text-ink" title="Racha de días aprendiendo">
            <Flame className="w-4 h-4 text-terracotta" aria-hidden="true" />
            <span>{streakDays}</span>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-parchment-deep transition-colors cursor-pointer shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile compact nav row */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden flex items-center justify-around border-t border-[#ece2cc] px-2 py-1.5 bg-[#f7f0e2]"
      >
        {navItems.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'bg-emerald-andes text-white' : 'text-ink-muted'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
