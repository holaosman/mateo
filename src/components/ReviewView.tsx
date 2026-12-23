import { useState } from 'react';
import { CheckCircle2, Play, RefreshCw } from 'lucide-react';
import { EXERCISE_BY_ID } from '../data/exerciseBank';
import { WORLD_MAP } from '../constants/worlds';
import type { PlayerProgress, WorldId } from '../types';
import { DynamicIcon } from './Icons';

interface ReviewViewProps {
  progress: PlayerProgress;
  onStartReview: (worldId?: WorldId) => void;
  onGoToMap: () => void;
}

export function ReviewView({ progress, onStartReview, onGoToMap }: ReviewViewProps) {
  const [filterWorld, setFilterWorld] = useState<WorldId | 'all'>('all');
  const queue = progress.reviewQueue;
  const uniqueWorlds = Array.from(new Set(queue.map((q) => q.worldId)));
  const filtered = filterWorld === 'all' ? queue : queue.filter((q) => q.worldId === filterWorld);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Repaso inteligente</h1>
          <p className="text-sm text-ink-muted mt-1">
            Aquí se guardan los retos que aún no dominas. Al acertarlos 2 veces seguidas se marcan como dominados.
          </p>
        </div>

        {queue.length > 0 && (
          <button
            type="button"
            onClick={() => onStartReview(filterWorld === 'all' ? undefined : filterWorld)}
            className="story-btn inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold text-white bg-terracotta hover:bg-[#b03e27] shadow-[0_3px_0_#8a2e1a] cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-white" aria-hidden="true" />
            <span>Practicar pendientes ({filtered.length})</span>
          </button>
        )}
      </div>

      {queue.length === 0 ? (
        <article className="story-card rounded-3xl p-8 sm:p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full mx-auto bg-[#e6f5ef] text-emerald-andes flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-extrabold text-ink">
            ¡No tienes repasos pendientes!
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Cada vez que encuentres una pregunta difícil en tu aventura, aparecerá aquí automáticamente para que puedas practicarla con calma.
          </p>
          <button
            type="button"
            onClick={onGoToMap}
            className="story-btn inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-emerald-andes hover:bg-[#0a6347] shadow-[0_3px_0_#074c37] cursor-pointer"
          >
            Ir al mapa de mundos
          </button>
        </article>
      ) : (
        <>
          {/* Filter Tabs */}
          {uniqueWorlds.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterWorld('all')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  filterWorld === 'all'
                    ? 'bg-ink text-white'
                    : 'bg-white border border-[#e5d9c0] text-ink-muted hover:text-ink'
                }`}
              >
                Todos ({queue.length})
              </button>
              {uniqueWorlds.map((wId) => {
                const count = queue.filter((q) => q.worldId === wId).length;
                return (
                  <button
                    key={wId}
                    type="button"
                    onClick={() => setFilterWorld(wId)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      filterWorld === wId
                        ? 'bg-ink text-white'
                        : 'bg-white border border-[#e5d9c0] text-ink-muted hover:text-ink'
                    }`}
                  >
                    {WORLD_MAP[wId].shortName} ({count})
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => {
              const ex = EXERCISE_BY_ID[item.exerciseId];
              const world = WORLD_MAP[item.worldId];
              if (!ex) return null;
              return (
                <article
                  key={item.exerciseId}
                  className="story-card rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-ink-muted">
                      <span className="inline-flex items-center gap-1.5" style={{ color: world.accent }}>
                        <DynamicIcon name={world.iconName} className="w-4 h-4" />
                        {world.shortName}
                      </span>
                      <span className="tabular-nums">Nivel {ex.difficulty}</span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-ink leading-snug">
                      {ex.prompt}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#efe5d0]">
                    <div className="text-xs font-semibold text-ink-muted tabular-nums">
                      Dominio: {item.masteredStreak}/2 aciertos seguidos
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartReview(item.worldId)}
                      className="story-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-terracotta bg-[#fcece8] hover:bg-[#f7d8d0] cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Repasar</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
