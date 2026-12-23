import { useEffect } from 'react';
import { ArrowRight, Compass, ShieldCheck } from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { AssetImage } from './AssetImage';

interface TitleScreenProps {
  hasProgress: boolean;
  diagnosticCompleted: boolean;
  totalExercises: number;
  explorerLevel: number;
  stars: number;
  onStartAdventure: () => void;
  onStartDiagnostic: () => void;
  onOpenParent: () => void;
}

export function TitleScreen({
  hasProgress,
  diagnosticCompleted,
  totalExercises,
  explorerLevel,
  stars,
  onStartAdventure,
  onStartDiagnostic,
  onOpenParent,
}: TitleScreenProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        onStartAdventure();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStartAdventure]);

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#bfe2de]">
      {/* Illustrated Key-Art Backdrop */}
      <div className="absolute inset-0">
        <AssetImage
          src={ASSETS.heroWorld}
          alt="Paisaje ilustrado de Colombia con palmas de cera, montañas nevadas y un sendero dorado"
          className="w-full h-full object-cover object-center"
          fallbackBg="linear-gradient(135deg, #bfe2de 0%, #e9f3df 55%, #f8ebd0 100%)"
        />
        {/* Soft left readability veil preserving the right-side illustration */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(251,247,238,0.92) 0%, rgba(251,247,238,0.78) 38%, rgba(251,247,238,0.18) 70%, rgba(251,247,238,0.04) 100%)',
          }}
        />
      </div>

      {/* Top minimal corner utility */}
      <div className="relative z-10 flex items-center justify-between px-6 sm:px-10 pt-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-ink/80 tracking-wide">
          <Compass className="w-4 h-4 text-emerald-andes" aria-hidden="true" />
          <span>Colombia 1.°–2.°</span>
          <span aria-hidden="true">·</span>
          <span>México Fase 3</span>
        </div>
        <button
          type="button"
          onClick={onOpenParent}
          className="story-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-ink bg-white/90 border border-[#e2d4b8] hover:bg-white cursor-pointer whitespace-nowrap"
        >
          <ShieldCheck className="w-4 h-4 text-blue-caribe" aria-hidden="true" />
          <span>Panel de padres</span>
        </button>
      </div>

      {/* Main Focal Lockup */}
      <section className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-8 sm:py-12 flex flex-col lg:flex-row items-center lg:items-end justify-between gap-8">
        <div className="max-w-xl animate-pop-in">
          {/* Bespoke inline SVG crest + display title */}
          <div className="flex items-center gap-3 mb-4">
            <svg
              width="52"
              height="52"
              viewBox="0 0 56 56"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle cx="28" cy="28" r="26" fill="#0E7C5A" stroke="#FBF7EE" strokeWidth="3" />
              <circle cx="28" cy="28" r="20" stroke="#F6C453" strokeWidth="1.5" strokeDasharray="3 3" />
              <path d="M28 11L32.8 25L28 29L23.2 25L28 11Z" fill="#F6C453" />
              <path d="M28 45L23.2 31L28 27L32.8 31L28 45Z" fill="#FBF7EE" />
              <path d="M11 28L25 23.2L29 28L25 32.8L11 28Z" fill="#FBF7EE" />
              <path d="M45 28L31 32.8L27 28L31 23.2L45 28Z" fill="#F6C453" />
              <circle cx="28" cy="28" r="3.5" fill="#C84B31" />
            </svg>
            <div className="text-sm font-semibold text-emerald-andes">
              Expedición de 10 mundos · {totalExercises.toLocaleString('es-CO')} ejercicios
            </div>
          </div>

          <h1
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-ink leading-[1.04]"
            style={{ textShadow: '0 2px 0 rgba(255,255,255,0.75)' }}
          >
            Mateo: La gran aventura del conocimiento
          </h1>

          <p className="mt-4 text-base sm:text-lg text-ink/85 leading-relaxed max-w-lg font-medium">
            Viaja por montañas, selvas y puertos mágicos junto a Tuca y Beto el Oso.
            Supera retos adaptativos, cumple misiones diarias y colecciona insignias.
          </p>

          {hasProgress && (
            <p className="mt-3 text-sm font-semibold text-ink-muted tabular-nums">
              Explorador nivel {explorerLevel} · {stars} estrellas reunidas
            </p>
          )}

          {/* Primary Actions (<= 3 total) */}
          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              data-start="true"
              onClick={onStartAdventure}
              className="story-btn inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-base font-bold text-white bg-emerald-andes hover:bg-[#0a6549] shadow-[0_4px_0_#074c37] cursor-pointer whitespace-nowrap"
            >
              <span>{hasProgress ? 'Continuar aventura' : 'Comenzar aventura'}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onStartDiagnostic}
              className="story-btn inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-bold text-ink bg-white hover:bg-parchment border-2 border-[#e0d1b3] shadow-[0_3px_0_#d8c7a3] cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-4 h-4 text-gold-dorado" aria-hidden="true" />
              <span>{diagnosticCompleted ? 'Repetir diagnóstico' : 'Evaluación diagnóstica'}</span>
            </button>
          </div>
        </div>

        {/* Mateo Hero Portrait */}
        <div className="hidden md:flex flex-col items-center animate-float-gentle">
          <div className="w-48 h-48 lg:w-56 lg:h-56 rounded-full overflow-hidden border-4 border-white shadow-[0_12px_30px_rgba(28,36,48,0.18)] bg-parchment">
            <AssetImage
              src={ASSETS.mateo}
              alt="Mateo, niño explorador colombiano con brújula y mochila"
              className="w-full h-full object-cover"
              fallbackLabel="Mateo Explorador"
            />
          </div>
        </div>
      </section>

      {/* Quiet flat bottom control hint */}
      <footer
        className="relative z-10 px-6 sm:px-10 pt-8 pb-5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink/85"
        style={{
          background:
            'linear-gradient(180deg, rgba(251,247,238,0) 0%, rgba(251,247,238,0.72) 55%, rgba(251,247,238,0.92) 100%)',
        }}
      >
        <span>Enter o Espacio para empezar · 10 mundos interactivos · Progreso guardado en este dispositivo</span>
        <span>Hecho con cariño para Mateo (7 años)</span>
      </footer>
    </main>
  );
}
