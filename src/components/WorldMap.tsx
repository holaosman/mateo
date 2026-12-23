import { ArrowRight, CheckCircle2, Compass, Play, RefreshCw, Star } from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { DIFFICULTY_LABELS, WORLDS } from '../constants/worlds';
import { getTotalBankCount, getWorldBankCount } from '../data/exerciseBank';
import { getGlobalStats } from '../engine/adaptive';
import type { PlayerProgress, WorldId } from '../types';
import { AssetImage } from './AssetImage';
import { DynamicIcon } from './Icons';

interface WorldMapProps {
  progress: PlayerProgress;
  selectedWorldId: WorldId;
  onSelectWorld: (worldId: WorldId) => void;
  onPlayWorld: (worldId: WorldId) => void;
  onStartDiagnostic: () => void;
  onStartReview: () => void;
  onClaimMission: (missionId: string) => void;
}

const TRAIL_PATH: WorldId[] = [
  'ingles',
  'ciencias_sociales',
  'lenguaje',
  'matematicas',
  'artistica',
  'emocional',
  'educacion_fisica',
  'ciencias_naturales',
  'tecnologia',
  'logica',
];

export function WorldMap({
  progress,
  selectedWorldId,
  onSelectWorld,
  onPlayWorld,
  onStartDiagnostic,
  onStartReview,
  onClaimMission,
}: WorldMapProps) {
  const stats = getGlobalStats(progress);
  const selected = WORLDS.find((w) => w.id === selectedWorldId) ?? WORLDS[0];
  const selectedWp = progress.worlds[selected.id];
  const selectedAcc =
    selectedWp.attempted > 0
      ? Math.round((selectedWp.correct / selectedWp.attempted) * 100)
      : 0;
  const companionSrc =
    selected.companion === 'tuca'
      ? ASSETS.tuca
      : selected.companion === 'oso'
      ? ASSETS.oso
      : ASSETS.mateo;

  const polylinePoints = TRAIL_PATH.map((id) => {
    const w = WORLDS.find((x) => x.id === id)!;
    return `${w.mapPos.x},${w.mapPos.y}`;
  }).join(' ');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Top compact greeting + Diagnostic / Review prompt strip */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-md shrink-0 bg-parchment-deep">
            <AssetImage
              src={ASSETS.mateo}
              alt="Retrato de Mateo"
              className="w-full h-full object-cover"
              fallbackLabel="Mateo"
            />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
              ¡Hola, Mateo! Elige tu próximo destino
            </h1>
            <p className="text-sm text-ink-muted tabular-nums mt-0.5">
              Explorador nivel {progress.explorerLevel} · {stats.visitedWorlds}/10 mundos visitados · {getTotalBankCount().toLocaleString('es-CO')} ejercicios disponibles
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!progress.diagnosticCompleted && (
            <button
              type="button"
              onClick={onStartDiagnostic}
              className="story-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-blue-caribe hover:bg-[#10558b] shadow-[0_3px_0_#0b3e66] cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Hacer diagnóstico inicial</span>
            </button>
          )}
          {progress.reviewQueue.length > 0 && (
            <button
              type="button"
              onClick={onStartReview}
              className="story-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-terracotta hover:bg-[#ad3e27] shadow-[0_3px_0_#8a2e1a] cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Repasar pendientes ({progress.reviewQueue.length})</span>
            </button>
          )}
        </div>
      </section>

      {/* Main Split: Interactive Map (left) + Selected World Briefing & Daily Missions (right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Illustrated Map */}
        <div className="lg:col-span-7 story-card rounded-3xl overflow-hidden p-2 sm:p-3">
          <div className="relative w-full aspect-square max-h-[620px] rounded-2xl overflow-hidden bg-[#efe4ce]">
            <AssetImage
              src={ASSETS.worldMap}
              alt="Mapa ilustrado interactivo de la aventura de Mateo con 10 mundos de aprendizaje"
              className="w-full h-full object-cover"
              fallbackBg="linear-gradient(135deg, #cde8e2 0%, #e7f0d2 55%, #f4dcc0 100%)"
              fallbackLabel="Mapa de la Aventura"
            />

            {/* Connecting dashed trail SVG */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <polyline
                points={polylinePoints}
                fill="none"
                stroke="#FFF7E4"
                strokeWidth="1.2"
                strokeDasharray="2.2 2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.9"
              />
            </svg>

            {/* 10 Interactive World Pins */}
            {WORLDS.map((w) => {
              const wp = progress.worlds[w.id];
              const isSelected = w.id === selected.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSelectWorld(w.id)}
                  onDoubleClick={() => onPlayWorld(w.id)}
                  aria-label={`${w.placeName} (${w.name}), Nivel ${wp.level}`}
                  aria-pressed={isSelected}
                  style={{
                    left: `${w.mapPos.x}%`,
                    top: `${w.mapPos.y}%`,
                    transform: 'translate(-50%, -50%)',
                    backgroundColor: isSelected ? w.accent : '#FFFFFF',
                    borderColor: isSelected ? '#FFFFFF' : w.accent,
                    color: isSelected ? '#FFFFFF' : w.accent,
                  }}
                  className={`absolute flex flex-col items-center justify-center border-[2.5px] sm:border-[3px] shadow-[0_4px_12px_rgba(28,36,48,0.28)] cursor-pointer transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    isSelected
                      ? 'z-20 scale-110 rounded-full sm:rounded-2xl w-11 h-11 sm:w-auto sm:h-auto sm:px-2.5 sm:py-2'
                      : 'z-10 hover:scale-105 rounded-full sm:rounded-2xl w-10 h-10 sm:w-auto sm:h-auto sm:p-2'
                  }`}
                >
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <DynamicIcon name={w.iconName} className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span
                      className={`text-[10px] sm:text-[11px] font-extrabold tabular-nums leading-none ${
                        isSelected ? 'text-white' : 'text-ink'
                      }`}
                    >
                      {wp.level}
                    </span>
                  </div>
                  <span
                    className={`hidden sm:block mt-0.5 text-[11px] font-bold leading-tight whitespace-nowrap ${
                      isSelected ? 'text-white' : 'text-ink'
                    }`}
                  >
                    {w.shortName}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="px-2 pt-2.5 pb-1 text-xs text-ink-muted flex items-center justify-between">
            <span>Toca un destino para explorarlo o haz doble clic para entrar directo.</span>
            <span className="hidden sm:inline tabular-nums">5 niveles adaptativos por mundo</span>
          </p>
        </div>

        {/* Right Column: Selected World Briefing + Daily Missions */}
        <div className="lg:col-span-5 space-y-5">
          {/* Selected World Action Card */}
          <article className="story-card rounded-3xl p-5 sm:p-6 animate-pop-in">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-ink-muted">
                  {selected.placeName} · {DIFFICULTY_LABELS[selectedWp.level].name} (Nivel {selectedWp.level}/5)
                </div>
                <h2 className="mt-1 text-2xl font-extrabold text-ink leading-tight">
                  {selected.name}
                </h2>
              </div>
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: selected.accentSoft, color: selected.accent }}
              >
                <DynamicIcon name={selected.iconName} className="w-6 h-6" />
              </div>
            </div>

            <p className="mt-3 text-sm text-ink-muted leading-relaxed">
              {selected.description}
            </p>

            {/* Companion Speech */}
            <div className="mt-4 flex items-center gap-3 p-3 rounded-2xl bg-parchment border border-[#e6dbc3]">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shrink-0 bg-white">
                <AssetImage
                  src={companionSrc}
                  alt={selected.companionName}
                  className="w-full h-full object-cover"
                  fallbackLabel={selected.companionName}
                />
              </div>
              <p className="text-xs sm:text-sm font-medium text-ink leading-snug">
                <strong className="font-bold">{selected.companionName}:</strong> “{selected.greeting}”
              </p>
            </div>

            {/* World Metrics */}
            <div className="mt-4 grid grid-cols-3 gap-3 text-center tabular-nums">
              <div className="py-2.5 px-2 rounded-xl bg-parchment">
                <div className="text-lg font-extrabold text-ink">{selectedWp.correct}</div>
                <div className="text-[11px] font-medium text-ink-muted">Aciertos</div>
              </div>
              <div className="py-2.5 px-2 rounded-xl bg-parchment">
                <div className="text-lg font-extrabold text-ink">
                  {selectedWp.attempted > 0 ? `${selectedAcc}%` : '—'}
                </div>
                <div className="text-[11px] font-medium text-ink-muted">Precisión</div>
              </div>
              <div className="py-2.5 px-2 rounded-xl bg-parchment">
                <div className="text-lg font-extrabold text-ink">{getWorldBankCount(selected.id)}</div>
                <div className="text-[11px] font-medium text-ink-muted">Ejercicios</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onPlayWorld(selected.id)}
              className="story-btn mt-5 w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl text-base font-bold text-white cursor-pointer"
              style={{
                backgroundColor: selected.accent,
                boxShadow: '0 4px 0 rgba(28, 36, 48, 0.22)',
              }}
            >
              <Play className="w-5 h-5 fill-white" aria-hidden="true" />
              <span>Entrar a {selected.shortName}</span>
            </button>

            <p className="mt-3 text-[11px] text-ink-muted leading-snug">
              {selected.curriculumCo}
            </p>
          </article>

          {/* Daily Missions Card */}
          <article className="story-card-warm rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-lg font-extrabold text-ink">Misiones de hoy</h3>
              <span className="text-xs font-semibold text-ink-muted tabular-nums">
                {progress.dailyMissions.filter((m) => m.claimed).length}/3 reclamadas
              </span>
            </div>

            <div className="space-y-3">
              {progress.dailyMissions.map((m) => {
                const done = m.progress >= m.target;
                const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
                return (
                  <div
                    key={m.id}
                    className="p-3 rounded-2xl bg-white border border-[#e5d9c0]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-ink truncate">{m.title}</div>
                        <div className="text-xs text-ink-muted mt-0.5">{m.description}</div>
                      </div>
                      <div className="text-xs font-bold text-ink-muted tabular-nums shrink-0 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-gold-dorado fill-gold-dorado" aria-hidden="true" />
                        <span>+{m.rewardStars}</span>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="flex-1 h-2.5 rounded-full bg-parchment-deep overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: m.claimed ? '#0E7C5A' : done ? '#D98A16' : '#1466A6',
                          }}
                        />
                      </div>
                      <span className="text-xs font-bold text-ink tabular-nums w-12 text-right">
                        {m.progress}/{m.target}
                      </span>
                      {done && !m.claimed ? (
                        <button
                          type="button"
                          onClick={() => onClaimMission(m.id)}
                          className="story-btn px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-gold-dorado hover:bg-[#be760f] cursor-pointer whitespace-nowrap"
                        >
                          Reclamar
                        </button>
                      ) : m.claimed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-andes whitespace-nowrap">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Lista
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </section>

      {/* Full 10 Worlds Directory Grid */}
      <section aria-labelledby="worlds-heading" className="pt-2">
        <div className="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 id="worlds-heading" className="text-2xl font-extrabold text-ink">
              Los 10 mundos del conocimiento
            </h2>
            <p className="text-sm text-ink-muted">
              Alineados con Colombia (1.° y 2.° de primaria) y México (Fase 3).
            </p>
          </div>
          <span className="text-xs font-semibold text-ink-muted tabular-nums whitespace-nowrap">
            {stats.xpIntoLevel}/120 XP para nivel {progress.explorerLevel + 1}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {WORLDS.map((w) => {
            const wp = progress.worlds[w.id];
            const acc = wp.attempted > 0 ? Math.round((wp.correct / wp.attempted) * 100) : 0;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => onPlayWorld(w.id)}
                className="story-card story-btn text-left rounded-2xl p-4 flex flex-col justify-between gap-3 hover:-translate-y-0.5 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: w.accentSoft, color: w.accent }}
                    >
                      <DynamicIcon name={w.iconName} className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-ink-muted tabular-nums">
                      Nivel {wp.level}/5
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-ink leading-snug">
                    {w.shortName}
                  </h3>
                  <p className="text-xs text-ink-muted mt-0.5">{w.placeName}</p>
                </div>

                <div>
                  <div className="h-1.5 w-full rounded-full bg-parchment-deep overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(wp.attempted > 0 ? 12 : 0, (wp.level / 5) * 100)}%`,
                        backgroundColor: w.accent,
                      }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-ink-muted tabular-nums">
                    <span>{wp.attempted > 0 ? `${acc}% acierto` : 'Nuevo destino'}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-ink" aria-hidden="true" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
