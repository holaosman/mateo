import type { DifficultyLevel, Exercise } from '../types';
import { makeId, makeUniqueTextOptions, seededShuffle, uniqueNumericOptions } from './genHelpers';

const COUNT_ITEMS = [
  { label: 'mangos', symbol: '🥭', color: '#D98A16' },
  { label: 'estrellas', symbol: '⭐', color: '#D98A16' },
  { label: 'hojas', symbol: '🌿', color: '#0E7C5A' },
  { label: 'flores', symbol: '🌸', color: '#BE3455' },
  { label: 'naranjas', symbol: '🍊', color: '#C84B31' },
  { label: 'manzanas', symbol: '🍎', color: '#C84B31' },
  { label: 'mariposas', symbol: '🦋', color: '#1466A6' },
  { label: 'lápices', symbol: '✏️', color: '#6E42A8' },
];

export function generateMatematicas(): Exercise[] {
  const list: Exercise[] = [];
  let idx = 1;
  const co = (g: number, desc: string) => `MEN DBA Mat ${g}° · ${desc}`;
  const mx = (desc: string) => `SEP Fase 3 · ${desc}`;

  // LEVEL 1: Conteo visual, sumas y restas hasta 12, figuras básicas (36)
  for (let i = 0; i < 12; i++) {
    const item = COUNT_ITEMS[i % COUNT_ITEMS.length];
    const count = 3 + (i % 9); // 3..11
    list.push({
      id: makeId('matematicas', 1, idx++),
      worldId: 'matematicas',
      difficulty: 1,
      type: 'visual_count',
      prompt: `Toca y cuenta: ¿cuántas ${item.label} ves en el grupo?`,
      options: uniqueNumericOptions(count, [-1, 1, 2, -2], idx * 13, 1),
      correctAnswer: String(count),
      hint: `Ve tocando cada imagen de izquierda a derecha mientras cuentas en voz alta.`,
      explanation: `Al contar una por una, encontramos exactamente ${count} ${item.label}.`,
      skillTag: 'conteo_visual',
      curriculumRef: { co: co(1, 'Conteo de colecciones'), mx: mx('Estudio de los números') },
      visualData: { kind: 'count_group', count, itemLabel: item.label, symbol: item.symbol, color: item.color },
      companion: 'mateo',
    });
  }
  for (let i = 0; i < 14; i++) {
    const a = 1 + (i % 6);
    const b = 1 + ((i * 2 + 1) % 6);
    const sum = a + b;
    const item = COUNT_ITEMS[(i + 2) % COUNT_ITEMS.length];
    list.push({
      id: makeId('matematicas', 1, idx++),
      worldId: 'matematicas',
      difficulty: 1,
      type: 'multiple_choice',
      prompt: `Si tienes ${a} ${item.label} y te regalan ${b} más, ¿cuántas tienes en total?`,
      options: uniqueNumericOptions(sum, [-1, 1, 2, -2], idx * 17, 1),
      correctAnswer: String(sum),
      hint: `Cuenta primero ${a} y sigue contando ${b} números más.`,
      explanation: `¡Muy bien! ${a} + ${b} = ${sum} ${item.label}.`,
      skillTag: 'suma_basica',
      curriculumRef: { co: co(1, 'Suma con objetos'), mx: mx('Construcción de la noción de suma') },
      visualData: { kind: 'addition_groups', countA: a, countB: b, symbol: item.symbol, itemLabel: item.label },
      companion: 'mateo',
    });
  }
  const shapesL1: { shape: 'triangulo' | 'cuadrado' | 'circulo' | 'rectangulo'; name: string; sides: string }[] = [
    { shape: 'triangulo', name: 'Triángulo', sides: '3 lados rectos' },
    { shape: 'cuadrado', name: 'Cuadrado', sides: '4 lados iguales' },
    { shape: 'circulo', name: 'Círculo', sides: '1 línea curva cerrada sin esquinas' },
    { shape: 'rectangulo', name: 'Rectángulo', sides: '4 lados (dos largos y dos cortos)' },
  ];
  for (let i = 0; i < 10; i++) {
    const s = shapesL1[i % shapesL1.length];
    const askSides = i >= 4;
    if (askSides) {
      const sideNum = s.shape === 'triangulo' ? 3 : s.shape === 'circulo' ? 0 : 4;
      list.push({
        id: makeId('matematicas', 1, idx++),
        worldId: 'matematicas',
        difficulty: 1,
        type: 'multiple_choice',
        prompt: `¿Cuántos lados rectos tiene un ${s.name.toLowerCase()}?`,
        options: uniqueNumericOptions(sideNum, [1, 2, 3, -1], idx * 19, 0),
        correctAnswer: String(sideNum),
        hint: `Recorre con tu mirada los bordes rectos de la figura.`,
        explanation: `Un ${s.name.toLowerCase()} tiene ${sideNum} lados rectos (${s.sides}).`,
        skillTag: 'figuras_geometricas',
        curriculumRef: { co: co(1, 'Figuras planas'), mx: mx('Figuras geométricas y sus características') },
        visualData: { kind: 'shapes', shape: s.shape, color: '#0E7C5A' },
        companion: 'mateo',
      });
    } else {
      list.push({
        id: makeId('matematicas', 1, idx++),
        worldId: 'matematicas',
        difficulty: 1,
        type: 'multiple_choice',
        prompt: `Observa la figura verde: ¿cómo se llama?`,
        options: makeUniqueTextOptions(s.name, shapesL1.map((x) => x.name), idx * 23),
        correctAnswer: s.name,
        hint: `Esta figura se caracteriza por tener ${s.sides}.`,
        explanation: `¡Correcto! Es un ${s.name.toLowerCase()}, porque tiene ${s.sides}.`,
        skillTag: 'figuras_geometricas',
        curriculumRef: { co: co(1, 'Reconocimiento geométrico'), mx: mx('Figuras geométricas') },
        visualData: { kind: 'shapes', shape: s.shape, color: '#0E7C5A' },
        companion: 'mateo',
      });
    }
  }

  // LEVEL 2: Restas, sumas hasta 25, decenas y unidades (36)
  for (let i = 0; i < 12; i++) {
    const total = 8 + (i % 10);
    const rem = 2 + ((i * 3) % (total - 3));
    const ans = total - rem;
    const item = COUNT_ITEMS[i % COUNT_ITEMS.length];
    list.push({
      id: makeId('matematicas', 2, idx++),
      worldId: 'matematicas',
      difficulty: 2,
      type: 'multiple_choice',
      prompt: `Había ${total} ${item.label} y Mateo compartió ${rem}. ¿Cuántas quedaron?`,
      options: uniqueNumericOptions(ans, [-1, 1, 2, -2], idx * 29, 0),
      correctAnswer: String(ans),
      hint: `A ${total} quítale ${rem} contando hacia atrás.`,
      explanation: `Al restar ${rem} de ${total}, quedan ${ans} ${item.label} (${total} − ${rem} = ${ans}).`,
      skillTag: 'resta_basica',
      curriculumRef: { co: co(1, 'Sustracción'), mx: mx('Construcción de la noción de resta') },
      visualData: { kind: 'subtraction_group', countA: total, removed: rem, symbol: item.symbol, itemLabel: item.label },
      companion: 'mateo',
    });
  }
  for (let i = 0; i < 12; i++) {
    const a = 7 + i;
    const b = 4 + (i % 8);
    const sum = a + b;
    list.push({
      id: makeId('matematicas', 2, idx++),
      worldId: 'matematicas',
      difficulty: 2,
      type: 'multiple_choice',
      prompt: `Resuelve la suma: ${a} + ${b} = ?`,
      options: uniqueNumericOptions(sum, [-1, 1, 2, 10], idx * 31, 1),
      correctAnswer: String(sum),
      hint: `Completa primero una decena o suma desde ${a} avanzando ${b} pasos.`,
      explanation: `¡Genial! ${a} + ${b} = ${sum}.`,
      skillTag: 'suma_hasta_30',
      curriculumRef: { co: co(1, 'Adición hasta 30'), mx: mx('Suma y resta hasta 100') },
      companion: 'mateo',
    });
  }
  for (let i = 0; i < 12; i++) {
    const tens = 1 + (i % 6);
    const units = (i * 3 + 2) % 10;
    const value = tens * 10 + units;
    const askTens = i % 2 === 0;
    list.push({
      id: makeId('matematicas', 2, idx++),
      worldId: 'matematicas',
      difficulty: 2,
      type: 'multiple_choice',
      prompt: askTens
        ? `¿Cuántas decenas y unidades forman el número ${value}?`
        : `¿Qué número se forma con ${tens} ${tens === 1 ? 'decena' : 'decenas'} y ${units} ${units === 1 ? 'unidad' : 'unidades'}?`,
      options: askTens
        ? makeUniqueTextOptions(
            `${tens} D y ${units} U`,
            [`${units} D y ${tens} U`, `${tens + 1} D y ${units} U`, `${tens} D y ${(units + 2) % 10} U`],
            idx * 37
          )
        : uniqueNumericOptions(value, [10, -10, 1, units === tens ? 2 : tens * 10 + units - value], idx * 37, 10),
      correctAnswer: askTens ? `${tens} D y ${units} U` : String(value),
      hint: `El dígito de la izquierda vale grupos de 10 (decenas) y el de la derecha son unidades sueltas.`,
      explanation: `El número ${value} está formado por ${tens} decena(s) (${tens * 10}) + ${units} unidad(es).`,
      skillTag: 'valor_posicional',
      curriculumRef: { co: co(1, 'Decenas y unidades'), mx: mx('Agrupamientos de 10 en 10') },
      companion: 'mateo',
    });
  }

  // LEVEL 3: Reloj en punto y media, monedas COP, series de 2 en 2 / 5 en 5, orden (36)
  for (let i = 0; i < 12; i++) {
    const hour = 1 + i; // 1..12
    const isHalf = i % 2 === 1;
    const minute = isHalf ? 30 : 0;
    const correct = `${hour}:${minute === 0 ? '00' : '30'}`;
    const otherHour = (hour % 12) + 1;
    const prevHour = hour === 1 ? 12 : hour - 1;
    list.push({
      id: makeId('matematicas', 3, idx++),
      worldId: 'matematicas',
      difficulty: 3,
      type: 'multiple_choice',
      prompt: `¿Qué hora marca el reloj del pueblo?`,
      options: makeUniqueTextOptions(
        correct,
        [
          `${hour}:${isHalf ? '00' : '30'}`,
          `${otherHour}:${minute === 0 ? '00' : '30'}`,
          `${prevHour}:${isHalf ? '15' : '30'}`,
        ],
        idx * 41
      ),
      correctAnswer: correct,
      hint: `La manecilla corta señala la hora y la larga señala los minutos (12 = :00, 6 = :30).`,
      explanation: `La manecilla corta está en el ${hour} y la larga en el ${isHalf ? '6 (media hora)' : '12 (en punto)'}: son las ${correct}.`,
      skillTag: 'lectura_reloj',
      curriculumRef: { co: co(2, 'Medición del tiempo'), mx: mx('Medición del tiempo') },
      visualData: { kind: 'clock', hour, minute },
      companion: 'mateo',
    });
  }
  const coinSets: { coins: number[]; note: string }[] = [
    { coins: [100, 100, 50], note: 'dos monedas de $100 y una de $50' },
    { coins: [200, 100, 100], note: 'una moneda de $200 y dos de $100' },
    { coins: [500, 200], note: 'una moneda de $500 y una de $200' },
    { coins: [500, 100, 100, 50], note: 'una de $500, dos de $100 y una de $50' },
    { coins: [200, 200, 200], note: 'tres monedas de $200' },
    { coins: [1000, 200], note: 'una de $1.000 y una de $200' },
    { coins: [500, 500], note: 'dos monedas de $500' },
    { coins: [200, 200, 100, 50], note: 'dos de $200, una de $100 y una de $50' },
    { coins: [1000, 500], note: 'una de $1.000 y una de $500' },
    { coins: [100, 200, 500], note: 'una de $100, una de $200 y una de $500' },
    { coins: [200, 50, 50], note: 'una de $200 y dos de $50' },
    { coins: [500, 200, 200], note: 'una de $500 y dos de $200' },
  ];
  for (let i = 0; i < coinSets.length; i++) {
    const cs = coinSets[i];
    const sum = cs.coins.reduce((a, b) => a + b, 0);
    list.push({
      id: makeId('matematicas', 3, idx++),
      worldId: 'matematicas',
      difficulty: 3,
      type: 'multiple_choice',
      prompt: `Mateo ahorró estas monedas colombianas. ¿Cuánto dinero tiene en total?`,
      options: uniqueNumericOptions(sum, [50, -50, 100, -100, 200], idx * 43, 50).map((n) => `$${n}`),
      correctAnswer: `$${sum}`,
      hint: `Suma primero las monedas de mayor valor y luego las más pequeñas.`,
      explanation: `Al sumar ${cs.note}, Mateo tiene $${sum} pesos colombianos.`,
      skillTag: 'monedas_cop',
      curriculumRef: { co: co(2, 'Uso del dinero en contexto'), mx: mx('Problemas aditivos con dinero') },
      visualData: { kind: 'coins', coins: cs.coins },
      companion: 'mateo',
    });
  }
  for (let i = 0; i < 12; i++) {
    const step = i % 3 === 0 ? 2 : i % 3 === 1 ? 5 : 10;
    const start = (i + 1) * step;
    const nums = [start, start + step, start + step * 2, start + step * 3];
    const shuffled = seededShuffle(nums.map(String), idx * 47);
    list.push({
      id: makeId('matematicas', 3, idx++),
      worldId: 'matematicas',
      difficulty: 3,
      type: 'ordering',
      prompt: `Ordena estos números de menor a mayor (del más pequeño al más grande):`,
      options: shuffled,
      orderedAnswer: nums.map(String),
      correctAnswer: nums.join(' → '),
      hint: `Busca primero el número más pequeño y súmale ${step} cada vez.`,
      explanation: `¡Excelente! De menor a mayor el orden correcto es ${nums.join(', ')}.`,
      skillTag: 'orden_numerico',
      curriculumRef: { co: co(2, 'Comparación y orden'), mx: mx('Sucesión numérica') },
      companion: 'mateo',
    });
  }

  // LEVEL 4: Sumas/restas de 2 dígitos, dobles/mitades, polígonos, multiplicación inicial (36)
  for (let i = 0; i < 12; i++) {
    const a = 24 + i * 3;
    const b = 15 + (i % 7) * 4;
    const ans = a + b;
    list.push({
      id: makeId('matematicas', 4, idx++),
      worldId: 'matematicas',
      difficulty: 4,
      type: 'multiple_choice',
      prompt: `En el valle hay ${a} palmas grandes y ${b} palmas jóvenes. ¿Cuántas palmas hay en total?`,
      options: uniqueNumericOptions(ans, [1, -1, 10, -10], idx * 53, 10),
      correctAnswer: String(ans),
      hint: `Suma primero las decenas (${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}) y luego las unidades.`,
      explanation: `${a} + ${b} = ${ans} palmas de cera en total.`,
      skillTag: 'suma_dos_digitos',
      curriculumRef: { co: co(2, 'Problemas aditivos'), mx: mx('Suma con números de dos cifras') },
      companion: 'mateo',
    });
  }
  for (let i = 0; i < 12; i++) {
    const groups = 2 + (i % 4); // 2..5
    const each = 2 + ((i * 2) % 5); // 2..6
    const prod = groups * each;
    list.push({
      id: makeId('matematicas', 4, idx++),
      worldId: 'matematicas',
      difficulty: 4,
      type: 'multiple_choice',
      prompt: `Hay ${groups} canastas y cada canasta tiene ${each} mangos. ¿Cuántos mangos hay en total? (${groups} × ${each})`,
      options: uniqueNumericOptions(prod, [each, -each, 2, -2, 1], idx * 59, 2),
      correctAnswer: String(prod),
      hint: `Puedes sumar ${each} un total de ${groups} veces.`,
      explanation: `${groups} grupos de ${each} son ${prod} mangos (${groups} × ${each} = ${prod}).`,
      skillTag: 'multiplicacion_inicial',
      curriculumRef: { co: co(2, 'Sumas repetidas / multiplicación'), mx: mx('Construcción de la multiplicación') },
      companion: 'mateo',
    });
  }
  for (let i = 0; i < 12; i++) {
    const isHalf = i % 2 === 0;
    const base = 4 + i;
    const num = isHalf ? base * 2 : base;
    const ans = isHalf ? base : base * 2;
    list.push({
      id: makeId('matematicas', 4, idx++),
      worldId: 'matematicas',
      difficulty: 4,
      type: 'multiple_choice',
      prompt: isHalf
        ? `¿Cuál es la mitad exacta de ${num}?`
        : `¿Cuál es el doble exacto de ${num}?`,
      options: uniqueNumericOptions(ans, [1, -1, 2, -2, 4], idx * 61, 1),
      correctAnswer: String(ans),
      hint: isHalf
        ? `Reparte ${num} en dos grupos iguales.`
        : `Suma ${num} + ${num}.`,
      explanation: isHalf
        ? `La mitad de ${num} es ${ans}, porque ${ans} + ${ans} = ${num}.`
        : `El doble de ${num} es ${ans}, porque ${num} + ${num} = ${ans}.`,
      skillTag: 'dobles_mitades',
      curriculumRef: { co: co(2, 'Cálculo mental'), mx: mx('Estrategias de cálculo mental') },
      companion: 'mateo',
    });
  }

  // LEVEL 5: Retos de 2 pasos, centenas, tablas, reparto equitativo (36)
  for (let i = 0; i < 12; i++) {
    const start = 15 + i * 4;
    const gain = 8 + (i % 5) * 2;
    const spend = 5 + (i % 6);
    const ans = start + gain - spend;
    list.push({
      id: makeId('matematicas', 5, idx++),
      worldId: 'matematicas',
      difficulty: 5,
      type: 'multiple_choice',
      prompt: `Mateo tenía ${start} canicas, ganó ${gain} en el parque y regaló ${spend} a su amiga. ¿Cuántas le quedaron?`,
      options: uniqueNumericOptions(ans, [spend, -spend, 2, -2, 10], idx * 67, 1),
      correctAnswer: String(ans),
      hint: `Paso 1: suma ${start} + ${gain}. Paso 2: al resultado réstale ${spend}.`,
      explanation: `Primero ${start} + ${gain} = ${start + gain}. Luego ${start + gain} − ${spend} = ${ans} canicas.`,
      skillTag: 'problemas_dos_pasos',
      curriculumRef: { co: co(2, 'Problemas de dos pasos'), mx: mx('Resolución de problemas aditivos') },
      companion: 'mateo',
    });
  }
  for (let i = 0; i < 12; i++) {
    const c = 1 + (i % 4);
    const d = (i * 2 + 1) % 9;
    const u = (i * 3 + 2) % 10;
    const total = c * 100 + d * 10 + u;
    list.push({
      id: makeId('matematicas', 5, idx++),
      worldId: 'matematicas',
      difficulty: 5,
      type: 'multiple_choice',
      prompt: `¿Qué número representa ${c} centena(s), ${d} decena(s) y ${u} unidad(es)?`,
      options: uniqueNumericOptions(total, [10, -10, 100, 1, -1], idx * 71, 100),
      correctAnswer: String(total),
      hint: `Cada centena vale 100, cada decena vale 10 y cada unidad vale 1.`,
      explanation: `${c * 100} + ${d * 10} + ${u} = ${total}.`,
      skillTag: 'centenas',
      curriculumRef: { co: co(2, 'Números hasta 999'), mx: mx('Valor posicional hasta 1000') },
      companion: 'mateo',
    });
  }
  for (let i = 0; i < 12; i++) {
    const kids = 2 + (i % 4);
    const each = 3 + (i % 6);
    const total = kids * each;
    list.push({
      id: makeId('matematicas', 5, idx++),
      worldId: 'matematicas',
      difficulty: 5,
      type: 'multiple_choice',
      prompt: `Queremos repartir ${total} stickers en partes iguales entre ${kids} amigos. ¿Cuántos recibe cada amigo?`,
      options: uniqueNumericOptions(each, [1, -1, 2, kids], idx * 73, 1),
      correctAnswer: String(each),
      hint: `Piensa qué número multiplicado por ${kids} te da ${total}.`,
      explanation: `Al repartir ${total} entre ${kids} amigos, cada uno recibe ${each} stickers (${kids} × ${each} = ${total}).`,
      skillTag: 'reparto_equitativo',
      curriculumRef: { co: co(2, 'Reparto equitativo'), mx: mx('Introducción al reparto y división') },
      companion: 'mateo',
    });
  }

  return list;
}

export function generateLenguaje(): Exercise[] {
  const list: Exercise[] = [];
  let idx = 1;
  const co = (g: number, desc: string) => `MEN DBA Len ${g}° · ${desc}`;
  const mx = (desc: string) => `SEP Fase 3 · Lenguajes (${desc})`;

  // Vocales y sílabas (L1 & L2)
  const palabrasSilabas: [string, number, string][] = [
    ['sol', 1, 'sol'], ['pan', 1, 'pan'], ['flor', 1, 'flor'], ['mar', 1, 'mar'], ['luz', 1, 'luz'], ['tren', 1, 'tren'],
    ['casa', 2, 'ca-sa'], ['luna', 2, 'lu-na'], ['mesa', 2, 'me-sa'], ['pato', 2, 'pa-to'], ['agua', 2, 'a-gua'], ['río', 2, 'rí-o'],
    ['gato', 2, 'ga-to'], ['mano', 2, 'ma-no'], ['nube', 2, 'nu-be'], ['vela', 2, 've-la'],
    ['paloma', 3, 'pa-lo-ma'], ['camino', 3, 'ca-mi-no'], ['montaña', 3, 'mon-ta-ña'], ['conejo', 3, 'co-ne-jo'],
    ['ventana', 3, 'ven-ta-na'], ['arepa', 3, 'a-re-pa'], ['mango', 2, 'man-go'], ['sombrero', 3, 'som-bre-ro'],
    ['mariposa', 4, 'ma-ri-po-sa'], ['bicicleta', 4, 'bi-ci-cle-ta'], ['aventura', 4, 'a-ven-tu-ra'],
    ['elefante', 4, 'e-le-fan-te'], ['chocolatina', 5, 'cho-co-la-ti-na'], ['computador', 4, 'com-pu-ta-dor'],
  ];
  for (let i = 0; i < palabrasSilabas.length; i++) {
    const [word, count, split] = palabrasSilabas[i];
    const diff: DifficultyLevel = count <= 2 ? 1 : count === 3 ? 2 : 3;
    list.push({
      id: makeId('lenguaje', diff, idx++),
      worldId: 'lenguaje',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿Cuántas sílabas tiene la palabra "${word}"?`,
      options: uniqueNumericOptions(count, [-1, 1, 2, 3], idx * 13, 1),
      correctAnswer: String(count),
      hint: `Da una palmada por cada golpe de voz al decir "${word}" despacio.`,
      explanation: `¡Muy bien! "${word}" se divide en ${split} (${count} ${count === 1 ? 'sílaba' : 'sílabas'}).`,
      skillTag: 'silabas',
      curriculumRef: { co: co(1, 'Conciencia silábica'), mx: mx('Segmentación de palabras') },
      companion: 'tuca',
    });
  }

  // Rimas (L1-L2)
  const rimas: [string, string, string[]][] = [
    ['gato', 'pato', ['sol', 'mesa', 'nube']],
    ['luna', 'cuna', ['casa', 'flor', 'perro']],
    ['sol', 'caracol', ['tren', 'árbol', 'hoja']],
    ['mesa', 'fresa', ['libro', 'sapo', 'mar']],
    ['ratón', 'botón', ['agua', 'pelo', 'cielo']],
    ['flor', 'color', ['gato', 'mano', 'vela']],
    ['nube', 'sube', ['pato', 'río', 'pan']],
    ['camino', 'vecino', ['silla', 'pera', 'luz']],
    ['rana', 'ventana', ['perro', 'lápiz', 'oso']],
    ['avión', 'corazón', ['pluma', 'taza', 'hoja']],
    ['estrella', 'botella', ['árbol', 'dedo', 'pan']],
    ['oso', 'hermoso', ['mesa', 'paz', 'pez']],
    ['paloma', 'aroma', ['tigre', 'nido', 'sal']],
    ['cielo', 'vuelo', ['casa', 'flor', 'pie']],
    ['niño', 'cariño', ['plato', 'tren', 'río']],
    ['escuela', 'abuela', ['perro', 'sol', 'uva']],
    ['mariposa', 'rosa', ['lápiz', 'nube', 'tren']],
    ['canción', 'balón', ['mesa', 'hoja', 'luz']],
  ];
  for (let i = 0; i < rimas.length; i++) {
    const [word, answer, dists] = rimas[i];
    const diff: DifficultyLevel = i < 9 ? 1 : 2;
    list.push({
      id: makeId('lenguaje', diff, idx++),
      worldId: 'lenguaje',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿Qué palabra rima con "${word}"?`,
      options: makeUniqueTextOptions(answer, dists, idx * 17),
      correctAnswer: answer,
      hint: `Escucha cómo termina el sonido final de "${word}".`,
      explanation: `"${word}" y "${answer}" riman porque comparten el mismo sonido al final.`,
      skillTag: 'rimas',
      curriculumRef: { co: co(1, 'Juegos sonoros y rimas'), mx: mx('Lectura de rimas y poemas') },
      companion: 'tuca',
    });
  }

  // Sinónimos (L3)
  const sinonimos: [string, string, string[]][] = [
    ['feliz', 'alegre', ['triste', 'lento', 'oscuro']],
    ['grande', 'enorme', ['pequeño', 'corto', 'bajo']],
    ['rápido', 'veloz', ['quieto', 'largo', 'frío']],
    ['bonito', 'hermoso', ['feo', 'viejo', 'sucio']],
    ['hablar', 'conversar', ['dormir', 'correr', 'saltar']],
    ['brincar', 'saltar', ['sentarse', 'leer', 'mirar']],
    ['chiquito', 'pequeño', ['gigante', 'alto', 'duro']],
    ['valiente', 'atrevido', ['asustado', 'cansado', 'suave']],
    ['empezar', 'comenzar', ['terminar', 'cerrar', 'guardar']],
    ['ayudar', 'colaborar', ['romper', 'olvidar', 'esconder']],
    ['casa', 'hogar', ['barco', 'nube', 'río']],
    ['camino', 'sendero', ['plato', 'techo', 'mesa']],
    ['observar', 'mirar', ['gritar', 'comer', 'nadar']],
    ['tranquilo', 'calmo', ['ruidoso', 'enojado', 'rápido']],
    ['regalo', 'obsequio', ['castigo', 'piedra', 'hoja']],
    ['brillante', 'luminoso', ['apagado', 'oscuro', 'seco']],
    ['inteligente', 'listo', ['dormido', 'lento', 'rojo']],
    ['amistad', 'compañerismo', ['pelea', 'tristeza', 'sueño']],
  ];
  for (let i = 0; i < sinonimos.length; i++) {
    const [word, ans, dists] = sinonimos[i];
    list.push({
      id: makeId('lenguaje', 3, idx++),
      worldId: 'lenguaje',
      difficulty: 3,
      type: 'multiple_choice',
      prompt: `Elige el sinónimo (palabra con significado parecido) de "${word}":`,
      options: makeUniqueTextOptions(ans, dists, idx * 23),
      correctAnswer: ans,
      hint: `¿Cuál palabra podrías usar en lugar de "${word}" sin cambiar la idea?`,
      explanation: `"${word}" y "${ans}" son sinónimos porque significan casi lo mismo.`,
      skillTag: 'sinonimos',
      curriculumRef: { co: co(2, 'Ampliación de vocabulario'), mx: mx('Vocabulario y significados') },
      companion: 'tuca',
    });
  }

  // Antónimos (L2-L3)
  const antonimos: [string, string, string[]][] = [
    ['día', 'noche', ['sol', 'tarde', 'cielo']],
    ['frío', 'caliente', ['helado', 'suave', 'azul']],
    ['alto', 'bajo', ['grande', 'largo', 'fuerte']],
    ['lleno', 'vacío', ['cerrado', 'pesado', 'claro']],
    ['subir', 'bajar', ['correr', 'cantar', 'entrar']],
    ['abierto', 'cerrado', ['nuevo', 'limpio', 'verde']],
    ['rápido', 'lento', ['veloz', 'ancho', 'dulce']],
    ['dulce', 'salado', ['rico', 'rojo', 'suave']],
    ['claro', 'oscuro', ['blanco', 'limpio', 'alto']],
    ['primero', 'último', ['segundo', 'pronto', 'lejos']],
    ['cerca', 'lejos', ['arriba', 'junto', 'dentro']],
    ['encima', 'debajo', ['al lado', 'delante', 'fuera']],
    ['reír', 'llorar', ['hablar', 'jugar', 'saltar']],
    ['nuevo', 'viejo', ['grande', 'limpio', 'fácil']],
    ['fácil', 'difícil', ['rápido', 'claro', 'pequeño']],
    ['suave', 'áspero', ['blando', 'rico', 'fresco']],
  ];
  for (let i = 0; i < antonimos.length; i++) {
    const [word, ans, dists] = antonimos[i];
    const diff: DifficultyLevel = i < 8 ? 2 : 3;
    list.push({
      id: makeId('lenguaje', diff, idx++),
      worldId: 'lenguaje',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿Cuál es el antónimo (lo contrario) de "${word}"?`,
      options: makeUniqueTextOptions(ans, dists, idx * 29),
      correctAnswer: ans,
      hint: `Piensa en el opuesto exacto de "${word}".`,
      explanation: `Lo contrario de "${word}" es "${ans}".`,
      skillTag: 'antonimos',
      curriculumRef: { co: co(2, 'Relaciones semánticas'), mx: mx('Reconocimiento de opuestos') },
      companion: 'tuca',
    });
  }

  // Comprensión de microcuentos (L3, L4, L5)
  const stories: { title: string; text: string; questions: { q: string; a: string; d: string[] }[]; diff: DifficultyLevel }[] = [
    {
      title: 'La cometa de Valentina',
      text: 'El domingo, Valentina fue al parque con su papá. Llevaba una cometa amarilla con cola azul. Cuando sopló el viento suave, la cometa voló muy alto cerca de los árboles.',
      diff: 3,
      questions: [
        { q: '¿De qué color era la cola de la cometa?', a: 'Azul', d: ['Roja', 'Verde', 'Blanca'] },
        { q: '¿Con quién fue Valentina al parque?', a: 'Con su papá', d: ['Con su tía', 'Con su gato', 'Sola'] },
        { q: '¿Qué ayudó a que la cometa volara alto?', a: 'El viento suave', d: ['La lluvia', 'Una escalera', 'La noche'] },
      ],
    },
    {
      title: 'El viaje de las hormigas',
      text: 'En el patio de la escuela, una fila de hormigas cargaba migas de arepa hacia su hormiguero. Aunque eran pequeñas, trabajaban en equipo para llevar la comida antes de que empezara a llover.',
      diff: 4,
      questions: [
        { q: '¿Qué comida cargaban las hormigas?', a: 'Migas de arepa', d: ['Semillas de girasol', 'Pedazos de manzana', 'Hojas secas'] },
        { q: '¿Por qué trabajaban tan rápido?', a: 'Antes de que empezara a llover', d: ['Porque era de noche', 'Porque buscaban agua', 'Para jugar carreras'] },
        { q: '¿Qué enseñanza deja la historia?', a: 'Trabajar en equipo nos ayuda a lograr más', d: ['Solo los grandes pueden trabajar', 'Es mejor caminar solo', 'Las hormigas no comen'] },
      ],
    },
    {
      title: 'El faro del puerto',
      text: 'Cada atardecer, don Rafael enciende el faro blanco junto al mar Caribe. Su luz gira lentamente para mostrarles a los pescadores dónde está la orilla segura cuando llegan en sus lanchas.',
      diff: 4,
      questions: [
        { q: '¿Para qué sirve la luz del faro?', a: 'Para guiar a los pescadores a la orilla', d: ['Para secar la ropa', 'Para asustar a los peces', 'Para iluminar el parque'] },
        { q: '¿Cuándo enciende don Rafael el faro?', a: 'Cada atardecer', d: ['Al mediodía', 'Solo los lunes', 'En la mañana'] },
        { q: '¿Dónde queda el faro?', a: 'Junto al mar Caribe', d: ['En una montaña nevada', 'En un desierto', 'En un sótano'] },
      ],
    },
    {
      title: 'La biblioteca rodante',
      text: 'Una vez al mes, una carreta llena de cuentos llega a la vereda de San José. Los niños prestan libros de animales, estrellas y poemas, y los cuidan para que otros compañeros también puedan leerlos.',
      diff: 5,
      questions: [
        { q: '¿Por qué cuidan tanto los niños los libros prestados?', a: 'Para que otros compañeros también los lean', d: ['Porque son de vidrio', 'Para venderlos', 'Porque no les gustan'] },
        { q: '¿Cada cuánto llega la biblioteca a la vereda?', a: 'Una vez al mes', d: ['Todos los días', 'Una vez al año', 'Cada hora'] },
        { q: '¿Qué significa la expresión "biblioteca rodante"?', a: 'Una biblioteca que se mueve para llevar libros', d: ['Un libro muy redondo', 'Un colegio sin ventanas', 'Un juego de pelota'] },
      ],
    },
    {
      title: 'El nido del colibrí',
      text: 'Entre las ramas del jardín, un colibrí verde construyó un nido pequeño con musgo y telas suaves. Cada mañana bebe néctar de las flores rojas y bate sus alas tan rápido que parece flotar en el aire.',
      diff: 5,
      questions: [
        { q: '¿De qué se alimenta el colibrí del cuento?', a: 'Del néctar de las flores rojas', d: ['De piedritas del río', 'De semillas de café', 'De pan duro'] },
        { q: '¿Por qué parece que el colibrí flota en el aire?', a: 'Porque bate sus alas muy rápido', d: ['Porque no tiene alas', 'Porque usa un globo', 'Porque duerme volando'] },
        { q: '¿Qué materiales usó para su nido?', a: 'Musgo y telas suaves', d: ['Ladrillos y arena', 'Plástico y papel', 'Vidrio y madera'] },
      ],
    },
  ];
  for (const st of stories) {
    for (const qu of st.questions) {
      list.push({
        id: makeId('lenguaje', st.diff, idx++),
        worldId: 'lenguaje',
        difficulty: st.diff,
        type: 'multiple_choice',
        prompt: qu.q,
        options: makeUniqueTextOptions(qu.a, qu.d, idx * 31),
        correctAnswer: qu.a,
        hint: `Vuelve a leer con calma el cuento "${st.title}".`,
        explanation: `En el cuento encontramos la respuesta: ${qu.a}.`,
        skillTag: 'comprension_lectora',
        curriculumRef: { co: co(st.diff >= 4 ? 2 : 1, 'Comprensión literal e inferencial'), mx: mx('Comprensión de textos breves') },
        visualData: { kind: 'story_card', storyTitle: st.title, storyText: st.text },
        companion: 'tuca',
      });
    }
  }

  // Gramática y ortografía: mayúsculas, sustantivos, verbos, orden alfabético (L4-L5)
  const ortografia: { q: string; a: string; d: string[]; exp: string; diff: DifficultyLevel; tag: string }[] = [
    { q: '¿Cuál oración usa correctamente la mayúscula inicial y el punto final?', a: 'Mateo lee un libro en casa.', d: ['mateo lee un libro en casa', 'Mateo lee un libro en casa', 'mateo lee un Libro en casa.'], exp: 'Toda oración inicia con letra mayúscula y termina con punto.', diff: 3, tag: 'ortografia' },
    { q: '¿Cuál nombre propio debe escribirse con mayúscula inicial?', a: 'Bogotá', d: ['silla', 'perro', 'mesa'], exp: 'Los nombres propios de ciudades como Bogotá siempre comienzan con mayúscula.', diff: 3, tag: 'ortografia' },
    { q: '¿Cuál de estas palabras es un verbo (indica una acción)?', a: 'correr', d: ['ventana', 'verde', 'árbol'], exp: '"Correr" indica una acción que podemos hacer, por eso es un verbo.', diff: 4, tag: 'clases_palabras' },
    { q: '¿Cuál de estas palabras es un adjetivo (describe cómo es algo)?', a: 'alegre', d: ['caminar', 'escuela', 'lápiz'], exp: '"Alegre" describe una cualidad o estado, por eso es un adjetivo.', diff: 4, tag: 'clases_palabras' },
    { q: '¿Cuál de estas palabras es un sustantivo (nombra un objeto)?', a: 'mochila', d: ['saltar', 'rápido', 'dormir'], exp: '"Mochila" nombra un objeto, así que es un sustantivo.', diff: 4, tag: 'clases_palabras' },
    { q: '¿En qué palabra se usa correctamente "mp"?', a: 'campo', d: ['canpo', 'cambo', 'kanpo'], exp: 'Antes de "p" y "b" siempre se escribe "m", nunca "n": campo.', diff: 5, tag: 'ortografia' },
    { q: '¿En qué palabra se usa correctamente "mb"?', a: 'tambor', d: ['tanbor', 'tampor', 'tanpor'], exp: 'Antes de "b" siempre se escribe "m": tambor.', diff: 5, tag: 'ortografia' },
    { q: '¿Cuál es el plural correcto de "lápiz"?', a: 'lápices', d: ['lápizes', 'lápizs', 'lápic'], exp: 'Las palabras que terminan en "z" forman su plural cambiando la "z" por "ces": lápices.', diff: 5, tag: 'ortografia' },
    { q: '¿Cuál es el plural correcto de "flor"?', a: 'flores', d: ['flors', 'florez', 'floras'], exp: 'Cuando una palabra termina en consonante, agregamos "-es": flores.', diff: 4, tag: 'ortografia' },
    { q: '¿Qué signo se usa al hacer una pregunta?', a: '¿ ?', d: ['¡ !', '. .', ', ,'], exp: 'En español abrimos con "¿" y cerramos con "?" para hacer preguntas.', diff: 4, tag: 'puntuacion' },
    { q: '¿Qué signo expresa emoción o sorpresa?', a: '¡ !', d: ['¿ ?', '; ;', ': :'], exp: 'Los signos de admiración "¡ !" muestran alegría, sorpresa o emoción.', diff: 4, tag: 'puntuacion' },
    { q: '¿Cuál es un ejemplo de sustantivo propio?', a: 'Colombia', d: ['país', 'río', 'ciudad'], exp: '"Colombia" es el nombre específico de un país, por eso es propio y va con mayúscula.', diff: 4, tag: 'clases_palabras' },
    { q: '¿Qué palabra pertenece a la familia de "pan"?', a: 'panadería', d: ['zapato', 'ventana', 'nube'], exp: '"Panadería" comparte la raíz "pan" y se relaciona con su significado.', diff: 5, tag: 'familia_palabras' },
    { q: '¿Qué palabra pertenece a la familia de "flor"?', a: 'floristería', d: ['pelota', 'cuaderno', 'lámpara'], exp: '"Floristería" pertenece a la familia de palabras de "flor".', diff: 5, tag: 'familia_palabras' },
    { q: '¿Qué palabra pertenece a la familia de "mar"?', a: 'marinero', d: ['montaña', 'camisa', 'sopa'], exp: '"Marinero" viene de "mar" porque trabaja navegando en el mar.', diff: 5, tag: 'familia_palabras' },
  ];
  for (const o of ortografia) {
    list.push({
      id: makeId('lenguaje', o.diff, idx++),
      worldId: 'lenguaje',
      difficulty: o.diff,
      type: 'multiple_choice',
      prompt: o.q,
      options: makeUniqueTextOptions(o.a, o.d, idx * 37),
      correctAnswer: o.a,
      hint: `Lee cada opción en voz alta y recuerda la regla.`,
      explanation: o.exp,
      skillTag: o.tag,
      curriculumRef: { co: co(2, 'Gramática y ortografía'), mx: mx('Convenciones de la escritura') },
      companion: 'tuca',
    });
  }

  // Orden alfabético (L4 & L5)
  const alphaSets: [string[], DifficultyLevel][] = [
    [['abeja', 'burro', 'casa', 'dado'], 3],
    [['agua', 'barco', 'cielo', 'flor'], 3],
    [['árbol', 'gato', 'luna', 'sol'], 4],
    [['elefante', 'iguana', 'mono', 'oso'], 4],
    [['mango', 'naranja', 'pera', 'uva'], 4],
    [['cama', 'casa', 'coco', 'cuna'], 5],
    [['palma', 'pato', 'perro', 'puma'], 5],
    [['lago', 'león', 'libro', 'luna'], 5],
  ];
  for (const [words, diff] of alphaSets) {
    list.push({
      id: makeId('lenguaje', diff, idx++),
      worldId: 'lenguaje',
      difficulty: diff,
      type: 'ordering',
      prompt: `Ordena estas palabras en orden alfabético (según el abecedario):`,
      options: seededShuffle(words, idx * 41),
      orderedAnswer: words,
      correctAnswer: words.join(' → '),
      hint: `Fíjate primero en la letra inicial (y si empatan, en la segunda letra).`,
      explanation: `¡Muy bien! El orden alfabético correcto es: ${words.join(', ')}.`,
      skillTag: 'orden_alfabetico',
      curriculumRef: { co: co(2, 'Orden alfabético'), mx: mx('Uso del abecedario') },
      companion: 'tuca',
    });
  }

  // Add extra contextual vocabulary items so Lenguaje has 130+ total
  const articulos: [string, string, string[]][] = [
    ['sol', 'el', ['la', 'las', 'unos']],
    ['luna', 'la', ['el', 'los', 'un']],
    ['estrellas', 'las', ['los', 'la', 'el']],
    ['árboles', 'los', ['las', 'el', 'una']],
    ['cometa', 'la', ['el', 'los', 'unos']],
    ['río', 'el', ['la', 'las', 'unas']],
    ['flores', 'las', ['los', 'el', 'un']],
    ['pájaros', 'los', ['las', 'la', 'una']],
    ['montaña', 'la', ['el', 'los', 'unos']],
    ['mariposa', 'la', ['el', 'los', 'un']],
    ['libro', 'el', ['la', 'las', 'unas']],
    ['palmas', 'las', ['los', 'el', 'un']],
    ['niño', 'el', ['la', 'las', 'unas']],
    ['escuela', 'la', ['el', 'los', 'un']],
    ['cuadernos', 'los', ['las', 'el', 'la']],
    ['frutas', 'las', ['los', 'el', 'un']],
    ['mango', 'el', ['la', 'las', 'unos']],
    ['arepas', 'las', ['los', 'el', 'la']],
  ];
  for (let i = 0; i < articulos.length; i++) {
    const [word, art, dists] = articulos[i];
    const diff: DifficultyLevel = i < 9 ? 1 : 2;
    list.push({
      id: makeId('lenguaje', diff, idx++),
      worldId: 'lenguaje',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `Elige el artículo que concuerda mejor: "___ ${word}"`,
      options: makeUniqueTextOptions(art, dists, idx * 43),
      correctAnswer: art,
      hint: `Escucha si "${word}" está en singular o plural, femenino o masculino.`,
      explanation: `Decimos "${art} ${word}" porque concuerdan en género y número.`,
      skillTag: 'concordancia',
      curriculumRef: { co: co(1, 'Concordancia gramatical'), mx: mx('Reflexión sobre la lengua') },
      companion: 'tuca',
    });
  }

  return list;
}

export function generateCienciasNaturales(): Exercise[] {
  const list: Exercise[] = [];
  let idx = 1;
  const co = (g: number, desc: string) => `MEN DBA CN ${g}° · ${desc}`;
  const mx = (desc: string) => `SEP Fase 3 · Saberes (${desc})`;

  const bank: { q: string; a: string; d: string[]; exp: string; diff: DifficultyLevel; tag: string }[] = [
    // L1: Seres vivos vs inertes, sentidos, partes del cuerpo
    { q: '¿Cuál de estos es un ser vivo?', a: 'Una planta de café', d: ['Una piedra del río', 'Un lápiz de madera', 'Una silla'], exp: 'Las plantas nacen, crecen, se alimentan y se reproducen: son seres vivos.', diff: 1, tag: 'seres_vivos' },
    { q: '¿Cuál de estos es un objeto inerte (no vivo)?', a: 'Una roca', d: ['Un perro', 'Una mariposa', 'Un árbol'], exp: 'La roca no nace, no respira ni crece; es un objeto inerte.', diff: 1, tag: 'seres_vivos' },
    { q: '¿Qué sentido usamos para escuchar el canto del tucán?', a: 'El oído', d: ['El olfato', 'El gusto', 'La vista'], exp: 'Con el oído (nuestras orejas) percibimos sonidos y música.', diff: 1, tag: 'sentidos' },
    { q: '¿Qué sentido usamos para sentir el aroma de una flor?', a: 'El olfato', d: ['El tacto', 'El oído', 'El gusto'], exp: 'La nariz es el órgano del sentido del olfato.', diff: 1, tag: 'sentidos' },
    { q: '¿Qué sentido nos permite probar si un mango está dulce?', a: 'El gusto', d: ['La vista', 'El olfato', 'El oído'], exp: 'La lengua nos ayuda a sentir sabores dulces, salados, ácidos y amargos.', diff: 1, tag: 'sentidos' },
    { q: '¿Qué sentido nos deja ver los colores del arcoíris?', a: 'La vista', d: ['El tacto', 'El gusto', 'El oído'], exp: 'Los ojos son los órganos de la vista.', diff: 1, tag: 'sentidos' },
    { q: '¿Qué sentido usamos para notar si el agua está fría o tibia?', a: 'El tacto', d: ['El olfato', 'El oído', 'El gusto'], exp: 'A través de la piel sentimos temperatura, texturas y formas.', diff: 1, tag: 'sentidos' },
    { q: '¿Qué necesitan las plantas para vivir y crecer sanas?', a: 'Agua, luz solar, aire y suelo', d: ['Solo piedras', 'Solo dulces', 'Solo oscuridad'], exp: 'Las plantas necesitan agua, luz del sol, aire y nutrientes de la tierra.', diff: 1, tag: 'plantas' },
    { q: '¿Cuál animal vuela y tiene plumas?', a: 'El cóndor de los Andes', d: ['El delfín', 'La tortuga', 'El pez'], exp: 'El cóndor es un ave emblemática de Colombia: tiene alas y plumas.', diff: 1, tag: 'animales' },
    { q: '¿Cuál animal vive en el agua y respira por branquias?', a: 'El pez', d: ['El gato', 'La paloma', 'El conejo'], exp: 'Los peces respiran el oxígeno del agua usando branquias.', diff: 1, tag: 'animales' },
    { q: '¿De qué nos protege el sol en el día?', a: 'Nos da luz y calor', d: ['Nos da lluvia', 'Nos quita el aire', 'Congela el río'], exp: 'El Sol es la estrella que ilumina y calienta la Tierra durante el día.', diff: 1, tag: 'tierra_cielo' },
    { q: '¿Cuál de estos animales nace de un huevo?', a: 'La gallina', d: ['El perro', 'El caballo', 'La vaca'], exp: 'Las aves como la gallina son ovíparas: nacen de huevos.', diff: 1, tag: 'animales' },
    { q: '¿Cuál es el estado del agua cuando bebemos de un vaso?', a: 'Líquido', d: ['Sólido', 'Gaseoso', 'Hielo'], exp: 'El agua que bebemos está en estado líquido.', diff: 1, tag: 'agua_materia' },
    { q: '¿En qué parte del cuerpo están los pulmones que nos permiten respirar?', a: 'En el pecho', d: ['En los pies', 'En las manos', 'En las orejas'], exp: 'Los pulmones están protegidos por las costillas dentro del pecho.', diff: 1, tag: 'cuerpo_humano' },
    // Additional L1 programmatic variations below will expand even more!
    // L2: Partes de la planta, hábitats, fauna colombiana, reciclaje
    { q: '¿Qué parte de la planta absorbe el agua y los minerales del suelo?', a: 'La raíz', d: ['La flor', 'El fruto', 'La hoja'], exp: 'La raíz sostiene a la planta y toma el agua de la tierra.', diff: 2, tag: 'plantas' },
    { q: '¿Qué parte de la planta fabrica su alimento con ayuda del sol?', a: 'Las hojas', d: ['Las piedras', 'Las semillas', 'La corteza seca'], exp: 'Las hojas capturan la luz solar para hacer la fotosíntesis.', diff: 2, tag: 'plantas' },
    { q: '¿Qué parte de la planta sostiene las ramas y lleva el agua hacia arriba?', a: 'El tallo', d: ['La flor', 'El pétalo', 'La sombra'], exp: 'El tallo actúa como un puente que transporta agua desde la raíz.', diff: 2, tag: 'plantas' },
    { q: '¿En qué lugar de Colombia vive el delfín rosado?', a: 'En los ríos del Amazonas y Orinoquia', d: ['En la cima nevada', 'En el desierto seco', 'En las nubes'], exp: 'El delfín rosado es un mamífero acuático de los ríos amazónicos.', diff: 2, tag: 'fauna_colombia' },
    { q: '¿Por qué llamamos "oso de anteojos" a Beto?', a: 'Por las manchas claras alrededor de sus ojos', d: ['Porque compra gafas', 'Porque vive en la playa', 'Porque vuela'], exp: 'El oso andino tiene anillos de pelo claro que parecen anteojos.', diff: 2, tag: 'fauna_colombia' },
    { q: '¿Cuál de estos animales es herbívoro (come plantas)?', a: 'La vaca', d: ['El jaguar', 'El águila', 'El tiburón'], exp: 'La vaca come pasto y hierbas; por eso es herbívora.', diff: 2, tag: 'animales' },
    { q: '¿Cuál de estos animales es carnívoro (come carne)?', a: 'El jaguar', d: ['La oveja', 'La jirafa', 'El conejo'], exp: 'El jaguar es un felino cazador que se alimenta de otros animales.', diff: 2, tag: 'animales' },
    { q: '¿Cuál acción ayuda a ahorrar agua en casa?', a: 'Cerrar la llave mientras te cepillas los dientes', d: ['Dejar la manguera abierta', 'Bañarse una hora diaria', 'Tirar agua al piso'], exp: 'Cerrar la llave al cepillarte ahorra muchos litros de agua cada día.', diff: 2, tag: 'cuidado_ambiente' },
    { q: '¿En qué estado se encuentra un cubo de hielo?', a: 'Sólido', d: ['Líquido', 'Gaseoso', 'Vapor'], exp: 'Cuando el agua se congela, pasa a estado sólido y tiene forma propia.', diff: 2, tag: 'agua_materia' },
    { q: '¿Qué órgano bombea la sangre a todo nuestro cuerpo?', a: 'El corazón', d: ['El estómago', 'La rodilla', 'El codo'], exp: 'El corazón late todo el día para llevar sangre y oxígeno al cuerpo.', diff: 2, tag: 'cuerpo_humano' },
    // L3: Ciclo del agua, ecosistemas, cadena alimentaria, materiales
    { q: 'Cuando el sol calienta un río y el agua sube en forma de vapor, se llama:', a: 'Evaporación', d: ['Congelación', 'Erosión', 'Sombra'], exp: 'El calor del sol convierte agua líquida en vapor: eso es evaporación.', diff: 3, tag: 'ciclo_agua' },
    { q: 'Cuando el vapor de agua se enfría arriba y forma nubes, ocurre la:', a: 'Condensación', d: ['Digestión', 'Polinización', 'Germinación'], exp: 'La condensación transforma el vapor en gotitas que forman las nubes.', diff: 3, tag: 'ciclo_agua' },
    { q: '¿Cómo se llama cuando cae agua de las nubes en forma de lluvia?', a: 'Precipitación', d: ['Evaporación', 'Respiración', 'Fusión'], exp: 'Cuando las gotas de las nubes pesan mucho, caen como lluvia o precipitación.', diff: 3, tag: 'ciclo_agua' },
    { q: '¿Qué animal ayuda a polinizar flores cuando busca néctar?', a: 'La abeja', d: ['El cangrejo', 'El pingüino', 'El tiburón'], exp: 'Las abejas llevan polen de una flor a otra y ayudan a que nazcan frutos.', diff: 3, tag: 'ecosistemas' },
    { q: '¿Por qué es importante separar residuos reciclables?', a: 'Para reutilizar materiales y proteger la naturaleza', d: ['Para ensuciar más el río', 'Para gastar más agua', 'Para cortar más árboles'], exp: 'Reciclar papel, plástico y vidrio reduce la basura y cuida los ecosistemas.', diff: 3, tag: 'cuidado_ambiente' },
    { q: '¿Cuál material es flexible y deja pasar la luz con facilidad?', a: 'El vidrio transparente (deja pasar la luz)', d: ['El ladrillo', 'La madera gruesa', 'El metal oscuro'], exp: 'El vidrio transparente permite que la luz atraviese las ventanas.', diff: 3, tag: 'materiales' },
    { q: '¿Qué ocurre si una planta pasa muchos días en completa oscuridad?', a: 'Se debilita porque no puede fabricar su alimento', d: ['Se vuelve de piedra', 'Crece el doble de rápido', 'Produce nieve'], exp: 'Sin luz solar, las hojas no pueden realizar la fotosíntesis.', diff: 3, tag: 'plantas' },
    { q: '¿Cuál es un ejemplo de animal omnívoro (come plantas y otros animales)?', a: 'El oso de anteojos', d: ['La vaca', 'El león', 'El caballo'], exp: 'El oso de anteojos come frutas, bromelias y también pequeños animales.', diff: 3, tag: 'animales' },
    // L4: Clasificación vertebrados, sistema solar, adaptaciones, energía
    { q: '¿Qué caracteriza a los animales vertebrados?', a: 'Tienen columna vertebral y huesos internos', d: ['Tienen plumas siempre', 'Viven solo en el mar', 'No se mueven'], exp: 'Los vertebrados (mamíferos, aves, peces, reptiles y anfibios) tienen esqueleto interno.', diff: 4, tag: 'clasificacion' },
    { q: '¿Cuál de estos animales es un invertebrado (no tiene huesos)?', a: 'La mariposa', d: ['La rana', 'El gato', 'El tucán'], exp: 'La mariposa es un insecto sin columna vertebral.', diff: 4, tag: 'clasificacion' },
    { q: '¿Cuánto tarda aproximadamente la Tierra en dar una vuelta sobre su propio eje?', a: '24 horas (un día)', d: ['7 días', '12 meses', '1 hora'], exp: 'La rotación de la Tierra dura 24 horas y produce el día y la noche.', diff: 4, tag: 'tierra_cielo' },
    { q: '¿Qué produce el movimiento de la Tierra alrededor del Sol durante un año?', a: 'El ciclo anual y las estaciones', d: ['El parpadeo', 'Las nubes de azúcar', 'La evaporación instantánea'], exp: 'La traslación alrededor del Sol dura unos 365 días.', diff: 4, tag: 'tierra_cielo' },
    { q: '¿Cuál de estos es un anfibio que vive en el agua de bebé y en tierra de adulto?', a: 'La rana', d: ['El perro', 'La lagartija', 'El pez payaso'], exp: 'Las ranas nacen como renacuajos acuáticos y sufren metamorfosis.', diff: 4, tag: 'clasificacion' },
    { q: '¿Por qué los cactus pueden sobrevivir en el desierto de la Tatacoa?', a: 'Porque guardan agua en su tallo y tienen espinas', d: ['Porque nadan en lagos', 'Porque comen peces', 'Porque vuelan a la selva'], exp: 'Las espinas evitan perder agua y los tallos gruesos la almacenan.', diff: 4, tag: 'adaptaciones' },
    { q: '¿Qué fuente de energía es limpia y renovable?', a: 'La luz del sol y el viento', d: ['Quemar basura', 'El humo de motores', 'Tirar aceite al río'], exp: 'La energía solar y eólica no contaminan el aire y se renuevan.', diff: 4, tag: 'cuidado_ambiente' },
    // L5: Cadenas tróficas, ecosistemas colombianos, cambios físicos, digestión
    { q: 'En una cadena alimentaria, ¿quién produce su propio alimento?', a: 'Las plantas verdes (productores)', d: ['Los tigres', 'Las águilas', 'Los conejos'], exp: 'Las plantas son los productores que transforman la luz solar en alimento.', diff: 5, tag: 'ecosistemas' },
    { q: '¿Qué ecosistema de Colombia almacena agua como una gran esponja natural en la montaña?', a: 'El páramo', d: ['La carretera', 'El desierto de arena', 'Un edificio'], exp: 'Los páramos con frailejones guardan el agua que alimenta ríos y ciudades.', diff: 5, tag: 'ecosistemas' },
    { q: '¿Qué cambio ocurre cuando la mantequilla se derrite en un sartén tibio?', a: 'Pasa de estado sólido a líquido', d: ['Pasa de líquido a sólido', 'Desaparece para siempre', 'Se convierte en roca'], exp: 'El calor provoca la fusión: un cambio físico de sólido a líquido.', diff: 5, tag: 'agua_materia' },
    { q: '¿Cuál es el orden correcto del crecimiento de una planta desde su inicio?', a: 'Semilla → raíz y brote → tallo y hojas → flor y fruto', d: ['Fruto → semilla → raíz', 'Flor → hoja → semilla', 'Tallo → piedra → fruto'], exp: 'La germinación comienza en la semilla, luego salen raíz, brote, hojas y flores.', diff: 5, tag: 'plantas' },
    { q: '¿Por qué debemos cuidar los bosques de Colombia y México?', a: 'Porque dan oxígeno, hogar a animales y protegen el agua', d: ['Porque no sirven para nada', 'Porque tapan todo el sol', 'Porque producen basura'], exp: 'Los bosques son vitales para la biodiversidad, el clima y el agua limpia.', diff: 5, tag: 'cuidado_ambiente' },
    { q: '¿Qué ocurre si lanzas una pelota hacia arriba?', a: 'La gravedad la hace caer de regreso al suelo', d: ['Flota hacia las estrellas', 'Se vuelve invisible', 'Cambia de color'], exp: 'La fuerza de gravedad de la Tierra atrae todos los objetos hacia abajo.', diff: 5, tag: 'fisica_basica' },
  ];

  for (const item of bank) {
    list.push({
      id: makeId('ciencias_naturales', item.diff, idx++),
      worldId: 'ciencias_naturales',
      difficulty: item.diff,
      type: 'multiple_choice',
      prompt: item.q,
      options: makeUniqueTextOptions(item.a, item.d, idx * 19),
      correctAnswer: item.a,
      hint: `Piensa como un científico que observa la naturaleza con su lupa.`,
      explanation: item.exp,
      skillTag: item.tag,
      curriculumRef: { co: co(item.diff <= 2 ? 1 : 2, item.tag.replace(/_/g, ' ')), mx: mx(item.tag.replace(/_/g, ' ')) },
      companion: 'oso',
    });
  }

  // Ordering exercises (ciclo del agua, germinación, día y noche, alimentación)
  const seqs: { q: string; steps: string[]; diff: DifficultyLevel; tag: string; exp: string }[] = [
    { q: 'Ordena las etapas del ciclo del agua:', steps: ['El sol calienta el río', 'Sube vapor al cielo', 'Se forman las nubes', 'Cae la lluvia'], diff: 3, tag: 'ciclo_agua', exp: 'Evaporación → condensación → precipitación: así viaja el agua.' },
    { q: 'Ordena cómo nace y crece una planta:', steps: ['Semilla en la tierra', 'Sale la raíz', 'Crece el tallo y hojas', 'Aparece la flor'], diff: 2, tag: 'plantas', exp: 'Primero germina la semilla, luego crecen raíz, tallo, hojas y flor.' },
    { q: 'Ordena el tamaño de estos animales de menor a mayor:', steps: ['Hormiga', 'Rana', 'Perro', 'Elefante'], diff: 1, tag: 'animales', exp: 'La hormiga es la más pequeña y el elefante el más grande.' },
    { q: 'Ordena el tamaño de estos cuerpos celestes de menor a mayor:', steps: ['Luna', 'Tierra', 'Sol'], diff: 4, tag: 'tierra_cielo', exp: 'La Luna es más pequeña que la Tierra, y el Sol es mucho más grande que ambos.' },
    { q: 'Ordena la cadena alimentaria desde el productor:', steps: ['Pasto verde', 'Conejo', 'Águila'], diff: 5, tag: 'ecosistemas', exp: 'El pasto produce alimento, el conejo come pasto y el águila caza al conejo.' },
  ];
  for (const s of seqs) {
    list.push({
      id: makeId('ciencias_naturales', s.diff, idx++),
      worldId: 'ciencias_naturales',
      difficulty: s.diff,
      type: 'ordering',
      prompt: s.q,
      options: seededShuffle(s.steps, idx * 23),
      orderedAnswer: s.steps,
      correctAnswer: s.steps.join(' → '),
      hint: `Pregúntate qué pasa primero antes de que ocurra lo siguiente.`,
      explanation: s.exp,
      skillTag: s.tag,
      curriculumRef: { co: co(s.diff <= 2 ? 1 : 2, 'Procesos naturales'), mx: mx('Secuencias de la naturaleza') },
      companion: 'oso',
    });
  }

  // Systematic classification items across animals & objects (60+ more unique items)
  const classificationPairs: { name: string; group: string; choices: string[]; diff: DifficultyLevel; tag: string }[] = [
    { name: 'Colibrí', group: 'Ave', choices: ['Ave', 'Mamífero', 'Pez', 'Reptil'], diff: 2, tag: 'clasificacion' },
    { name: 'Jaguar', group: 'Mamífero', choices: ['Ave', 'Mamífero', 'Anfibio', 'Insecto'], diff: 2, tag: 'clasificacion' },
    { name: 'Tucán', group: 'Ave', choices: ['Ave', 'Reptil', 'Pez', 'Insecto'], diff: 1, tag: 'clasificacion' },
    { name: 'Iguana', group: 'Reptil', choices: ['Reptil', 'Ave', 'Mamífero', 'Insecto'], diff: 3, tag: 'clasificacion' },
    { name: 'Sapo', group: 'Anfibio', choices: ['Anfibio', 'Ave', 'Mamífero', 'Pez'], diff: 3, tag: 'clasificacion' },
    { name: 'Trucha', group: 'Pez', choices: ['Pez', 'Ave', 'Reptil', 'Mamífero'], diff: 1, tag: 'clasificacion' },
    { name: 'Hormiga', group: 'Insecto', choices: ['Insecto', 'Pez', 'Ave', 'Mamífero'], diff: 1, tag: 'clasificacion' },
    { name: 'Oso de anteojos', group: 'Mamífero', choices: ['Mamífero', 'Reptil', 'Pez', 'Ave'], diff: 2, tag: 'fauna_colombia' },
    { name: 'Tortuga marina', group: 'Reptil', choices: ['Reptil', 'Insecto', 'Ave', 'Anfibio'], diff: 3, tag: 'clasificacion' },
    { name: 'Delfín rosado', group: 'Mamífero', choices: ['Mamífero', 'Pez', 'Reptil', 'Anfibio'], diff: 4, tag: 'fauna_colombia' },
    { name: 'Ballena jorobada', group: 'Mamífero', choices: ['Mamífero', 'Pez', 'Ave', 'Insecto'], diff: 4, tag: 'fauna_colombia' },
    { name: 'Guacamaya', group: 'Ave', choices: ['Ave', 'Reptil', 'Mamífero', 'Pez'], diff: 1, tag: 'fauna_colombia' },
    { name: 'Abeja', group: 'Insecto', choices: ['Insecto', 'Anfibio', 'Reptil', 'Mamífero'], diff: 2, tag: 'clasificacion' },
    { name: 'Serpiente', group: 'Reptil', choices: ['Reptil', 'Ave', 'Mamífero', 'Insecto'], diff: 3, tag: 'clasificacion' },
    { name: 'Salamandra', group: 'Anfibio', choices: ['Anfibio', 'Pez', 'Ave', 'Insecto'], diff: 5, tag: 'clasificacion' },
    { name: 'Chigüiro', group: 'Mamífero', choices: ['Mamífero', 'Reptil', 'Ave', 'Anfibio'], diff: 4, tag: 'fauna_colombia' },
    { name: 'Mariposa morpho', group: 'Insecto', choices: ['Insecto', 'Ave', 'Pez', 'Reptil'], diff: 2, tag: 'fauna_colombia' },
    { name: 'Caimán', group: 'Reptil', choices: ['Reptil', 'Mamífero', 'Anfibio', 'Ave'], diff: 4, tag: 'fauna_colombia' },
    { name: 'Mono tití', group: 'Mamífero', choices: ['Mamífero', 'Reptil', 'Pez', 'Insecto'], diff: 2, tag: 'fauna_colombia' },
    { name: 'Pez globo', group: 'Pez', choices: ['Pez', 'Mamífero', 'Ave', 'Anfibio'], diff: 1, tag: 'clasificacion' },
  ];
  for (const cp of classificationPairs) {
    list.push({
      id: makeId('ciencias_naturales', cp.diff, idx++),
      worldId: 'ciencias_naturales',
      difficulty: cp.diff,
      type: 'multiple_choice',
      prompt: `¿A qué grupo de animales pertenece: ${cp.name}?`,
      options: seededShuffle(cp.choices, idx * 29),
      correctAnswer: cp.group,
      hint: `Piensa cómo es su cuerpo (plumas, pelo, escamas) y dónde vive.`,
      explanation: `El ${cp.name.toLowerCase()} pertenece al grupo de los animales: ${cp.group}.`,
      skillTag: cp.tag,
      curriculumRef: { co: co(cp.diff <= 2 ? 1 : 2, 'Clasificación de seres vivos'), mx: mx('Diversidad animal') },
      companion: 'oso',
    });
  }

  // Ser vivo vs inerte rapid set (16 items)
  const livingItems: [string, boolean][] = [
    ['palma de cera', true], ['nube', false], ['semilla de fríjol', true], ['puente de madera', false],
    ['colibrí', true], ['pelota', false], ['honguito del bosque', true], ['cuaderno', false],
    ['niño', true], ['bicicleta', false], ['orquídea', true], ['cuchara', false],
    ['pez', true], ['montaña de piedra', false], ['caracol', true], ['vaso de vidrio', false],
  ];
  for (let i = 0; i < livingItems.length; i++) {
    const [thing, isLiving] = livingItems[i];
    const diff: DifficultyLevel = i < 8 ? 1 : 2;
    const ans = isLiving ? 'Ser vivo' : 'Objeto no vivo';
    list.push({
      id: makeId('ciencias_naturales', diff, idx++),
      worldId: 'ciencias_naturales',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿"${thing}" es un ser vivo o un objeto no vivo (inerte)?`,
      options: makeUniqueTextOptions(ans, [isLiving ? 'Objeto no vivo' : 'Ser vivo', 'Es un planeta', 'Es una estación'], idx * 31),
      correctAnswer: ans,
      hint: `Pregúntate: ¿nace, crece, necesita alimento y responde al ambiente?`,
      explanation: isLiving
        ? `¡Correcto! "${thing}" es un ser vivo porque cumple un ciclo de vida.`
        : `¡Correcto! "${thing}" no nace ni crece; es un objeto no vivo.`,
      skillTag: 'seres_vivos',
      curriculumRef: { co: co(1, 'Seres vivos y no vivos'), mx: mx('Entorno natural') },
      companion: 'oso',
    });
  }

  // Hábitats (18 items)
  const habitats: [string, string][] = [
    ['Cactus', 'Desierto'], ['Frailejón', 'Páramo'], ['Delfín rosado', 'Río de la selva'],
    ['Estrella de mar', 'Océano'], ['Camello', 'Desierto'], ['Tucán', 'Selva tropical'],
    ['Oso polar', 'Polo helado'], ['Cóndor', 'Montañas altas'], ['Palma de coco', 'Playa y costa'],
    ['Rana', 'Laguna y río'], ['Ballena', 'Océano'], ['Mangle', 'Costa húmeda'],
    ['Pino', 'Bosque frío'], ['Zorro del desierto', 'Desierto'], ['Jaguar', 'Selva tropical'],
    ['Gaviota', 'Playa y costa'], ['Trucha', 'Río de montaña'], ['Orquídea', 'Bosque húmedo'],
  ];
  for (let i = 0; i < habitats.length; i++) {
    const [thing, hab] = habitats[i];
    const diff: DifficultyLevel = i < 6 ? 2 : i < 12 ? 3 : 5;
    const pool = ['Desierto', 'Océano', 'Selva tropical', 'Páramo', 'Montañas altas', 'Playa y costa', 'Polo helado', 'Río de la selva'];
    list.push({
      id: makeId('ciencias_naturales', diff, idx++),
      worldId: 'ciencias_naturales',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿En cuál hábitat vive naturalmente: ${thing}?`,
      options: makeUniqueTextOptions(hab, seededShuffle(pool.filter((p) => p !== hab), idx * 37), idx * 37),
      correctAnswer: hab,
      hint: `Imagina el clima y el agua que necesita ${thing.toLowerCase()}.`,
      explanation: `El hábitat natural de ${thing.toLowerCase()} es: ${hab}.`,
      skillTag: 'habitats',
      curriculumRef: { co: co(2, 'Hábitats y ecosistemas'), mx: mx('Cuidado de la naturaleza') },
      companion: 'oso',
    });
  }

  return list;
}

export function generateCienciasSociales(): Exercise[] {
  const list: Exercise[] = [];
  let idx = 1;
  const co = (g: number, desc: string) => `MEN DBA CS ${g}° · ${desc}`;
  const mx = (desc: string) => `SEP Fase 3 · Ética y Sociedades (${desc})`;

  const core: { q: string; a: string; d: string[]; exp: string; diff: DifficultyLevel; tag: string }[] = [
    // L1: Familia, barrio, escuela, normas básicas
    { q: '¿Qué es lo primero que hacemos al llegar a clase por la mañana?', a: 'Saludar con respeto a todos', d: ['Empujar la puerta', 'No hablar con nadie', 'Gritar fuerte'], exp: 'Saludar amablemente construye una buena convivencia escolar.', diff: 1, tag: 'convivencia' },
    { q: '¿Quién te ayuda en el barrio si tienes un problema o necesitas cruzar la calle?', a: 'Un adulto de confianza o agente de tránsito', d: ['Un desconocido que no conoces', 'Nadie', 'Un perro'], exp: 'Siempre buscamos apoyo en adultos de confianza, familia, profesores o autoridades.', diff: 1, tag: 'comunidad' },
    { q: '¿Cuál de estas es una norma importante en la biblioteca?', a: 'Hablar bajito y cuidar los libros', d: ['Rayar las páginas', 'Correr entre las mesas', 'Comer encima de los cuentos'], exp: 'Cuidar los libros y hablar suave permite que todos lean cómodos.', diff: 1, tag: 'normas' },
    { q: '¿Cómo se llama el grupo de personas que vive contigo y te cuida con amor?', a: 'La familia', d: ['El vecindario entero', 'Un estadio', 'Un bosque'], exp: 'Todas las familias son valiosas y únicas, sin importar su tamaño.', diff: 1, tag: 'familia' },
    { q: '¿Qué lugar de tu barrio es ideal para jugar al aire libre y hacer deporte?', a: 'El parque', d: ['La mitad de la avenida', 'Un depósito cerrado', 'La cocina'], exp: 'Los parques son espacios públicos seguros para compartir y jugar.', diff: 1, tag: 'comunidad' },
    // L2: Oficios y profesiones
    { q: '¿Quién cultiva frutas, verduras y café en el campo para nuestra alimentación?', a: 'El campesino o agricultor', d: ['El piloto', 'El astrónomo', 'El buzo'], exp: 'Los campesinos cuidan la tierra y producen los alimentos que llegan a nuestra mesa.', diff: 2, tag: 'oficios' },
    { q: '¿Qué oficio ayuda a apagar incendios y rescatar personas en peligro?', a: 'El bombero', d: ['El panadero', 'El pintor', 'El músico'], exp: 'Los bomberos protegen a la comunidad en emergencias.', diff: 2, tag: 'oficios' },
    { q: '¿Quién nos atiende cuando nos sentimos enfermos o necesitamos vacunas?', a: 'El médico o enfermera', d: ['El carpintero', 'El cartero', 'El mesero'], exp: 'El personal de salud cuida nuestro cuerpo y previene enfermedades.', diff: 2, tag: 'oficios' },
    { q: '¿Qué persona construye muebles de madera como mesas y sillas?', a: 'El carpintero', d: ['El futbolista', 'El astronauta', 'El veterinario'], exp: 'El carpintero trabaja la madera con herramientas especiales.', diff: 2, tag: 'oficios' },
    { q: '¿Quién cuida la salud de los animales domésticos como perros y gatos?', a: 'El veterinario', d: ['El panadero', 'El electricista', 'El cantante'], exp: 'Los veterinarios son los doctores de los animales.', diff: 2, tag: 'oficios' },
    { q: '¿Qué persona enseña a leer, escribir y descubrir cosas nuevas en el colegio?', a: 'El profesor o profesora', d: ['El conductor', 'El vendedor', 'El jardinero'], exp: 'Los docentes guían nuestro aprendizaje cada día.', diff: 2, tag: 'oficios' },
    { q: '¿Quién hornea el pan y las arepas deliciosas de la mañana?', a: 'El panadero', d: ['El buzo', 'El dentista', 'El piloto'], exp: 'El panadero prepara alimentos con harina y mucho cuidado.', diff: 2, tag: 'oficios' },
    // L3: Puntos cardinales y Colombia básica
    { q: '¿Por cuál punto cardinal sale el sol cada mañana?', a: 'Por el Oriente (Este)', d: ['Por el Norte', 'Por el Occidente (Oeste)', 'Por el Sur'], exp: 'El Sol sale siempre por el Oriente (Este) y se oculta por el Occidente (Oeste).', diff: 3, tag: 'orientacion' },
    { q: '¿Por cuál punto cardinal se oculta el sol al atardecer?', a: 'Por el Occidente (Oeste)', d: ['Por el Norte', 'Por el Oriente (Este)', 'Por el Sur'], exp: 'Al caer la tarde, vemos el Sol ocultarse por el Occidente.', diff: 3, tag: 'orientacion' },
    { q: 'Si miras hacia el Oriente con la mano derecha señalando el sol de la mañana, ¿hacia dónde queda el Norte?', a: 'A tu izquierda', d: ['Detrás de ti', 'Debajo del suelo', 'A tu derecha'], exp: 'Frente al Este: Norte a tu izquierda, Sur a tu derecha y Oeste detrás.', diff: 3, tag: 'orientacion' },
    { q: '¿Cuáles son los colores de la bandera de Colombia en orden de arriba a abajo?', a: 'Amarillo, azul y rojo', d: ['Verde, blanco y rojo', 'Rojo, amarillo y azul', 'Azul, blanco y verde'], exp: 'La bandera de Colombia tiene franja amarilla (la más ancha), azul y roja.', diff: 3, tag: 'simbolos_colombia' },
    { q: '¿Cuáles son los colores de la bandera de México (nuestro país hermano)?', a: 'Verde, blanco y rojo', d: ['Amarillo, azul y rojo', 'Azul y amarillo', 'Negro y blanco'], exp: 'La bandera de México es verde, blanca (con el águila) y roja.', diff: 3, tag: 'simbolos_mx' },
    { q: '¿Cuál es el árbol nacional de Colombia que crece muy alto en el Valle de Cocora?', a: 'La palma de cera', d: ['El pino', 'El cactus', 'El bambú'], exp: 'La palma de cera del Quindío es el árbol nacional y hogar del loro orejiamarillo.', diff: 3, tag: 'simbolos_colombia' },
    { q: '¿Cuál es la flor nacional de Colombia?', a: 'La orquídea Cattleya trianae', d: ['El girasol', 'La margarita', 'El tulipán'], exp: 'Colombia es el país con más variedad de orquídeas del mundo.', diff: 3, tag: 'simbolos_colombia' },
    { q: '¿Cuál es la capital de Colombia?', a: 'Bogotá', d: ['Medellín', 'Cali', 'Cartagena'], exp: 'Bogotá está en la cordillera Oriental de los Andes y es la capital del país.', diff: 3, tag: 'geografia_co' },
    // L4: Regiones de Colombia, medios de transporte, patrimonio
    { q: '¿En qué región de Colombia se encuentran Cartagena y Santa Marta frente al mar?', a: 'Región Caribe', d: ['Región Amazónica', 'Región Andina', 'Región Orinoquia'], exp: 'La región Caribe está al norte de Colombia, bañada por el mar Caribe.', diff: 4, tag: 'regiones_co' },
    { q: '¿En qué región de Colombia están las grandes montañas y cordilleras?', a: 'Región Andina', d: ['Región Insular', 'Región Caribe', 'Región Amazónica'], exp: 'La región Andina recorre el centro del país con sus tres cordilleras.', diff: 4, tag: 'regiones_co' },
    { q: '¿Qué región colombiana es famosa por su gran selva y ríos caudalosos?', a: 'Región Amazónica', d: ['Región Insular', 'Región Andina', 'Región Caribe'], exp: 'La Amazonia es el pulmón verde lleno de biodiversidad.', diff: 4, tag: 'regiones_co' },
    { q: '¿Qué región de Colombia está formada por islas como San Andrés y Providencia?', a: 'Región Insular', d: ['Región Orinoquia', 'Región Pacífica', 'Región Andina'], exp: 'Insular significa que está formada por islas rodeadas de mar.', diff: 4, tag: 'regiones_co' },
    { q: '¿Qué región es conocida por sus llanos amplios, el joropo y el arpa?', a: 'Región Orinoquia (Llanos Orientales)', d: ['Región Caribe', 'Región Insular', 'Región Pacífica'], exp: 'En los Llanos Orientales se baila joropo con arpa, cuatro y maracas.', diff: 4, tag: 'regiones_co' },
    { q: '¿En qué región llegan las ballenas jorobadas y se escucha la marimba?', a: 'Región Pacífica', d: ['Región Andina', 'Región Insular', 'Región Orinoquia'], exp: 'La costa Pacífica es famosa por su música de marimba y avistamiento de ballenas.', diff: 4, tag: 'regiones_co' },
    { q: '¿Cuál es una costumbre que comparten Colombia y México?', a: 'Hablar español y celebrar en familia', d: ['No usar música', 'Tener nieve todo el año', 'Vivir en el espacio'], exp: 'Ambos países hablan español y tienen ricas tradiciones musicales y familiares.', diff: 4, tag: 'cultura' },
    // L5: Derechos y deberes de los niños, historia y democracia escolar
    { q: '¿Cuál es un derecho fundamental de todos los niños y niñas?', a: 'Derecho a la educación, salud y juego', d: ['Derecho a no dormir nunca', 'Derecho a no respetar', 'Derecho a romper parques'], exp: 'Todos los niños tienen derecho a aprender, estar sanos, jugar y ser protegidos.', diff: 5, tag: 'derechos_deberes' },
    { q: 'Si tienes derecho a un salón limpio, ¿cuál es tu deber?', a: 'Botar la basura en la caneca y cuidar los pupitres', d: ['Dejar todo tirado', 'Esconder los lápices', 'Rayar la pared'], exp: 'Cada derecho viene acompañado de un deber de cuidado y respeto.', diff: 5, tag: 'derechos_deberes' },
    { q: '¿Cómo se elige de manera justa al representante de curso?', a: 'Mediante votación donde todos participan', d: ['Por quien grite más fuerte', 'Solo decide el más grande', 'Sin preguntarle a nadie'], exp: 'La votación democrática permite que todas las voces cuenten por igual.', diff: 5, tag: 'democracia' },
    { q: '¿Por qué es valioso que existan muchas culturas y pueblos indígenas en Colombia y México?', a: 'Porque nos enseñan saberes, lenguas y respeto por la tierra', d: ['Porque no importa la historia', 'Para que todos seamos idénticos', 'No aporta nada'], exp: 'La diversidad cultural enriquece nuestra identidad e historia.', diff: 5, tag: 'diversidad' },
    { q: '¿Qué símbolo patrio se canta con respeto en actos escolares?', a: 'El Himno Nacional', d: ['Una canción de cuna', 'Un chiste', 'Un comercial'], exp: 'El Himno Nacional nos recuerda la historia y unión de nuestro país.', diff: 5, tag: 'simbolos_colombia' },
    { q: '¿Cuál medio de transporte es más amigable con el aire de la ciudad?', a: 'La bicicleta', d: ['Un carro antiguo con humo', 'Una moto sin filtro', 'Un camión vacío'], exp: 'La bicicleta no contamina el aire y fortalece nuestra salud.', diff: 4, tag: 'comunidad' },
    { q: '¿Cuál de los siguientes alimentos es tradicional tanto en Colombia como en México (hecho de maíz)?', a: 'La arepa y la tortilla de maíz', d: ['El sushi', 'La pizza', 'La pasta'], exp: 'Tanto Colombia (arepa) como México (tortilla) celebran el maíz en su cocina.', diff: 4, tag: 'cultura' },
    { q: '¿Qué significa vivir en paz en el colegio?', a: 'Resolver los desacuerdos hablando y escuchando', d: ['Ignorar a quien llora', 'Poner apodos', 'Pelear en el recreo'], exp: 'El diálogo y el respeto construyen la paz todos los días.', diff: 3, tag: 'convivencia' },
  ];
  for (const item of core) {
    list.push({
      id: makeId('ciencias_sociales', item.diff, idx++),
      worldId: 'ciencias_sociales',
      difficulty: item.diff,
      type: 'multiple_choice',
      prompt: item.q,
      options: makeUniqueTextOptions(item.a, item.d, idx * 17),
      correctAnswer: item.a,
      hint: `Recuerda lo que vives en tu familia, tu barrio y tu país.`,
      explanation: item.exp,
      skillTag: item.tag,
      curriculumRef: { co: co(item.diff <= 2 ? 1 : 2, item.tag.replace(/_/g, ' ')), mx: mx(item.tag.replace(/_/g, ' ')) },
      companion: 'mateo',
    });
  }

  // Generate 75+ extra community, transport, dates, cardinal & heritage questions
  const dias = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  for (let i = 0; i < dias.length; i++) {
    const next = dias[(i + 1) % 7];
    list.push({
      id: makeId('ciencias_sociales', 1, idx++),
      worldId: 'ciencias_sociales',
      difficulty: 1,
      type: 'multiple_choice',
      prompt: `Si hoy es ${dias[i]}, ¿qué día será mañana?`,
      options: makeUniqueTextOptions(next, seededShuffle(dias.filter((d) => d !== next), idx * 19), idx * 19),
      correctAnswer: next,
      hint: `Recita los días de la semana en orden desde el lunes.`,
      explanation: `Después del ${dias[i]} siempre sigue el ${next}.`,
      skillTag: 'tiempo_semana',
      curriculumRef: { co: co(1, 'Días de la semana'), mx: mx('Orientación temporal') },
      companion: 'mateo',
    });
  }
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  for (let i = 0; i < meses.length; i++) {
    const next = meses[(i + 1) % 12];
    const diff: DifficultyLevel = i < 6 ? 2 : 3;
    list.push({
      id: makeId('ciencias_sociales', diff, idx++),
      worldId: 'ciencias_sociales',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿Qué mes viene justo después de ${meses[i]}?`,
      options: makeUniqueTextOptions(next, seededShuffle(meses.filter((m) => m !== next), idx * 23), idx * 23),
      correctAnswer: next,
      hint: `Repasa los 12 meses del año en tu calendario.`,
      explanation: `El mes que sigue después de ${meses[i]} es ${next}.`,
      skillTag: 'meses_ano',
      curriculumRef: { co: co(2, 'Calendario y tiempo'), mx: mx('El calendario') },
      companion: 'mateo',
    });
  }

  const transportes: [string, string][] = [
    ['Avión', 'Aéreo (aire)'], ['Barco', 'Acuático (agua)'], ['Bicicleta', 'Terrestre (tierra)'],
    ['Lancha', 'Acuático (agua)'], ['Tren', 'Terrestre (tierra)'], ['Helicóptero', 'Aéreo (aire)'],
    ['Autobús', 'Terrestre (tierra)'], ['Canoa', 'Acuático (agua)'], ['Globo aerostático', 'Aéreo (aire)'],
    ['Metro', 'Terrestre (tierra)'], ['Submarino', 'Acuático (agua)'], ['Tranvía', 'Terrestre (tierra)'],
  ];
  for (let i = 0; i < transportes.length; i++) {
    const [tr, kind] = transportes[i];
    const diff: DifficultyLevel = i < 6 ? 1 : 2;
    list.push({
      id: makeId('ciencias_sociales', diff, idx++),
      worldId: 'ciencias_sociales',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿Qué tipo de transporte es: ${tr}?`,
      options: makeUniqueTextOptions(kind, ['Terrestre (tierra)', 'Acuático (agua)', 'Aéreo (aire)', 'Espacial (espacio)'], idx * 29),
      correctAnswer: kind,
      hint: `Piensa por dónde se desplaza normalmente un ${tr.toLowerCase()}.`,
      explanation: `El ${tr.toLowerCase()} es un medio de transporte ${kind.toLowerCase()}.`,
      skillTag: 'transportes',
      curriculumRef: { co: co(1, 'Medios de transporte'), mx: mx('Servicios y movilidad') },
      companion: 'mateo',
    });
  }

  const lugaresServicio: [string, string][] = [
    ['Hospital', 'Cuidar la salud de las personas'],
    ['Escuela', 'Aprender y compartir con compañeros'],
    ['Estación de bomberos', 'Ayudar en incendios y rescates'],
    ['Biblioteca', 'Leer y prestar libros'],
    ['Mercado o plaza', 'Comprar frutas, verduras y alimentos'],
    ['Oficina de correos', 'Enviar y recibir cartas o paquetes'],
    ['Museo', 'Conocer la historia y el arte'],
    ['Banco', 'Guardar y administrar el dinero'],
    ['Estación de policía', 'Cuidar la seguridad del barrio'],
    ['Jardín botánico', 'Aprender sobre plantas y árboles'],
  ];
  for (let i = 0; i < lugaresServicio.length; i++) {
    const [place, purpose] = lugaresServicio[i];
    const diff: DifficultyLevel = i < 5 ? 2 : 3;
    const allPurposes = lugaresServicio.map((x) => x[1]).filter((p) => p !== purpose);
    list.push({
      id: makeId('ciencias_sociales', diff, idx++),
      worldId: 'ciencias_sociales',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿Para qué sirve principalmente este lugar de la comunidad: ${place}?`,
      options: makeUniqueTextOptions(purpose, seededShuffle(allPurposes, idx * 31), idx * 31),
      correctAnswer: purpose,
      hint: `Imagina qué haces cuando visitas el ${place.toLowerCase()}.`,
      explanation: `El propósito principal de "${place}" es: ${purpose.toLowerCase()}.`,
      skillTag: 'comunidad',
      curriculumRef: { co: co(2, 'Lugares de la comunidad'), mx: mx('Mi comunidad') },
      companion: 'mateo',
    });
  }

  // Situaciones de convivencia (12 items L3-L5)
  const casos: [string, string, string[], DifficultyLevel][] = [
    ['Si un compañero olvida su lápiz, ¿qué es lo mejor?', 'Prestarle uno si tienes extra', ['Esconder los tuyos', 'Burlarse de él', 'Quitarle el cuaderno'], 1],
    ['Si derramas agua por accidente en el salón, ¿qué haces?', 'Avisar y ayudar a secarla', ['Salir corriendo', 'Culpar a otro', 'Dejar el charco'], 2],
    ['Cuando alguien de otro país llega nuevo al curso, ¿qué conviene hacer?', 'Invitarlo a jugar y darle la bienvenida', ['Dejarlo solo', 'No hablarle', 'Decirle que se vaya'], 3],
    ['Si estás en la fila de la tienda escolar, ¿qué regla respetas?', 'Esperar tu turno con paciencia', ['Colarte adelante', 'Empujar al de enfrente', 'Gritar al vendedor'], 2],
    ['Si dos amigos quieren juegos distintos, ¿qué es justo?', 'Turnarse o elegir uno que les guste a ambos', ['Pelear', 'Romper el juguete', 'Enojarse sin hablar'], 4],
    ['Al escuchar la opinión de un compañero, ¿qué demuestra respeto?', 'Mirarlo y dejarlo terminar de hablar', ['Interrumpirlo', 'Taparse los oídos', 'Reírse de él'], 4],
    ['¿Qué hacemos con la basura cuando comemos en el parque?', 'Guardarla hasta encontrar una caneca', ['Dejarla bajo el árbol', 'Lanzarla al lago', 'Enterrarla'], 3],
    ['Si encuentras un juguete perdido en el patio, ¿qué haces?', 'Entregarlo al profesor para buscar a su dueño', ['Guardarlo en secreto', 'Esconderlo', 'Romperlo'], 5],
    ['¿Qué ayuda a que el barrio sea un lugar agradable para todos?', 'Saludar, cuidar las plantas y respetar horarios', ['Hacer mucho ruido tarde', 'No saludar', 'Dañar las flores'], 5],
    ['Si no estás de acuerdo con una norma, ¿qué puedes hacer?', 'Conversar con respeto para proponer mejoras', ['Ignorarla siempre', 'Destruir cosas', 'Pelear'], 5],
    ['¿Cómo demostramos amor por la naturaleza de nuestro país?', 'Ahorrando agua y cuidando plantas y animales', ['Tirando empaques en el río', 'Arrancando flores', 'Asustando aves'], 4],
    ['¿Por qué celebramos fechas históricas de nuestro país?', 'Para recordar nuestras raíces y valorar la libertad', ['Para perder el tiempo', 'Para olvidar a los mayores', 'Para no estudiar'], 5],
  ];
  for (const [q, a, d, diff] of casos) {
    list.push({
      id: makeId('ciencias_sociales', diff, idx++),
      worldId: 'ciencias_sociales',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: q,
      options: makeUniqueTextOptions(a, d, idx * 37),
      correctAnswer: a,
      hint: `Piensa en qué acción hace que todos se sientan seguros y respetados.`,
      explanation: `¡Muy bien! ${a} fortalece la buena convivencia en comunidad.`,
      skillTag: 'convivencia',
      curriculumRef: { co: co(diff <= 2 ? 1 : 2, 'Convivencia ciudadana'), mx: mx('Vida en comunidad') },
      companion: 'mateo',
    });
  }

  // Ordering historical/daily/geographic items
  list.push(
    {
      id: makeId('ciencias_sociales', 2, idx++),
      worldId: 'ciencias_sociales',
      difficulty: 2,
      type: 'ordering',
      prompt: 'Ordena estos lugares del más pequeño al más grande:',
      options: seededShuffle(['Mi casa', 'Mi barrio', 'Mi ciudad', 'Mi país'], 701),
      orderedAnswer: ['Mi casa', 'Mi barrio', 'Mi ciudad', 'Mi país'],
      correctAnswer: 'Mi casa → Mi barrio → Mi ciudad → Mi país',
      hint: `Piensa qué lugar cabe dentro del siguiente.`,
      explanation: 'Tu casa está en tu barrio, tu barrio en tu ciudad y tu ciudad en Colombia.',
      skillTag: 'orientacion',
      curriculumRef: { co: co(1, 'Espacio geográfico'), mx: mx('Localización de la comunidad') },
      companion: 'mateo',
    },
    {
      id: makeId('ciencias_sociales', 3, idx++),
      worldId: 'ciencias_sociales',
      difficulty: 3,
      type: 'ordering',
      prompt: 'Ordena los momentos del día en orden cronológico:',
      options: seededShuffle(['Amanecer', 'Mediodía', 'Atardecer', 'Noche'], 702),
      orderedAnswer: ['Amanecer', 'Mediodía', 'Atardecer', 'Noche'],
      correctAnswer: 'Amanecer → Mediodía → Atardecer → Noche',
      hint: `Empieza cuando sale el sol.`,
      explanation: 'El día va desde el amanecer, pasa por el mediodía y el atardecer, hasta la noche.',
      skillTag: 'tiempo_semana',
      curriculumRef: { co: co(1, 'Secuencias temporales'), mx: mx('Paso del tiempo') },
      companion: 'mateo',
    },
    {
      id: makeId('ciencias_sociales', 4, idx++),
      worldId: 'ciencias_sociales',
      difficulty: 4,
      type: 'ordering',
      prompt: 'Ordena las etapas de la vida de una persona:',
      options: seededShuffle(['Bebé', 'Niño', 'Adulto', 'Anciano'], 703),
      orderedAnswer: ['Bebé', 'Niño', 'Adulto', 'Anciano'],
      correctAnswer: 'Bebé → Niño → Adulto → Anciano',
      hint: `Comienza desde cuando nacemos.`,
      explanation: 'Todas las personas crecemos de bebé a niño, luego adulto y después adulto mayor.',
      skillTag: 'tiempo_semana',
      curriculumRef: { co: co(2, 'Historia personal'), mx: mx('Cambios a lo largo del tiempo') },
      companion: 'mateo',
    },
    {
      id: makeId('ciencias_sociales', 5, idx++),
      worldId: 'ciencias_sociales',
      difficulty: 5,
      type: 'ordering',
      prompt: 'Ordena la bandera de Colombia de arriba hacia abajo:',
      options: seededShuffle(['Amarillo', 'Azul', 'Rojo'], 704),
      orderedAnswer: ['Amarillo', 'Azul', 'Rojo'],
      correctAnswer: 'Amarillo → Azul → Rojo',
      hint: `Recuerda la franja más ancha que va arriba.`,
      explanation: 'Arriba va el amarillo, en el centro el azul y abajo el rojo.',
      skillTag: 'simbolos_colombia',
      curriculumRef: { co: co(2, 'Símbolos patrios'), mx: mx('Identidad nacional') },
      companion: 'mateo',
    }
  );

  // Add extra Colombian cities & landmarks so total >= 110
  const departamentos: [string, string][] = [
    ['Medellín', 'Antioquia'], ['Cali', 'Valle del Cauca'], ['Barranquilla', 'Atlántico'],
    ['Cartagena', 'Bolívar'], ['Bucaramanga', 'Santander'], ['Manizales', 'Caldas'],
    ['Pereira', 'Risaralda'], ['Armenia', 'Quindío'], ['Leticia', 'Amazonas'],
    ['Santa Marta', 'Magdalena'], ['Popayán', 'Cauca'], ['Villavicencio', 'Meta'],
  ];
  for (let i = 0; i < departamentos.length; i++) {
    const [city, dept] = departamentos[i];
    const pool = departamentos.map((d) => d[1]).filter((d) => d !== dept);
    list.push({
      id: makeId('ciencias_sociales', i < 6 ? 4 : 5, idx++),
      worldId: 'ciencias_sociales',
      difficulty: i < 6 ? 4 : 5,
      type: 'multiple_choice',
      prompt: `¿En qué departamento de Colombia se encuentra la ciudad de ${city}?`,
      options: makeUniqueTextOptions(dept, seededShuffle(pool, idx * 41), idx * 41),
      correctAnswer: dept,
      hint: `Piensa en las regiones que has escuchado en familia o en el colegio.`,
      explanation: `La ciudad de ${city} es capital del departamento de ${dept}.`,
      skillTag: 'geografia_co',
      curriculumRef: { co: co(2, 'Organización territorial'), mx: mx('Territorio y diversidad') },
      companion: 'mateo',
    });
  }

  return list;
}

export function generateIngles(): Exercise[] {
  const list: Exercise[] = [];
  let idx = 1;
  const co = (g: number, desc: string) => `MEN Guía 22 Ing ${g}° · ${desc}`;
  const mx = (desc: string) => `SEP Fase 3 · Lengua extranjera (${desc})`;

  const vocab: { cat: string; diff: DifficultyLevel; pairs: [string, string][] }[] = [
    {
      cat: 'colores',
      diff: 1,
      pairs: [
        ['Red', 'Rojo'], ['Blue', 'Azul'], ['Yellow', 'Amarillo'], ['Green', 'Verde'],
        ['Orange', 'Naranja'], ['Purple', 'Morado'], ['Pink', 'Rosado'], ['Black', 'Negro'],
        ['White', 'Blanco'], ['Brown', 'Café / Marrón'],
      ],
    },
    {
      cat: 'numeros',
      diff: 1,
      pairs: [
        ['One', 'Uno (1)'], ['Two', 'Dos (2)'], ['Three', 'Tres (3)'], ['Four', 'Cuatro (4)'],
        ['Five', 'Cinco (5)'], ['Six', 'Seis (6)'], ['Seven', 'Siete (7)'], ['Eight', 'Ocho (8)'],
        ['Nine', 'Nueve (9)'], ['Ten', 'Diez (10)'],
      ],
    },
    {
      cat: 'saludos',
      diff: 1,
      pairs: [
        ['Hello', 'Hola'], ['Goodbye', 'Adiós'], ['Good morning', 'Buenos días'],
        ['Good night', 'Buenas noches'], ['Thank you', 'Gracias'], ['Please', 'Por favor'],
      ],
    },
    {
      cat: 'animales',
      diff: 2,
      pairs: [
        ['Dog', 'Perro'], ['Cat', 'Gato'], ['Bird', 'Pájaro'], ['Fish', 'Pez'],
        ['Bear', 'Oso'], ['Butterfly', 'Mariposa'], ['Frog', 'Rana'], ['Rabbit', 'Conejo'],
        ['Monkey', 'Mono'], ['Turtle', 'Tortuga'], ['Lion', 'León'], ['Duck', 'Pato'],
      ],
    },
    {
      cat: 'familia',
      diff: 2,
      pairs: [
        ['Mother', 'Mamá'], ['Father', 'Papá'], ['Sister', 'Hermana'], ['Brother', 'Hermano'],
        ['Grandmother', 'Abuela'], ['Grandfather', 'Abuelo'], ['Baby', 'Bebé'], ['Friend', 'Amigo'],
      ],
    },
    {
      cat: 'cuerpo',
      diff: 3,
      pairs: [
        ['Head', 'Cabeza'], ['Eyes', 'Ojos'], ['Ears', 'Orejas'], ['Nose', 'Nariz'],
        ['Mouth', 'Boca'], ['Hands', 'Manos'], ['Feet', 'Pies'], ['Arms', 'Brazos'],
        ['Legs', 'Piernas'], ['Heart', 'Corazón'],
      ],
    },
    {
      cat: 'frutas_comida',
      diff: 3,
      pairs: [
        ['Apple', 'Manzana'], ['Banana', 'Banano'], ['Orange', 'Naranja'], ['Water', 'Agua'],
        ['Milk', 'Leche'], ['Bread', 'Pan'], ['Egg', 'Huevo'], ['Cheese', 'Queso'],
        ['Juice', 'Jugo'], ['Rice', 'Arroz'],
      ],
    },
    {
      cat: 'escuela_casa',
      diff: 3,
      pairs: [
        ['Book', 'Libro'], ['Pencil', 'Lápiz'], ['Chair', 'Silla'], ['Table', 'Mesa'],
        ['House', 'Casa'], ['School', 'Escuela'], ['Door', 'Puerta'], ['Window', 'Ventana'],
      ],
    },
    {
      cat: 'numeros_11_20',
      diff: 4,
      pairs: [
        ['Eleven', 'Once (11)'], ['Twelve', 'Doce (12)'], ['Thirteen', 'Trece (13)'],
        ['Fourteen', 'Catorce (14)'], ['Fifteen', 'Quince (15)'], ['Sixteen', 'Dieciséis (16)'],
        ['Seventeen', 'Diecisiete (17)'], ['Eighteen', 'Dieciocho (18)'], ['Nineteen', 'Diecinueve (19)'],
        ['Twenty', 'Veinte (20)'],
      ],
    },
    {
      cat: 'clima_acciones',
      diff: 4,
      pairs: [
        ['Sunny', 'Soleado'], ['Rainy', 'Lluvioso'], ['Cloudy', 'Nublado'], ['Windy', 'Ventoso'],
        ['Run', 'Correr'], ['Jump', 'Saltar'], ['Read', 'Leer'], ['Sing', 'Cantando / Cantar'],
        ['Play', 'Jugar'], ['Sleep', 'Dormir'],
      ],
    },
  ];

  // Forward EN -> ES and select reverse ES -> EN for rich mastery!
  for (const group of vocab) {
    const esPool = group.pairs.map((p) => p[1]);
    const enPool = group.pairs.map((p) => p[0]);
    for (let i = 0; i < group.pairs.length; i++) {
      const [en, es] = group.pairs[i];
      list.push({
        id: makeId('ingles', group.diff, idx++),
        worldId: 'ingles',
        difficulty: group.diff,
        type: 'multiple_choice',
        prompt: `¿Qué significa en español la palabra "${en}"?`,
        options: makeUniqueTextOptions(es, seededShuffle(esPool.filter((x) => x !== es), idx * 17), idx * 17),
        correctAnswer: es,
        hint: `Es una palabra del grupo de ${group.cat.replace(/_/g, ' ')}.`,
        explanation: `¡Very good! "${en}" significa "${es}".`,
        skillTag: `en_${group.cat}`,
        curriculumRef: { co: co(group.diff <= 2 ? 1 : 2, group.cat), mx: mx(group.cat) },
        companion: 'tuca',
      });
      if (i < 4) {
        const revDiff = Math.min(5, group.diff + 1) as DifficultyLevel;
        list.push({
          id: makeId('ingles', revDiff, idx++),
          worldId: 'ingles',
          difficulty: revDiff,
          type: 'multiple_choice',
          prompt: `¿Cómo se dice "${es}" en inglés?`,
          options: makeUniqueTextOptions(en, seededShuffle(enPool.filter((x) => x !== en), idx * 23), idx * 23),
          correctAnswer: en,
          hint: `Recuerda cómo lo pronuncia Tuca en el puerto.`,
          explanation: `En inglés, "${es}" se dice "${en}".`,
          skillTag: `en_${group.cat}`,
          curriculumRef: { co: co(2, group.cat), mx: mx(group.cat) },
          companion: 'tuca',
        });
      }
    }
  }

  // LEVEL 5: Frases cortas y diálogo en inglés
  const sentences: [string, string, string[]][] = [
    ['I am seven years old.', 'Tengo siete años.', ['Soy un árbol verde.', 'Me gusta el lunes.', 'Tengo una mesa.']],
    ['My favorite color is green.', 'Mi color favorito es el verde.', ['Mi perro es grande.', 'Quiero agua fría.', 'Hoy es martes.']],
    ['Good afternoon, friend!', '¡Buenas tardes, amigo!', ['¡Buenas noches, oso!', '¡Dame un lápiz!', '¡Adiós, escuela!']],
    ['The cat is on the chair.', 'El gato está sobre la silla.', ['El perro está en el mar.', 'El gato lee un libro.', 'La silla es roja.']],
    ['I like apples and bananas.', 'Me gustan las manzanas y los bananos.', ['No me gusta cantar.', 'Tengo dos zapatos.', 'Es un día soleado.']],
    ['What is your name?', '¿Cómo te llamas?', ['¿Cuántos años tienes?', '¿Qué hora es?', '¿Dónde vives?']],
    ['Open your book, please.', 'Abre tu libro, por favor.', ['Cierra la puerta.', 'Salta muy alto.', 'Dibuja una estrella.']],
    ['It is sunny today.', 'Hoy está soleado.', ['Hoy está lloviendo.', 'Es de noche.', 'Hace mucho frío.']],
    ['I love my family.', 'Amo a mi familia.', ['Veo una montaña.', 'Tengo un globo.', 'Corro en el parque.']],
    ['This is a big blue bird.', 'Este es un pájaro azul grande.', ['Ese es un pez rojo.', 'Aquí hay dos flores.', 'Me gusta dormir.']],
    ['Can I have water, please?', '¿Me das agua, por favor?', ['¿Dónde está mi mochila?', '¡Feliz cumpleaños!', 'Es hora de jugar.']],
    ['Let us play together.', 'Juguemos juntos.', ['Vamos a dormir.', 'Guarda la silla.', 'Mira el reloj.']],
  ];
  for (const [en, es, dists] of sentences) {
    list.push({
      id: makeId('ingles', 5, idx++),
      worldId: 'ingles',
      difficulty: 5,
      type: 'multiple_choice',
      prompt: `Lee la frase de Tuca: "${en}" ¿Qué significa?`,
      options: makeUniqueTextOptions(es, dists, idx * 31),
      correctAnswer: es,
      hint: `Identifica una o dos palabras clave que ya conoces dentro de la oración.`,
      explanation: `¡Awesome! "${en}" significa "${es}".`,
      skillTag: 'en_frases',
      curriculumRef: { co: co(2, 'Oraciones simples'), mx: mx('Expresiones cotidianas') },
      companion: 'tuca',
    });
  }

  return list;
}
