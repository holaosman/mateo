import { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CheckCircle2, Delete, Play, RotateCcw, Star, Timer } from 'lucide-react';
import { evaluateArrowPath } from '../data/exerciseBank';
import type { ArrowDirection, VisualData } from '../types';

export function AnalogClock({ hour = 3, minute = 0 }: { hour?: number; minute?: number }) {
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minAngle = minute * 6;
  return (
    <svg width="168" height="168" viewBox="0 0 160 160" role="img" aria-label={`Reloj analógico marcando las ${hour}:${minute === 0 ? '00' : minute}`}>
      <circle cx="80" cy="80" r="72" fill="#FFFFFF" stroke="#0E7C5A" strokeWidth="6" />
      <circle cx="80" cy="80" r="64" fill="#FBF7EE" stroke="#E5D9C0" strokeWidth="1.5" />
      {Array.from({ length: 12 }).map((_, i) => {
        const n = i + 1;
        const rad = ((n * 30 - 90) * Math.PI) / 180;
        const x = 80 + Math.cos(rad) * 51;
        const y = 80 + Math.sin(rad) * 51;
        return (
          <text
            key={n}
            x={x}
            y={y + 4.5}
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="#1C2430"
          >
            {n}
          </text>
        );
      })}
      {/* Hour hand */}
      <line
        x1="80"
        y1="80"
        x2={80 + Math.sin((hourAngle * Math.PI) / 180) * 33}
        y2={80 - Math.cos((hourAngle * Math.PI) / 180) * 33}
        stroke="#1C2430"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Minute hand */}
      <line
        x1="80"
        y1="80"
        x2={80 + Math.sin((minAngle * Math.PI) / 180) * 48}
        y2={80 - Math.cos((minAngle * Math.PI) / 180) * 48}
        stroke="#C84B31"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="80" cy="80" r="5" fill="#D98A16" />
    </svg>
  );
}

export function ShapeIllustration({
  shape,
  color = '#0E7C5A',
}: {
  shape: NonNullable<VisualData['shape']>;
  color?: string;
}) {
  return (
    <svg width="160" height="140" viewBox="0 0 160 140" role="img" aria-label={`Figura geométrica: ${shape}`}>
      {shape === 'triangulo' && (
        <polygon points="80,18 140,120 20,120" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="6" strokeLinejoin="round" />
      )}
      {shape === 'cuadrado' && (
        <rect x="30" y="20" width="100" height="100" rx="6" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="6" />
      )}
      {shape === 'rectangulo' && (
        <rect x="14" y="34" width="132" height="72" rx="6" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="6" />
      )}
      {shape === 'circulo' && (
        <circle cx="80" cy="70" r="52" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="6" />
      )}
      {shape === 'pentagono' && (
        <polygon points="80,16 134,56 113,118 47,118 26,56" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="6" strokeLinejoin="round" />
      )}
      {shape === 'hexagono' && (
        <polygon points="80,16 132,44 132,96 80,124 28,96 28,44" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="6" strokeLinejoin="round" />
      )}
      {shape === 'rombo' && (
        <polygon points="80,14 132,70 80,126 28,70" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="6" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export function ColombianCoins({ coins }: { coins: number[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {coins.map((value, i) => {
        const size = value >= 1000 ? 'w-18 h-18' : value >= 500 ? 'w-16 h-16' : 'w-14 h-14';
        const isGold = value >= 500;
        return (
          <div
            key={`${value}-${i}`}
            className={`${size} rounded-full flex flex-col items-center justify-center font-extrabold tabular-nums border-[3px] shadow-sm`}
            style={{
              backgroundColor: isGold ? '#FDF0C8' : '#ECEFF2',
              borderColor: isGold ? '#C98A1A' : '#8A96A3',
              color: isGold ? '#6E4704' : '#2C3745',
            }}
          >
            <span className="text-xs sm:text-sm leading-none">${value}</span>
            <span className="text-[9px] font-semibold opacity-75 mt-0.5">COP</span>
          </div>
        );
      })}
    </div>
  );
}

export function VisualCountBoard({
  count,
  symbol = '⭐',
  label = 'objetos',
  interactive = true,
}: {
  count: number;
  symbol?: string;
  label?: string;
  interactive?: boolean;
}) {
  const [marked, setMarked] = useState<number[]>([]);

  useEffect(() => {
    setMarked([]);
  }, [count, symbol]);

  const toggle = (idx: number) => {
    if (!interactive) return;
    setMarked((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-md">
        {Array.from({ length: count }).map((_, i) => {
          const isMarked = marked.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              aria-label={`${label} número ${i + 1}${isMarked ? ' contado' : ''}`}
              className={`w-12 h-12 rounded-2xl text-2xl flex items-center justify-center border-2 transition-transform cursor-pointer ${
                isMarked
                  ? 'bg-emerald-andes/15 border-emerald-andes scale-95'
                  : 'bg-white border-[#e5d9c0] hover:scale-105'
              }`}
            >
              <span>{symbol}</span>
            </button>
          );
        })}
      </div>
      {interactive && (
        <p className="text-xs font-semibold text-ink-muted tabular-nums">
          {marked.length > 0 ? `Llevas contados: ${marked.length}` : 'Puedes tocar cada imagen para ir contando'}
        </p>
      )}
    </div>
  );
}

const PRIMARY_COLORS = [
  { id: 'rojo', label: 'Rojo', hex: '#DC2626' },
  { id: 'amarillo', label: 'Amarillo', hex: '#FACC15' },
  { id: 'azul', label: 'Azul', hex: '#2563EB' },
];

export function ColorMixerLab({
  targetHex,
  disabled,
  onSubmitPair,
}: {
  targetHex: string;
  disabled: boolean;
  onSubmitPair: (pair: [string, string]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (id: string) => {
    if (disabled) return;
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const mixedHex = (() => {
    if (selected.length < 2) return '#EFE8D8';
    const sorted = [...selected].sort().join('+');
    if (sorted === 'amarillo+rojo') return '#F97316';
    if (sorted === 'amarillo+azul') return '#16A34A';
    if (sorted === 'azul+rojo') return '#7C3AED';
    return '#EFE8D8';
  })();

  const handleMix = () => {
    if (selected.length !== 2 || disabled) return;
    const sorted = [...selected].sort() as [string, string];
    onSubmitPair(sorted);
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-center gap-6">
        <div className="flex flex-col items-center gap-1.5">
          <div
            className="w-20 h-20 rounded-2xl border-4 border-white shadow-md"
            style={{ backgroundColor: targetHex }}
          />
          <span className="text-xs font-bold text-ink-muted">Color meta</span>
        </div>
        <span className="text-xl font-bold text-ink-muted">→</span>
        <div className="flex flex-col items-center gap-1.5">
          <div
            className="w-20 h-20 rounded-2xl border-4 border-white shadow-md transition-colors duration-200"
            style={{ backgroundColor: mixedHex }}
          />
          <span className="text-xs font-bold text-ink-muted">Tu mezcla</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {PRIMARY_COLORS.map((c) => {
          const active = selected.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              disabled={disabled}
              onClick={() => toggle(c.id)}
              className={`story-btn flex items-center gap-2.5 px-4 py-3 rounded-2xl border-2 text-sm font-bold cursor-pointer ${
                active ? 'border-ink bg-white shadow-sm scale-105' : 'border-[#e5d9c0] bg-parchment hover:bg-white'
              }`}
            >
              <span
                className="w-6 h-6 rounded-full border border-black/15"
                style={{ backgroundColor: c.hex }}
              />
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={selected.length !== 2 || disabled}
        onClick={handleMix}
        className="story-btn px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gold-dorado hover:bg-[#b8710f] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed shadow-[0_3px_0_#8d5509]"
      >
        Mezclar y comprobar
      </button>
    </div>
  );
}

const DIR_LABELS: Record<ArrowDirection, string> = {
  U: '↑',
  D: '↓',
  L: '←',
  R: '→',
};

export function ArrowPathLab({
  gridSize = 4,
  start = [0, 0],
  goal = [2, 0],
  obstacles = [],
  disabled,
  onComplete,
}: {
  gridSize?: number;
  start?: [number, number];
  goal?: [number, number];
  obstacles?: [number, number][];
  disabled: boolean;
  onComplete: (reached: boolean, path: ArrowDirection[]) => void;
}) {
  const [path, setPath] = useState<ArrowDirection[]>([]);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [previewTrace, setPreviewTrace] = useState<[number, number][]>([start]);

  useEffect(() => {
    setPath([]);
    setStatusMsg('');
    setPreviewTrace([start]);
  }, [start[0], start[1], goal[0], goal[1], gridSize]);

  const addDir = (d: ArrowDirection) => {
    if (disabled || path.length >= 12) return;
    const next = [...path, d];
    setPath(next);
    const res = evaluateArrowPath(gridSize, start, goal, obstacles, next);
    setPreviewTrace(res.trace);
    setStatusMsg('');
  };

  const undo = () => {
    if (disabled) return;
    const next = path.slice(0, -1);
    setPath(next);
    setPreviewTrace(evaluateArrowPath(gridSize, start, goal, obstacles, next).trace);
    setStatusMsg('');
  };

  const reset = () => {
    if (disabled) return;
    setPath([]);
    setPreviewTrace([start]);
    setStatusMsg('');
  };

  const runPath = () => {
    if (disabled || path.length === 0) return;
    const res = evaluateArrowPath(gridSize, start, goal, obstacles, path);
    setPreviewTrace(res.trace);
    if (res.reached) {
      onComplete(true, path);
    } else if (res.hitObstacle) {
      setStatusMsg('¡Ups! Tuca chocó con una roca. Borra un paso y rodea el obstáculo.');
    } else if (res.outOfBounds) {
      setStatusMsg('¡Ups! La ruta se salió del mapa. Prueba otra dirección.');
    } else {
      setStatusMsg('Casi llegas. Agrega más flechas hasta tocar la estrella dorada.');
    }
  };

  const obsSet = new Set(obstacles.map(([x, y]) => `${x},${y}`));
  const traceSet = new Set(previewTrace.map(([x, y]) => `${x},${y}`));
  const currentPos = previewTrace[previewTrace.length - 1] ?? start;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Grid */}
      <div
        className="grid gap-1.5 p-2.5 rounded-2xl bg-[#efe5d0] border-2 border-[#dfd1b2]"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: gridSize * gridSize }).map((_, idx) => {
          const x = idx % gridSize;
          const y = Math.floor(idx / gridSize);
          const isStart = x === start[0] && y === start[1];
          const isGoal = x === goal[0] && y === goal[1];
          const isObs = obsSet.has(`${x},${y}`);
          const isCurrent = x === currentPos[0] && y === currentPos[1];
          const visited = traceSet.has(`${x},${y}`);
          return (
            <div
              key={`${x}-${y}`}
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-xl border ${
                isGoal
                  ? 'bg-[#fef3c7] border-gold-dorado'
                  : isObs
                  ? 'bg-[#c9bfae] border-[#a89b84]'
                  : isCurrent
                  ? 'bg-blue-caribe/20 border-blue-caribe'
                  : visited
                  ? 'bg-emerald-andes/12 border-emerald-andes/40'
                  : 'bg-white border-[#e5d9c0]'
              }`}
            >
              {isObs ? '🪨' : isGoal ? (isCurrent ? '🎉' : '⭐') : isCurrent ? '🐦' : isStart ? '🚩' : ''}
            </div>
          );
        })}
      </div>

      {/* Programmed arrow sequence */}
      <div className="min-h-[42px] w-full max-w-sm px-3 py-2 rounded-xl bg-white border border-[#e5d9c0] flex flex-wrap items-center gap-1.5">
        {path.length === 0 ? (
          <span className="text-xs text-ink-muted">Tu algoritmo aparecerá aquí...</span>
        ) : (
          path.map((d, i) => (
            <span
              key={i}
              className="w-7 h-7 rounded-lg bg-[#e4f5f8] text-[#0B7285] font-bold text-sm flex items-center justify-center"
            >
              {DIR_LABELS[d]}
            </span>
          ))
        )}
      </div>

      {statusMsg && (
        <p className="text-xs font-semibold text-terracotta text-center max-w-sm">{statusMsg}</p>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" disabled={disabled} onClick={() => addDir('L')} aria-label="Flecha izquierda" className="story-btn p-2.5 rounded-xl bg-white border-2 border-[#e0d1b3] hover:bg-parchment cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button type="button" disabled={disabled} onClick={() => addDir('U')} aria-label="Flecha arriba" className="story-btn p-2.5 rounded-xl bg-white border-2 border-[#e0d1b3] hover:bg-parchment cursor-pointer">
          <ArrowUp className="w-5 h-5" />
        </button>
        <button type="button" disabled={disabled} onClick={() => addDir('D')} aria-label="Flecha abajo" className="story-btn p-2.5 rounded-xl bg-white border-2 border-[#e0d1b3] hover:bg-parchment cursor-pointer">
          <ArrowDown className="w-5 h-5" />
        </button>
        <button type="button" disabled={disabled} onClick={() => addDir('R')} aria-label="Flecha derecha" className="story-btn p-2.5 rounded-xl bg-white border-2 border-[#e0d1b3] hover:bg-parchment cursor-pointer">
          <ArrowRight className="w-5 h-5" />
        </button>
        <button type="button" disabled={disabled || path.length === 0} onClick={undo} aria-label="Borrar último paso" className="story-btn p-2.5 rounded-xl bg-parchment-deep text-ink hover:bg-[#e3d7be] cursor-pointer disabled:opacity-40">
          <Delete className="w-5 h-5" />
        </button>
        <button type="button" disabled={disabled || path.length === 0} onClick={reset} aria-label="Reiniciar ruta" className="story-btn p-2.5 rounded-xl bg-parchment-deep text-ink hover:bg-[#e3d7be] cursor-pointer disabled:opacity-40">
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>

      <button
        type="button"
        disabled={disabled || path.length === 0}
        onClick={runPath}
        className="story-btn inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-[#0B7285] hover:bg-[#085c6b] disabled:opacity-45 shadow-[0_3px_0_#06424d] cursor-pointer disabled:cursor-not-allowed"
      >
        <Play className="w-4 h-4 fill-white" aria-hidden="true" />
        <span>Ejecutar ruta</span>
      </button>
    </div>
  );
}

export function ActiveMovementTimer({
  name,
  durationSec = 15,
  steps = [],
  disabled,
  onComplete,
}: {
  name: string;
  durationSec?: number;
  steps?: string[];
  disabled: boolean;
  onComplete: () => void;
}) {
  const [remaining, setRemaining] = useState(durationSec);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setRemaining(durationSec);
    setRunning(false);
  }, [name, durationSec]);

  useEffect(() => {
    if (!running || remaining <= 0) return;
    const t = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, remaining]);

  const pct = Math.round(((durationSec - remaining) / durationSec) * 100);

  return (
    <div className="w-full max-w-md mx-auto space-y-4 text-left">
      <div className="p-4 rounded-2xl bg-[#EBF3FC] border border-[#b8d3f0] space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-extrabold text-ink flex items-center gap-2">
            <Timer className="w-4 h-4 text-blue-caribe" aria-hidden="true" />
            {name}
          </span>
          <span className="text-xl font-extrabold text-blue-caribe tabular-nums">
            {remaining}s
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-white overflow-hidden">
          <div
            className="h-full bg-blue-caribe transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <ol className="pt-1 space-y-1.5 text-sm text-ink">
          {steps.map((s, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-bold text-blue-caribe tabular-nums">{i + 1}.</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {!running && remaining > 0 && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setRunning(true)}
            className="story-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-blue-caribe hover:bg-[#105388] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" aria-hidden="true" />
            <span>{remaining === durationSec ? 'Iniciar pausa activa' : 'Continuar'}</span>
          </button>
        )}
        <button
          type="button"
          disabled={disabled}
          onClick={onComplete}
          className="story-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-andes hover:bg-[#0a6347] cursor-pointer shadow-[0_3px_0_#074c37]"
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          <span>{remaining === 0 ? '¡Pausa completada!' : '¡Ya lo hice!'}</span>
        </button>
      </div>
    </div>
  );
}
