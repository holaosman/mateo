import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Download,
  Lock,
  RotateCcw,
  Upload,
  XCircle,
} from 'lucide-react';
import { DIFFICULTY_LABELS, WORLDS, WORLD_MAP } from '../constants/worlds';
import { getTotalBankCount, getWorldBankCount } from '../data/exerciseBank';
import { getGlobalStats, getParentRecommendations, getTodayKey } from '../engine/adaptive';
import { exportProgressJson, parseImportedProgress } from '../utils/storage';
import type { PlayerProgress, WorldId } from '../types';
import { ConfirmDialog } from './ConfirmDialog';
import { DynamicIcon } from './Icons';

interface ParentDashboardProps {
  progress: PlayerProgress;
  onStartDiagnostic: () => void;
  onPlayWorld: (worldId: WorldId) => void;
  onImportProgress: (next: PlayerProgress) => void;
  onResetProgress: () => void;
}

export function ParentDashboard({
  progress,
  onStartDiagnostic,
  onPlayWorld,
  onImportProgress,
  onResetProgress,
}: ParentDashboardProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [historyFilter, setHistoryFilter] = useState<WorldId | 'all'>('all');
  const [resultFilter, setResultFilter] = useState<'all' | 'correct' | 'wrong'>('all');
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const stats = getGlobalStats(progress);
  const recommendations = getParentRecommendations(progress);
  const totalBank = getTotalBankCount();

  // Last 7 days bar data
  const last7Days = useMemo(() => {
    const out: { date: string; label: string; attempts: number; correct: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = getTodayKey(d);
      const found = progress.dailyLog.find((l) => l.date === key);
      const label = d.toLocaleDateString('es-CO', { weekday: 'short' }).slice(0, 3);
      out.push({
        date: key,
        label,
        attempts: found?.attempts ?? 0,
        correct: found?.correct ?? 0,
      });
    }
    return out;
  }, [progress.dailyLog]);

  const maxDaily = Math.max(4, ...last7Days.map((d) => d.attempts));

  const filteredHistory = useMemo(() => {
    return progress.history.filter((h) => {
      if (historyFilter !== 'all' && h.worldId !== historyFilter) return false;
      if (resultFilter === 'correct' && !h.correct) return false;
      if (resultFilter === 'wrong' && h.correct) return false;
      return true;
    });
  }, [progress.history, historyFilter, resultFilter]);

  const handleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (gateInput.trim() === '24') {
      setUnlocked(true);
      setGateError('');
    } else {
      setGateError('Respuesta incorrecta. Pista para adultos: 6 × 4.');
    }
  };

  const handleExport = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progreso-mateo-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Respaldo descargado correctamente.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedProgress(String(reader.result ?? ''));
      if (parsed) {
        onImportProgress(parsed);
        setStatusMessage('Progreso restaurado desde el archivo.');
      } else {
        setStatusMessage('El archivo no es un respaldo válido de Mateo Aventura.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <article className="story-card rounded-3xl p-7 text-center space-y-4 animate-pop-in">
          <div className="w-14 h-14 rounded-2xl mx-auto bg-[#e7f2fb] text-blue-caribe flex items-center justify-center">
            <Lock className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold text-ink">Acceso para padres y cuidadores</h1>
          <p className="text-sm text-ink-muted">
            Para proteger los ajustes y reportes de Mateo, resuelve esta pregunta rápida:
          </p>
          <form onSubmit={handleGateSubmit} className="space-y-3 pt-1">
            <label htmlFor="parent-gate" className="block text-lg font-extrabold text-ink">
              ¿Cuánto es 6 × 4?
            </label>
            <input
              id="parent-gate"
              type="text"
              inputMode="numeric"
              value={gateInput}
              onChange={(e) => setGateInput(e.target.value)}
              placeholder="Escribe el resultado"
              className="w-full px-4 py-3 rounded-xl border-2 border-[#ded0b4] bg-parchment text-center text-lg font-bold tabular-nums focus:outline-none focus:border-blue-caribe"
            />
            {gateError && <p className="text-xs font-semibold text-terracotta">{gateError}</p>}
            <button
              type="submit"
              className="story-btn w-full py-3 rounded-xl text-sm font-bold text-white bg-blue-caribe hover:bg-[#105388] shadow-[0_3px_0_#0b3d64] cursor-pointer"
            >
              Entrar al panel
            </button>
          </form>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Header & Utility Actions */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-caribe">
            Seguimiento pedagógico · Colombia (MEN 1.° y 2.°) y México (SEP Fase 3)
          </div>
          <h1 className="text-3xl font-extrabold text-ink mt-1">
            Panel de seguimiento para padres
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Progreso guardado localmente en este navegador · Banco activo: {totalBank.toLocaleString('es-CO')} ejercicios.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onStartDiagnostic}
            className="story-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-ink bg-white border border-[#ded0b4] hover:bg-parchment cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-blue-caribe" aria-hidden="true" />
            <span>{progress.diagnosticCompleted ? 'Repetir diagnóstico' : 'Iniciar diagnóstico'}</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="story-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-ink bg-white border border-[#ded0b4] hover:bg-parchment cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Exportar JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="story-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-ink bg-white border border-[#ded0b4] hover:bg-parchment cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Importar</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => setShowResetDialog(true)}
            className="story-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-terracotta bg-[#fcece8] border border-[#ebb3a5] hover:bg-[#f7d8d0] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        </div>
      </section>

      {statusMessage && (
        <div role="status" className="p-3.5 rounded-xl bg-[#e6f5ef] border border-[#9ed6c1] text-sm font-semibold text-[#084c36]">
          {statusMessage}
        </div>
      )}

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4 tabular-nums">
        <div className="story-card rounded-2xl p-4">
          <div className="text-xs font-semibold text-ink-muted">Ejercicios respondidos</div>
          <div className="text-2xl font-extrabold text-ink mt-1">{stats.totalAttempted}</div>
          <div className="text-[11px] text-ink-muted mt-0.5">{stats.uniqueSeen} únicos explorados</div>
        </div>
        <div className="story-card rounded-2xl p-4">
          <div className="text-xs font-semibold text-ink-muted">Precisión global</div>
          <div className="text-2xl font-extrabold text-emerald-andes mt-1">
            {stats.totalAttempted > 0 ? `${stats.accuracy}%` : '—'}
          </div>
          <div className="text-[11px] text-ink-muted mt-0.5">
            {stats.totalCorrect} {stats.totalCorrect === 1 ? 'acierto' : 'aciertos'}
          </div>
        </div>
        <div className="story-card rounded-2xl p-4">
          <div className="text-xs font-semibold text-ink-muted">Por repasar</div>
          <div className="text-2xl font-extrabold text-terracotta mt-1">{stats.reviewCount}</div>
          <div className="text-[11px] text-ink-muted mt-0.5">En cola adaptativa</div>
        </div>
        <div className="story-card rounded-2xl p-4">
          <div className="text-xs font-semibold text-ink-muted">Mundos visitados</div>
          <div className="text-2xl font-extrabold text-blue-caribe mt-1">{stats.visitedWorlds}/10</div>
          <div className="text-[11px] text-ink-muted mt-0.5">Racha: {progress.streakDays} día(s)</div>
        </div>
        <div className="story-card rounded-2xl p-4 col-span-2 lg:col-span-1">
          <div className="text-xs font-semibold text-ink-muted">Tiempo estimado</div>
          <div className="text-2xl font-extrabold text-ink mt-1">
            {Math.round(progress.totalMinutesEstimate)} min
          </div>
          <div className="text-[11px] text-ink-muted mt-0.5">
            Diagnóstico: {progress.diagnosticCompleted ? 'Completo' : 'Pendiente'}
          </div>
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Accuracy per World SVG Bar Chart */}
        <article className="lg:col-span-8 story-card rounded-3xl p-5 sm:p-6">
          <h2 className="text-lg font-extrabold text-ink">Precisión y nivel adaptativo por mundo</h2>
          <p className="text-xs text-ink-muted mt-0.5 mb-5">
            Porcentaje de acierto acumulado y nivel actual (1–5) en cada área.
          </p>
          <div className="space-y-3">
            {WORLDS.map((w) => {
              const wp = progress.worlds[w.id];
              const acc = wp.attempted > 0 ? Math.round((wp.correct / wp.attempted) * 100) : 0;
              return (
                <div key={w.id} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <div className="col-span-4 sm:col-span-3 font-bold text-ink truncate flex items-center gap-1.5">
                    <DynamicIcon name={w.iconName} className="w-3.5 h-3.5 shrink-0" style={{ color: w.accent }} />
                    <span className="truncate">{w.shortName}</span>
                  </div>
                  <div className="col-span-5 sm:col-span-6 h-3 rounded-full bg-parchment-deep overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${wp.attempted > 0 ? Math.max(4, acc) : 0}%`,
                        backgroundColor: w.accent,
                      }}
                    />
                  </div>
                  <div className="col-span-3 text-right font-semibold text-ink-muted tabular-nums whitespace-nowrap">
                    {wp.attempted > 0 ? `${acc}% · Nv.${wp.level}` : `Nv.${wp.level} (—)`}
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        {/* Last 7 Days Activity SVG Chart */}
        <article className="lg:col-span-4 story-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-ink">Actividad últimos 7 días</h2>
            <p className="text-xs text-ink-muted mt-0.5">Retos respondidos cada día.</p>
          </div>
          <div className="mt-6 h-48 flex items-end justify-between gap-2 pt-4">
            {last7Days.map((day) => {
              const hPct = Math.round((day.attempts / maxDaily) * 100);
              const cPct = day.attempts > 0 ? Math.round((day.correct / day.attempts) * 100) : 0;
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[11px] font-bold text-ink-muted tabular-nums">
                    {day.attempts > 0 ? day.attempts : ''}
                  </span>
                  <div className="w-full max-w-[34px] h-32 rounded-t-lg bg-parchment-deep flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-t-lg transition-all duration-300 relative"
                      style={{ height: `${Math.max(day.attempts > 0 ? 12 : 0, hPct)}%`, backgroundColor: '#b7d6cc' }}
                      title={`${day.date}: ${day.correct}/${day.attempts} aciertos`}
                    >
                      <div
                        className="absolute bottom-0 left-0 right-0 bg-emerald-andes rounded-t-sm"
                        style={{ height: `${cPct}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-ink-muted capitalize">{day.label}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-center gap-4 text-[11px] font-semibold text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-andes" />
              Aciertos
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#b7d6cc]" />
              Intentos
            </span>
          </div>
        </article>
      </section>

      {/* Recommendations */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold text-ink">Recomendaciones personalizadas para casa</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.map((rec, i) => (
            <article key={i} className="story-card rounded-2xl p-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold text-ink">{rec.title}</h3>
                <p className="text-xs text-ink-muted mt-1 leading-relaxed">{rec.detail}</p>
              </div>
              {rec.worldId && (
                <button
                  type="button"
                  onClick={() => onPlayWorld(rec.worldId!)}
                  className="story-btn px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-andes hover:bg-[#0a6347] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Ir
                </button>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Curriculum Matrix (Colombia 1°–2° + México Fase 3) */}
      <section className="story-card rounded-3xl p-5 sm:p-6 overflow-x-auto">
        <h2 className="text-lg font-extrabold text-ink mb-1">Alineación curricular</h2>
        <p className="text-xs text-ink-muted mb-4">
          Cobertura de referentes de Colombia (MEN DBA 1.° y 2.°) y México (SEP Fase 3) por mundo.
        </p>
        <table className="w-full text-left text-xs min-w-[680px]">
          <thead>
            <tr className="border-b border-[#e5d9c0] text-ink-muted">
              <th className="py-2.5 pr-4 font-bold">Mundo</th>
              <th className="py-2.5 pr-4 font-bold">Colombia (1.° y 2.°)</th>
              <th className="py-2.5 pr-4 font-bold">México (Fase 3)</th>
              <th className="py-2.5 pr-4 font-bold text-right">Banco</th>
              <th className="py-2.5 font-bold text-right">Nivel</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0e7d5]">
            {WORLDS.map((w) => {
              const wp = progress.worlds[w.id];
              return (
                <tr key={w.id}>
                  <td className="py-3 pr-4 font-bold text-ink whitespace-nowrap">{w.shortName}</td>
                  <td className="py-3 pr-4 text-ink-muted">{w.curriculumCo}</td>
                  <td className="py-3 pr-4 text-ink-muted">{w.curriculumMx}</td>
                  <td className="py-3 pr-4 text-right font-semibold tabular-nums">{getWorldBankCount(w.id)}</td>
                  <td className="py-3 text-right font-bold tabular-nums" style={{ color: w.accent }}>
                    {DIFFICULTY_LABELS[wp.level].name} ({wp.level})
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Filterable History Table */}
      <section className="story-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-ink">Historial reciente de práctica</h2>
            <p className="text-xs text-ink-muted">
              {filteredHistory.length === 1
                ? '1 respuesta registrada.'
                : `Últimas ${filteredHistory.length} respuestas registradas.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filtrar historial por mundo"
              value={historyFilter}
              onChange={(e) => setHistoryFilter(e.target.value as WorldId | 'all')}
              className="px-3 py-2 rounded-xl border border-[#ded0b4] bg-parchment text-xs font-semibold text-ink"
            >
              <option value="all">Todos los mundos</option>
              {WORLDS.map((w) => (
                <option key={w.id} value={w.id}>{w.shortName}</option>
              ))}
            </select>
            <select
              aria-label="Filtrar historial por resultado"
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value as 'all' | 'correct' | 'wrong')}
              className="px-3 py-2 rounded-xl border border-[#ded0b4] bg-parchment text-xs font-semibold text-ink"
            >
              <option value="all">Todos los resultados</option>
              <option value="correct">Solo aciertos</option>
              <option value="wrong">Solo por reforzar</option>
            </select>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <p className="text-sm text-ink-muted py-6 text-center">
            Aún no hay registros con este filtro. ¡Cuando Mateo juegue su primera ronda aparecerán aquí!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[600px]">
              <thead>
                <tr className="border-b border-[#e5d9c0] text-ink-muted">
                  <th className="py-2 pr-3 font-bold">Fecha</th>
                  <th className="py-2 pr-3 font-bold">Mundo</th>
                  <th className="py-2 pr-3 font-bold">Habilidad</th>
                  <th className="py-2 pr-3 font-bold">Nivel</th>
                  <th className="py-2 pr-3 font-bold">Respuesta</th>
                  <th className="py-2 font-bold text-right">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0e7d5]">
                {filteredHistory.slice(0, 30).map((h) => {
                  const w = WORLD_MAP[h.worldId];
                  const dt = new Date(h.timestamp).toLocaleString('es-CO', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  return (
                    <tr key={h.id}>
                      <td className="py-2.5 pr-3 text-ink-muted tabular-nums whitespace-nowrap">{dt}</td>
                      <td className="py-2.5 pr-3 font-bold text-ink whitespace-nowrap">{w.shortName}</td>
                      <td className="py-2.5 pr-3 text-ink-muted capitalize">{h.skillTag.replace(/_/g, ' ')}</td>
                      <td className="py-2.5 pr-3 tabular-nums">{h.difficulty}</td>
                      <td className="py-2.5 pr-3 text-ink max-w-[200px] truncate">{h.userAnswer}</td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        {h.correct ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-andes">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Acierto
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-bold text-terracotta">
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            Reforzar
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={showResetDialog}
        title="¿Reiniciar todo el progreso de Mateo?"
        description="Se borrarán sus estrellas, monedas, insignias, niveles y todo el historial guardado en este dispositivo. Puedes exportar un respaldo JSON antes."
        confirmLabel="Sí, reiniciar"
        danger
        onCancel={() => setShowResetDialog(false)}
        onConfirm={() => {
          setShowResetDialog(false);
          onResetProgress();
          setStatusMessage('Progreso reiniciado. ¡Una nueva aventura comienza!');
        }}
      />
    </div>
  );
}
