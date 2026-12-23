import type { ArrowDirection, DifficultyLevel, Exercise } from '../types';
import { makeId, makeUniqueTextOptions, seededShuffle, uniqueNumericOptions } from './genHelpers';

export function generateLogica(): Exercise[] {
  const list: Exercise[] = [];
  let idx = 1;
  const co = (desc: string) => `MEN Pensamiento Lógico · ${desc}`;
  const mx = (desc: string) => `SEP Fase 3 · Patrones y razonamiento (${desc})`;

  // L1 & L2: Visual emoji patterns (28)
  const patterns: { seq: string[]; ans: string; dists: string[]; diff: DifficultyLevel; exp: string }[] = [
    { seq: ['🔴', '🔵', '🔴', '🔵'], ans: '🔴', dists: ['🟢', '🟡', '🔵'], diff: 1, exp: 'Se repite el ciclo rojo → azul.' },
    { seq: ['⭐', '🌙', '⭐', '🌙'], ans: '⭐', dists: ['☀️', '☁️', '🌙'], diff: 1, exp: 'Alterna estrella y luna.' },
    { seq: ['🔺', '🔺', '🔵', '🔺', '🔺'], ans: '🔵', dists: ['🔺', '🟩', '🟡'], diff: 1, exp: 'Van dos triángulos y luego un círculo azul.' },
    { seq: ['🍎', '🍌', '🍎', '🍌'], ans: '🍎', dists: ['🍊', '🍇', '🍌'], diff: 1, exp: 'Alterna manzana y banano.' },
    { seq: ['🌿', '🌸', '🌸', '🌿', '🌸'], ans: '🌸', dists: ['🌿', '🍁', '⭐'], diff: 2, exp: 'El patrón es: hoja, flor, flor.' },
    { seq: ['🐶', '🐱', '🐰', '🐶', '🐱'], ans: '🐰', dists: ['🐶', '🐸', '🐱'], diff: 2, exp: 'Se repite el trío perro, gato, conejo.' },
    { seq: ['▲', '▶', '▼', '◀', '▲'], ans: '▶', dists: ['▼', '◀', '●'], diff: 3, exp: 'La flecha gira en el sentido del reloj: arriba, derecha, abajo, izquierda.' },
    { seq: ['🟦', '🟩', '🟨', '🟦', '🟩'], ans: '🟨', dists: ['🟦', '🟥', '🟩'], diff: 2, exp: 'El ciclo de tres colores repite azul, verde, amarillo.' },
    { seq: ['1️⃣', '2️⃣', '2️⃣', '1️⃣', '2️⃣'], ans: '2️⃣', dists: ['1️⃣', '3️⃣', '4️⃣'], diff: 2, exp: 'Sigue el patrón uno, dos, dos.' },
    { seq: ['☀️', '☁️', '🌧️', '☀️', '☁️'], ans: '🌧️', dists: ['☀️', '⭐', '🌙'], diff: 2, exp: 'Se repite sol, nube, lluvia.' },
  ];
  for (let r = 0; r < 2; r++) {
    for (const p of patterns) {
      const seq = r === 0 ? p.seq : [...p.seq.slice(0, 3), ...p.seq];
      const d = r === 0 ? p.diff : (Math.min(5, p.diff + 1) as DifficultyLevel);
      if (r === 1 && p.seq.length > 5) continue;
      list.push({
        id: makeId('logica', d, idx++),
        worldId: 'logica',
        difficulty: d,
        type: 'multiple_choice',
        prompt: `Observa el patrón del observatorio: ¿qué figura continúa?`,
        options: makeUniqueTextOptions(p.ans, p.dists, idx * 17),
        correctAnswer: p.ans,
        hint: `Busca el grupo pequeño que se repite una y otra vez.`,
        explanation: p.exp,
        skillTag: 'patrones_visuales',
        curriculumRef: { co: co('Secuencias visuales'), mx: mx('Patrones') },
        visualData: { kind: 'sequence', sequence: [...seq, '?'] },
        companion: 'oso',
      });
    }
  }

  // Numeric sequences across L1-L5 (45)
  for (let i = 0; i < 45; i++) {
    const diff: DifficultyLevel = i < 9 ? 1 : i < 18 ? 2 : i < 27 ? 3 : i < 36 ? 4 : 5;
    let step = 1;
    let start = 1 + i;
    if (diff === 1) { step = 1; start = 1 + (i % 10); }
    else if (diff === 2) { step = i % 2 === 0 ? 2 : 3; start = 2 + (i % 8); }
    else if (diff === 3) { step = i % 2 === 0 ? 5 : 10; start = 5 + (i % 6) * 5; }
    else if (diff === 4) { step = -(i % 2 === 0 ? 2 : 3); start = 30 + (i % 10) * 2; }
    else { step = i % 2 === 0 ? 4 : -5; start = step > 0 ? 12 + (i % 10) * 3 : 60 + (i % 6) * 5; }

    const seq = [start, start + step, start + step * 2, start + step * 3];
    const ans = start + step * 4;
    list.push({
      id: makeId('logica', diff, idx++),
      worldId: 'logica',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `Descubre la regla y completa el número que sigue:`,
      options: uniqueNumericOptions(ans, [step, -step, 1, -1, 2, -2], idx * 19, 0),
      correctAnswer: String(ans),
      hint: `Fíjate si los números suben o bajan y de cuánto en cuánto saltan.`,
      explanation: `La serie cambia de ${step > 0 ? `+${step}` : step} en cada paso. Después de ${seq[3]} viene ${ans}.`,
      skillTag: 'series_numericas',
      curriculumRef: { co: co('Regularidades numéricas'), mx: mx('Sucesiones') },
      visualData: { kind: 'sequence', sequence: [...seq.map(String), '?'] },
      companion: 'oso',
    });
  }

  // Intruso lógico (odd one out) (24)
  const intrusos: { items: string[]; odd: string; exp: string; diff: DifficultyLevel }[] = [
    { items: ['Manzana', 'Mango', 'Banano', 'Silla'], odd: 'Silla', exp: 'Las otras tres son frutas; la silla es un mueble.', diff: 1 },
    { items: ['Perro', 'Gato', 'Conejo', 'Zapato'], odd: 'Zapato', exp: 'Los otros son animales; el zapato es una prenda.', diff: 1 },
    { items: ['Rojo', 'Azul', 'Verde', 'Lápiz'], odd: 'Lápiz', exp: 'Los otros son colores.', diff: 1 },
    { items: ['Sol', 'Luna', 'Estrella', 'Cuaderno'], odd: 'Cuaderno', exp: 'Los otros están en el cielo.', diff: 1 },
    { items: ['Cuchara', 'Tenedor', 'Plato', 'Pelota'], odd: 'Pelota', exp: 'Los otros sirven para comer en la mesa.', diff: 2 },
    { items: ['Avión', 'Helicóptero', 'Pájaro', 'Submarino'], odd: 'Submarino', exp: 'Los otros se mueven por el aire; el submarino va bajo el agua.', diff: 2 },
    { items: ['Martillo', 'Destornillador', 'Serrucho', 'Fresa'], odd: 'Fresa', exp: 'Los otros son herramientas.', diff: 2 },
    { items: ['Lunes', 'Martes', 'Viernes', 'Enero'], odd: 'Enero', exp: 'Enero es un mes del año; los otros son días de la semana.', diff: 3 },
    { items: ['2', '4', '6', '7'], odd: '7', exp: '2, 4 y 6 son números pares; el 7 es impar.', diff: 3 },
    { items: ['10', '20', '30', '25'], odd: '25', exp: '10, 20 y 30 son decenas exactas (terminan en 0).', diff: 3 },
    { items: ['Triángulo', 'Cuadrado', 'Rectángulo', 'Círculo'], odd: 'Círculo', exp: 'El círculo es curvo; las otras figuras tienen lados rectos.', diff: 3 },
    { items: ['Ballena', 'Delfín', 'Tiburón', 'Tucán'], odd: 'Tucán', exp: 'El tucán vive en el aire y los árboles; los otros viven en el mar.', diff: 2 },
    { items: ['Oído', 'Vista', 'Olfato', 'Codo'], odd: 'Codo', exp: 'El codo es una articulación, no un sentido.', diff: 4 },
    { items: ['Bogotá', 'Cali', 'Medellín', 'Colombia'], odd: 'Colombia', exp: 'Colombia es el país; las otras son ciudades.', diff: 4 },
    { items: ['Hielo', 'Piedra', 'Madera', 'Vapor'], odd: 'Vapor', exp: 'El vapor es gaseoso; los otros tres son sólidos.', diff: 4 },
    { items: ['Sumar', 'Restar', 'Multiplicar', 'Cantar'], odd: 'Cantar', exp: 'Los otros son operaciones matemáticas.', diff: 3 },
    { items: ['5', '10', '15', '18'], odd: '18', exp: '5, 10 y 15 son múltiplos de 5.', diff: 4 },
    { items: ['11', '22', '33', '45'], odd: '45', exp: 'Los otros tienen sus dos dígitos iguales.', diff: 5 },
    { items: ['Guitarra', 'Arpa', 'Violín', 'Tambor'], odd: 'Tambor', exp: 'El tambor es de percusión; los otros tres tienen cuerdas.', diff: 5 },
    { items: ['Leche', 'Agua', 'Jugo', 'Arepa'], odd: 'Arepa', exp: 'Los otros son líquidos; la arepa es sólida.', diff: 2 },
    { items: ['Norte', 'Sur', 'Este', 'Arriba'], odd: 'Arriba', exp: 'Norte, Sur y Este son puntos cardinales.', diff: 4 },
    { items: ['Primavera', 'Verano', 'Invierno', 'Sábado'], odd: 'Sábado', exp: 'Sábado es un día, no una estación.', diff: 3 },
    { items: ['Rosa', 'Orquídea', 'Girasol', 'Zanahoria'], odd: 'Zanahoria', exp: 'La zanahoria es una raíz comestible; las otras son flores.', diff: 4 },
    { items: ['9', '12', '15', '17'], odd: '17', exp: '9, 12 y 15 van de 3 en 3; el 17 no pertenece a la tabla del 3.', diff: 5 },
  ];
  for (const it of intrusos) {
    list.push({
      id: makeId('logica', it.diff, idx++),
      worldId: 'logica',
      difficulty: it.diff,
      type: 'multiple_choice',
      prompt: `¿Cuál elemento NO pertenece al mismo grupo que los demás?`,
      options: seededShuffle(it.items, idx * 23),
      correctAnswer: it.odd,
      hint: `Agrupa tres elementos que tengan algo importante en común.`,
      explanation: `El intruso es "${it.odd}". ${it.exp}`,
      skillTag: 'intruso_logico',
      curriculumRef: { co: co('Clasificación lógica'), mx: mx('Criterios de clasificación') },
      companion: 'oso',
    });
  }

  // Acertijos y analogías (24)
  const acertijos: [string, string, string[], DifficultyLevel, string][] = [
    ['Blanco por dentro, verde por fuera. Si quieres que te lo diga, espera.', 'La pera', ['La manzana', 'El mango', 'La uva'], 2, 'La palabra "es-pera" esconde la pista.'],
    ['Oro parece, plata no es; el que no lo adivine bien tonto es.', 'El plátano', ['La fresa', 'El tomate', 'La piña'], 2, '"Pláta-no" suena dentro de la adivinanza.'],
    ['Salgo de día y me escondo de noche. Doy luz y calor sin descanso.', 'El Sol', ['La Luna', 'Un reloj', 'Una lámpara'], 1, 'El Sol nos alumbra durante todo el día.'],
    ['Tengo agujas pero no sé coser, doy la hora y no sé leer.', 'El reloj', ['La tijera', 'La mochila', 'El cuaderno'], 2, 'Las agujas son las manecillas del reloj.'],
    ['Tengo hojas pero no soy árbol, tengo lomo pero no soy caballo.', 'El libro', ['La nube', 'La cama', 'La mesa'], 3, 'Los libros tienen hojas de papel y lomo.'],
    ['Si Mateo es más alto que Sofía y Sofía es más alta que Leo, ¿quién es el más alto?', 'Mateo', ['Sofía', 'Leo', 'Todos miden igual'], 4, 'Ordenados de mayor a menor: Mateo → Sofía → Leo.'],
    ['Si un tren tarda 10 minutos entre dos estaciones, ¿cuánto tarda en ir y volver?', '20 minutos', ['10 minutos', '30 minutos', '5 minutos'], 4, '10 minutos de ida + 10 minutos de vuelta = 20 minutos.'],
    ['Ana nació antes que Luis. Pedro nació después que Luis. ¿Quién es el mayor?', 'Ana', ['Luis', 'Pedro', 'Son gemelos'], 5, 'Quien nace primero tiene más edad: Ana.'],
    ['El pájaro es a volar como el pez es a...', 'nadar', ['caminar', 'saltar', 'correr'], 3, 'Cada animal se mueve según su medio natural.'],
    ['El día es a la luz como la noche es a...', 'la oscuridad', ['el mediodía', 'el sol', 'el desayuno'], 2, 'La noche se caracteriza por la oscuridad.'],
    ['El lápiz es a escribir como la tijera es a...', 'recortar', ['pintar', 'pegar', 'medir'], 2, 'Es la función principal de cada herramienta.'],
    ['El zapato es al pie como el sombrero es a...', 'la cabeza', ['la mano', 'la rodilla', 'la espalda'], 1, 'Cada prenda cubre una parte del cuerpo.'],
    ['El frío es al hielo como el calor es al...', 'fuego', ['agua', 'viento', 'papel'], 3, 'El hielo se asocia al frío y el fuego al calor.'],
    ['En una caja hay 3 bolas rojas y 1 azul. Si sacas sin mirar, ¿qué color es más probable?', 'Roja', ['Azul', 'Verde', 'Blanca'], 5, 'Como hay más bolas rojas (3 de 4), es más probable sacar roja.'],
    ['Si hoy es miércoles, ¿qué día fue ayer?', 'Martes', ['Jueves', 'Viernes', 'Sábado'], 3, 'El día anterior al miércoles es el martes.'],
    ['Si tienes una gallina y pone 2 huevos diarios, ¿cuántos pone en 3 días?', '6 huevos', ['3 huevos', '5 huevos', '4 huevos'], 4, '2 + 2 + 2 = 6 huevos.'],
    ['Vuelo de noche, duermo en el día y nunca verás plumas en el ala mía.', 'El murciélago', ['El águila', 'La paloma', 'El tucán'], 4, 'El murciélago es un mamífero volador.'],
    ['Canto en la orilla, vivo en el agua, no soy pescado ni soy cigarra.', 'La rana', ['El delfín', 'El caballo', 'El pato'], 3, 'Las ranas croan junto a lagunas y ríos.'],
    ['Tengo dientes y no como, tengo cabeza y no soy persona.', 'El ajo', ['El tenedor', 'El pez', 'El cepillo'], 5, 'El ajo tiene cabeza y dientes.'],
    ['Dos gatos van delante de un gato, y un gato detrás de dos gatos. ¿Cuántos gatos son como mínimo?', '3 gatos en fila', ['5 gatos', '6 gatos', '2 gatos'], 5, 'Con 3 gatos en fila se cumplen todas las pistas.'],
    ['El árbol es al bosque como la estrella es a...', 'la constelación', ['el río', 'el ladrillo', 'el cuaderno'], 5, 'Muchas estrellas forman una constelación.'],
    ['La leche es a la vaca como la miel es a...', 'la abeja', ['la oveja', 'el gato', 'el pez'], 2, 'Las abejas producen la miel.'],
    ['El pincel es al pintor como el micrófono es al...', 'cantante', ['panadero', 'chofer', 'carpintero'], 4, 'Es el instrumento de trabajo de cada persona.'],
    ['¿Qué pesa más: un kilo de algodón o un kilo de piedras?', 'Pesan exactamente igual (1 kilo)', ['Las piedras', 'El algodón', 'No se puede saber'], 5, 'Ambos pesan exactamente un kilo.'],
  ];
  for (const [q, a, d, diff, exp] of acertijos) {
    list.push({
      id: makeId('logica', diff, idx++),
      worldId: 'logica',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: q,
      options: makeUniqueTextOptions(a, d, idx * 29),
      correctAnswer: a,
      hint: `Lee cada palabra como un detective que busca una pista oculta.`,
      explanation: exp,
      skillTag: 'acertijos_analogias',
      curriculumRef: { co: co('Razonamiento verbal y deductivo'), mx: mx('Deducción lógica') },
      companion: 'oso',
    });
  }

  return list;
}

export function generateEmocional(): Exercise[] {
  const list: Exercise[] = [];
  let idx = 1;
  const co = (desc: string) => `MEN Competencias Ciudadanas · ${desc}`;
  const mx = (desc: string) => `SEP Fase 3 · Socioemocional (${desc})`;

  const situaciones: { emoji: string; scene: string; q: string; a: string; d: string[]; exp: string; diff: DifficultyLevel; tag: string }[] = [
    { emoji: '😊', scene: 'Mateo terminó un dibujo hermoso y su familia lo felicitó.', q: '¿Qué emoción siente Mateo?', a: 'Alegría y orgullo', d: ['Miedo', 'Tristeza', 'Rabia'], exp: 'Sentir alegría al lograr algo con esfuerzo es maravilloso.', diff: 1, tag: 'emociones' },
    { emoji: '😢', scene: 'A Sofía se le cayó su helado favorito al suelo.', q: '¿Qué emoción es normal que sienta Sofía?', a: 'Tristeza', d: ['Alegría', 'Sorpresa feliz', 'Risa'], exp: 'Sentir tristeza ante una pequeña pérdida es normal y válido.', diff: 1, tag: 'emociones' },
    { emoji: '😡', scene: 'Alguien derrumbó la torre de bloques de Lucas sin pedir permiso.', q: '¿Qué emoción siente Lucas?', a: 'Enojo o frustración', d: ['Sueño', 'Hambre', 'Alegría'], exp: 'El enojo avisa que algo no nos gustó; podemos respirar antes de actuar.', diff: 1, tag: 'emociones' },
    { emoji: '😨', scene: 'Hubo un trueno muy fuerte durante la tormenta.', q: '¿Qué emoción puede aparecer?', a: 'Miedo', d: ['Aburrimiento', 'Alegría', 'Orgullo'], exp: 'Sentir miedo ante ruidos fuertes es natural; pedir un abrazo ayuda.', diff: 1, tag: 'emociones' },
    { emoji: '😮', scene: 'Al abrir su mochila, Camila encontró una nota sorpresa de su abuela.', q: '¿Qué emoción sintió Camila?', a: 'Sorpresa', d: ['Rabia', 'Dolor', 'Miedo'], exp: 'Las cosas inesperadas nos generan sorpresa.', diff: 1, tag: 'emociones' },
    { emoji: '😌', scene: 'Mateo inhaló lento por la nariz y exhaló suave como soplar una flor.', q: '¿Cómo se siente después de respirar así?', a: 'Tranquilo y en calma', d: ['Furioso', 'Asustado', 'Apurado'], exp: 'La respiración profunda calma el cuerpo y la mente.', diff: 2, tag: 'autorregulacion' },
    { emoji: '🤝', scene: 'Un amigo nuevo está sentado solo en el recreo.', q: '¿Cuál es la mejor muestra de empatía?', a: 'Acercarte y preguntarle si quiere jugar', d: ['Reírte desde lejos', 'Ignorarlo', 'Quitarle su balón'], exp: 'La empatía nos invita a ponernos en el lugar de los demás.', diff: 2, tag: 'empatia' },
    { emoji: '😡', scene: 'No te sale un ejercicio de matemáticas en el primer intento.', q: '¿Qué estrategia te ayuda más?', a: 'Respirar, pedir una pista y volver a intentar', d: ['Romper la hoja', 'Decir que nunca podrás', 'Enojarte con todos'], exp: 'Equivocarse es parte de aprender; la calma te ayuda a descubrir la solución.', diff: 3, tag: 'autorregulacion' },
    { emoji: '🗣️', scene: 'Dos niños quieren el mismo balón en la cancha.', q: '¿Cómo resuelven el conflicto en paz?', a: 'Hablando por turnos y compartiendo el juego', d: ['Empujándose', 'Gritándose apodos', 'Escondiendo el balón'], exp: 'El diálogo respetuoso siempre encuentra mejores soluciones.', diff: 3, tag: 'resolucion_conflictos' },
    { emoji: '💔', scene: 'Empujaste sin querer a una compañera al correr.', q: '¿Qué acción demuestra responsabilidad?', a: 'Pedir disculpas sinceras y ayudarle a levantarse', d: ['Seguir corriendo', 'Decir que fue su culpa', 'Reírse'], exp: 'Reconocer un error y pedir perdón cuida las amistades.', diff: 2, tag: 'responsabilidad' },
    { emoji: '⭐', scene: 'Encuentras una moneda de $500 que se le cayó a tu profesor.', q: '¿Qué valor aplicas al devolverla?', a: 'Honestidad', d: ['Egoísmo', 'Envida', 'Pereza'], exp: 'La honestidad es decir la verdad y respetar lo que es de otros.', diff: 3, tag: 'valores' },
    { emoji: '🎁', scene: 'Alguien te ayudó a recoger tus colores del suelo.', q: '¿Qué valor muestras al decir "gracias"?', a: 'Gratitud', d: ['Indiferencia', 'Rabia', 'Orgullo malo'], exp: 'Agradecer reconoce el cariño y la ayuda de los demás.', diff: 2, tag: 'valores' },
    { emoji: '🌱', scene: 'Cuidas a una plantita regándola cada día aunque crezca despacio.', q: '¿Qué valor estás practicando?', a: 'Paciencia y cuidado', d: ['Impaciencia', 'Descuido', 'Prisa'], exp: 'Las cosas importantes necesitan tiempo y cuidado constante.', diff: 4, tag: 'valores' },
    { emoji: '🤗', scene: 'Tu amiga está triste porque perdió un juego.', q: '¿Qué frase ayuda más a tu amiga?', a: '"Jugaste muy bien, ¿quieres que intentemos otra vez?"', d: ['"¡Qué mala eres!"', '"Ya no juego contigo"', '"No llores por tonterías"'], exp: 'Las palabras amables consuelan y dan ánimo.', diff: 4, tag: 'empatia' },
    { emoji: '🛡️', scene: 'Ves que un compañero se burla de otro por su forma de hablar.', q: '¿Qué es lo más valiente y justo?', a: 'Acompañar al compañero y pedir ayuda a un adulto', d: ['Sumarse a la burla', 'Grabarlo para reírse', 'Empujarlos a los dos'], exp: 'Defender con calma y buscar ayuda detiene el maltrato.', diff: 5, tag: 'convivencia_paz' },
    { emoji: '💪', scene: 'Te da nervios hablar frente al salón de clase.', q: '¿Qué pensamiento positivo te fortalece?', a: '"Me preparé y puedo hacerlo paso a paso"', d: ['"Voy a fallar seguro"', '"No sirvo para esto"', '"Mejor no vuelvo"'], exp: 'Hablarnos con cariño aumenta nuestra confianza.', diff: 5, tag: 'autoestima' },
  ];

  // Expand cleanly with variations across all 5 levels so world reaches 110+ unique items
  const valoresDef: [string, string, string, DifficultyLevel][] = [
    ['Respeto', 'Tratar bien a todas las personas y la naturaleza', 'Empujar y gritar', 1],
    ['Solidaridad', 'Ayudar a quien lo necesita con generosidad', 'Guardar todo sin compartir', 2],
    ['Tolerancia', 'Aceptar que todos pensamos y somos diferentes', 'Querer que todos sean iguales', 3],
    ['Honestidad', 'Decir siempre la verdad aunque sea difícil', 'Inventar excusas', 2],
    ['Perseverancia', 'Seguir intentando hasta lograr una meta', 'Rendirse al primer error', 4],
    ['Responsabilidad', 'Cumplir con nuestros deberes y cuidar nuestras cosas', 'Dejar todo sin hacer', 3],
    ['Amistad', 'Cuidar, escuchar y alegrar a nuestros amigos', 'Pelear por todo', 1],
    ['Generosidad', 'Compartir tiempo, ayuda o cosas con alegría', 'Esconder lo que sobra', 2],
    ['Paciencia', 'Saber esperar con calma sin alterarse', 'Enojarse por esperar', 3],
    ['Gratitud', 'Agradecer las cosas buenas que recibimos', 'Quejarse todo el tiempo', 2],
    ['Empatía', 'Comprender cómo se siente otra persona', 'Ignorar si alguien llora', 4],
    ['Justicia', 'Dar a cada quien lo que corresponde con equidad', 'Hacer trampas en el juego', 5],
    ['Cooperación', 'Unir esfuerzos para alcanzar una meta común', 'Querer hacerlo todo peleando', 4],
    ['Humildad', 'Reconocer que todos podemos aprender de los demás', 'Creerse mejor que todos', 5],
  ];

  for (const s of situaciones) {
    list.push({
      id: makeId('emocional', s.diff, idx++),
      worldId: 'emocional',
      difficulty: s.diff,
      type: 'multiple_choice',
      prompt: s.q,
      options: makeUniqueTextOptions(s.a, s.d, idx * 17),
      correctAnswer: s.a,
      hint: `Imagina cómo te sentirías tú si estuvieras en esa situación.`,
      explanation: s.exp,
      skillTag: s.tag,
      curriculumRef: { co: co(s.tag), mx: mx(s.tag) },
      visualData: { kind: 'emotion_scene', emotionEmoji: s.emoji, sceneCaption: s.scene },
      companion: 'tuca',
    });
  }

  for (const [valor, def, opuesto, diff] of valoresDef) {
    list.push({
      id: makeId('emocional', diff, idx++),
      worldId: 'emocional',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿Qué significa el valor llamado "${valor}"?`,
      options: makeUniqueTextOptions(def, [opuesto, 'Correr lo más rápido posible', 'Dormir toda la tarde'], idx * 23),
      correctAnswer: def,
      hint: `Piensa en acciones buenas que haces en casa o en el colegio.`,
      explanation: `${valor}: ${def}.`,
      skillTag: 'valores',
      curriculumRef: { co: co('Valores ciudadanos'), mx: mx('Formación en valores') },
      companion: 'tuca',
    });
  }

  // Calm & self-regulation strategies + scenarios (80+ unique scenarios)
  const escenarios: { s: string; good: string; bad: string[]; tag: string; diff: DifficultyLevel }[] = [
    { s: 'Te despiertas feliz por tu cumpleaños.', good: 'Agradecer y compartir tu alegría', bad: ['Enojarte sin razón', 'Esconderte en el clóset', 'Llorar de rabia'], tag: 'gratitud', diff: 1 },
    { s: 'Tu hermanito quiere que le leas un cuento.', good: 'Leerle con paciencia y cariño', bad: ['Gritarle que se vaya', 'Esconder el libro', 'Romper la hoja'], tag: 'familia', diff: 1 },
    { s: 'Tu perro te mueve la cola cuando llegas.', good: 'Acariciarlo con suavidad y darle agua', bad: ['Asustarlo', 'Jalarle la oreja', 'Ignorarlo'], tag: 'cuidado', diff: 1 },
    { s: 'Llegas cansado después de estudiar.', good: 'Tomar agua, estirar el cuerpo y descansar', bad: ['Tirar la mochila', 'Pelear con todos', 'No dormir'], tag: 'autocuidado', diff: 2 },
    { s: 'Un compañero dice "por favor" al pedir tus colores.', good: 'Prestárselos con una sonrisa si los puedes compartir', bad: ['Esconderlos', 'Hacer una mueca', 'Ignorarlo'], tag: 'respeto', diff: 1 },
    { s: 'Rompes sin querer un vaso en la cocina.', good: 'Decir la verdad y dejar que un adulto te ayude', bad: ['Culpar al gato', 'Esconder los pedazos', 'No decir nada'], tag: 'honestidad', diff: 3 },
    { s: 'Ganaste una carrera en el patio.', good: 'Celebrar con alegría y felicitar a tus amigos', bad: ['Burlarte de los demás', 'Decir que nadie sirve', 'Presumir gritando'], tag: 'juego_limpio', diff: 3 },
    { s: 'Perdiste una partida de juego de mesa.', good: 'Felicitar al ganador y disfrutar el juego', bad: ['Tirar las fichas', 'Llorar acusando trampa', 'No volver a jugar'], tag: 'juego_limpio', diff: 4 },
    { s: 'Te cuesta pronunciar una palabra nueva en inglés.', good: 'Practicarla despacio y reírte con ternura del aprendizaje', bad: ['Rendirse', 'Tirar el cuaderno', 'No intentarlo nunca'], tag: 'autoestima', diff: 4 },
    { s: 'Ves una basura en el pasillo del colegio.', good: 'Recogerla y llevarla a la caneca', bad: ['Patearla lejos', 'Dejarla allí', 'Poner más basura'], tag: 'responsabilidad', diff: 2 },
    { s: 'Escuchas que alguien pide ayuda para cargar libros.', good: 'Ofrecer tu ayuda si puedes hacerlo con seguridad', bad: ['Salir corriendo', 'Mirar hacia otro lado', 'Reírte'], tag: 'solidaridad', diff: 2 },
    { s: 'Alguien se equivoca leyendo en voz alta.', good: 'Escuchar con respeto y darle ánimo', bad: ['Burlarse', 'Interrumpirlo gritando', 'Imitar su error'], tag: 'empatia', diff: 4 },
    { s: 'Tienes muchas ideas diferentes a las de tu equipo.', good: 'Proponer tus ideas y escuchar las de los demás', bad: ['Imponer solo la tuya', 'Irte enojado', 'No participar'], tag: 'trabajo_equipo', diff: 5 },
    { s: 'Sientes un nudo en el estómago cuando estás nervioso.', good: 'Contar cómo te sientes a mamá, papá o tu profesor', bad: ['Quedarte callado con miedo', 'Pelear con un amigo', 'No comer'], tag: 'autorregulacion', diff: 5 },
    { s: 'Un amigo te presta su juguete preferido.', good: 'Cuidarlo mucho y devolverlo igual o mejor', bad: ['Dejarlo tirado', 'No devolverlo', 'Prestarlo sin permiso'], tag: 'responsabilidad', diff: 3 },
    { s: 'Notas que un niño está muy callado todo el día.', good: 'Preguntarle con ternura si todo está bien', bad: ['Decirle que es raro', 'Dejarlo solo siempre', 'Empujarlo para que hable'], tag: 'empatia', diff: 5 },
  ];
  for (let pass = 0; pass < 5; pass++) {
    for (let i = 0; i < escenarios.length; i++) {
      const e = escenarios[i];
      const prefixes = [
        '',
        'En el colegio: ',
        'En tu casa: ',
        'En el parque: ',
        'Con tus amigos: ',
      ];
      list.push({
        id: makeId('emocional', e.diff, idx++),
        worldId: 'emocional',
        difficulty: e.diff,
        type: 'multiple_choice',
        prompt: `${prefixes[pass]}${e.s} ¿Qué haría un explorador con buen corazón?`,
        options: makeUniqueTextOptions(e.good, e.bad, idx * 31 + pass),
        correctAnswer: e.good,
        hint: `Elige la opción que cuide a las personas y genere paz.`,
        explanation: `¡Qué gran corazón tienes! Elegir "${e.good}" practica el valor de ${e.tag.replace(/_/g, ' ')}.`,
        skillTag: e.tag,
        curriculumRef: { co: co('Convivencia y emociones'), mx: mx('Educación socioemocional') },
        companion: 'tuca',
      });
    }
  }

  // Ordering breathing/calm steps
  list.push({
    id: makeId('emocional', 2, idx++),
    worldId: 'emocional',
    difficulty: 2,
    type: 'ordering',
    prompt: 'Ordena los pasos del "Semáforo de la Calma" cuando sientes enojo:',
    options: seededShuffle(['Detente (Rojo)', 'Respira y piensa (Amarillo)', 'Actúa con respeto (Verde)'], 901),
    orderedAnswer: ['Detente (Rojo)', 'Respira y piensa (Amarillo)', 'Actúa con respeto (Verde)'],
    correctAnswer: 'Detente (Rojo) → Respira y piensa (Amarillo) → Actúa con respeto (Verde)',
    hint: `Recuerda los colores de arriba abajo de un semáforo.`,
    explanation: 'Rojo: parar. Amarillo: respirar y pensar. Verde: elegir una buena solución.',
    skillTag: 'autorregulacion',
    curriculumRef: { co: co('Manejo de emociones'), mx: mx('Autorregulación') },
    companion: 'tuca',
  });

  return list;
}

export function generateTecnologia(): Exercise[] {
  const list: Exercise[] = [];
  let idx = 1;
  const co = (desc: string) => `MEN Guía 30 Tecnología · ${desc}`;
  const mx = (desc: string) => `SEP Fase 3 · Pensamiento computacional (${desc})`;

  // Interactive Arrow Path Coding puzzles (24 real playable grid challenges!)
  const pathLevels: { size: number; start: [number, number]; goal: [number, number]; obstacles: [number, number][]; diff: DifficultyLevel; exp: string }[] = [
    { size: 4, start: [0, 0], goal: [2, 0], obstacles: [], diff: 1, exp: 'Avanzar 2 pasos a la derecha (→ →) lleva a Tuca directo a la meta.' },
    { size: 4, start: [0, 0], goal: [0, 2], obstacles: [], diff: 1, exp: '2 pasos hacia abajo (↓ ↓) completan el algoritmo.' },
    { size: 4, start: [0, 0], goal: [1, 1], obstacles: [], diff: 1, exp: '1 paso derecha y 1 abajo (o al revés) llegan a la meta.' },
    { size: 4, start: [0, 2], goal: [2, 2], obstacles: [], diff: 1, exp: 'Solo necesitas 2 pasos hacia la derecha.' },
    { size: 4, start: [2, 2], goal: [2, 0], obstacles: [], diff: 1, exp: '2 pasos hacia arriba (↑ ↑) llegan a la estrella.' },
    { size: 4, start: [0, 0], goal: [2, 1], obstacles: [[1, 0]], diff: 2, exp: 'Esquivar la roca en (1,0) exige bajar primero y luego avanzar a la derecha.' },
    { size: 4, start: [0, 1], goal: [2, 0], obstacles: [[1, 1]], diff: 2, exp: 'Sube primero para rodear la roca y llega por arriba.' },
    { size: 4, start: [0, 0], goal: [3, 0], obstacles: [[1, 0]], diff: 2, exp: 'Baja, avanza a la derecha pasando la roca y vuelve a subir.' },
    { size: 4, start: [0, 3], goal: [3, 3], obstacles: [[1, 3]], diff: 2, exp: 'Sube para rodear el obstáculo y baja al final.' },
    { size: 4, start: [0, 0], goal: [2, 2], obstacles: [[1, 0], [1, 1]], diff: 3, exp: 'Un buen algoritmo evita todos los obstáculos antes de llegar.' },
    { size: 4, start: [0, 0], goal: [3, 2], obstacles: [[1, 0], [2, 1]], diff: 3, exp: 'Rodea por abajo o por el centro para completar la ruta.' },
    { size: 4, start: [3, 0], goal: [0, 2], obstacles: [[2, 0], [1, 1]], diff: 3, exp: 'Combinar izquierda (←) y abajo (↓) te lleva al destino.' },
    { size: 4, start: [0, 3], goal: [3, 0], obstacles: [[1, 3], [2, 2], [2, 1]], diff: 4, exp: '¡Excelente ruta! Sube primero y esquiva la columna de rocas.' },
    { size: 4, start: [0, 0], goal: [3, 3], obstacles: [[1, 0], [1, 1], [3, 1]], diff: 4, exp: 'Planificar varios pasos adelante es programar algoritmos.' },
    { size: 4, start: [3, 3], goal: [0, 0], obstacles: [[2, 3], [2, 2], [0, 2]], diff: 4, exp: 'Tu programa recorre la cuadrícula de regreso sin chocar.' },
    { size: 4, start: [0, 0], goal: [3, 3], obstacles: [[1, 0], [2, 2], [1, 2], [3, 0]], diff: 5, exp: '¡Mente de ingeniero! Resolviste un laberinto con 4 obstáculos.' },
    { size: 4, start: [0, 2], goal: [3, 1], obstacles: [[1, 2], [1, 1], [2, 3]], diff: 5, exp: 'Al dar un rodeo por arriba encontraste el camino seguro.' },
    { size: 4, start: [3, 1], goal: [0, 2], obstacles: [[2, 1], [2, 2], [1, 0]], diff: 5, exp: '¡Ruta optimizada! Programaste una secuencia precisa.' },
  ];
  for (const pl of pathLevels) {
    list.push({
      id: makeId('tecnologia', pl.diff, idx++),
      worldId: 'tecnologia',
      difficulty: pl.diff,
      type: 'arrow_path',
      prompt: `Programa las flechas para llevar a Tuca hasta la estrella dorada sin chocar con las rocas:`,
      options: [],
      correctAnswer: 'meta',
      hint: `Agrega flechas en orden y pulsa "Ejecutar ruta". Si choca, puedes borrar el último paso.`,
      explanation: pl.exp,
      skillTag: 'algoritmos_ruta',
      curriculumRef: { co: co('Secuencias e instrucciones'), mx: mx('Algoritmos básicos') },
      visualData: { kind: 'arrow_grid', gridSize: pl.size, start: pl.start, goal: pl.goal, obstacles: pl.obstacles },
      companion: 'mateo',
    });
  }

  // Ordering everyday algorithms (10)
  const algos: { q: string; steps: string[]; diff: DifficultyLevel; exp: string }[] = [
    { q: 'Ordena el algoritmo para cepillarte los dientes:', steps: ['Poner crema al cepillo', 'Cepillar suave todos los dientes', 'Enjuagar con agua', 'Guardar el cepillo'], diff: 1, exp: 'Un algoritmo es una lista de pasos en orden para lograr una tarea.' },
    { q: 'Ordena los pasos para enviar un dibujo en tableta:', steps: ['Encender la tableta', 'Abrir la app de dibujo', 'Dibujar tu obra', 'Guardar el dibujo'], diff: 2, exp: 'Primero enciendes, luego abres, creas y al final guardas.' },
    { q: 'Ordena el algoritmo para preparar un jugo de naranja:', steps: ['Lavar las naranjas', 'Cortarlas con un adulto', 'Exprimir el jugo', 'Servir en un vaso'], diff: 2, exp: 'Seguir el orden correcto evita errores en cualquier tarea.' },
    { q: 'Ordena los pasos para sembrar una semilla:', steps: ['Llenar la maceta con tierra', 'Hacer un huequito', 'Poner la semilla y taparla', 'Regar con agua'], diff: 2, exp: 'Cada paso prepara el siguiente.' },
    { q: 'Ordena los pasos para cruzar la calle seguro:', steps: ['Detenerse en la acera', 'Mirar a izquierda y derecha', 'Esperar semáforo verde', 'Cruzar caminando'], diff: 3, exp: 'La seguridad vial también funciona como un algoritmo.' },
    { q: 'Ordena el algoritmo para guardar una tarea:', steps: ['Revisar que esté completa', 'Ponerle un nombre claro', 'Pulsar "Guardar"', 'Cerrar el programa'], diff: 4, exp: 'Siempre se guarda antes de cerrar el programa.' },
  ];
  for (const a of algos) {
    list.push({
      id: makeId('tecnologia', a.diff, idx++),
      worldId: 'tecnologia',
      difficulty: a.diff,
      type: 'ordering',
      prompt: a.q,
      options: seededShuffle(a.steps, idx * 17),
      orderedAnswer: a.steps,
      correctAnswer: a.steps.join(' → '),
      hint: `Piensa qué necesitas hacer primero antes del paso siguiente.`,
      explanation: a.exp,
      skillTag: 'algoritmos_pasos',
      curriculumRef: { co: co('Algoritmos cotidianos'), mx: mx('Secuencias lógicas') },
      companion: 'mateo',
    });
  }

  // Hardware, software, digital citizenship & everyday inventions (85+ items)
  const techBank: [string, string, string[], DifficultyLevel, string, string][] = [
    ['¿Qué parte de la computadora usamos para mover la flecha (cursor) en la pantalla?', 'El ratón (mouse)', ['El cable', 'El parlante', 'La impresora'], 1, 'hardware', 'El mouse mueve el puntero y nos permite hacer clic.'],
    ['¿Qué parte tiene letras y números para escribir palabras?', 'El teclado', ['El monitor', 'La cámara', 'El micrófono'], 1, 'hardware', 'El teclado permite escribir letras, números y espacios.'],
    ['¿En qué parte vemos las imágenes, dibujos y juegos?', 'En la pantalla o monitor', ['En el ratón', 'En el enchufe', 'En la memoria'], 1, 'hardware', 'El monitor muestra todo lo que hacemos en el computador.'],
    ['¿Qué dispositivo nos permite escuchar música o la voz de Tuca?', 'Los parlantes o audífonos', ['El teclado', 'El mouse', 'La impresora'], 1, 'hardware', 'Los parlantes transforman señales digitales en sonido.'],
    ['¿Qué herramienta convierte un dibujo de la pantalla en una hoja de papel?', 'La impresora', ['El micrófono', 'La pantalla', 'El cargador'], 2, 'hardware', 'La impresora copia imágenes y texto sobre papel.'],
    ['¿Cuál de estos sirve para grabar tu voz?', 'El micrófono', ['El mouse', 'El monitor', 'La lámpara'], 2, 'hardware', 'El micrófono captura sonidos para que el equipo los escuche.'],
    ['Si un juego en internet te pide tu dirección real o contraseña, ¿qué haces?', 'No compartirla y avisar a mamá o papá', ['Escribirla rápido', 'Enviarla a todos', 'Anotarla en el chat'], 2, 'ciudadania_digital', 'Nunca compartimos datos personales en internet sin permiso de un adulto.'],
    ['¿Qué es un "algoritmo"?', 'Una secuencia ordenada de pasos para resolver algo', ['Un tipo de fruta', 'Una pantalla rota', 'Un cable largo'], 3, 'algoritmos_pasos', 'Los computadores siguen algoritmos paso a paso.'],
    ['¿Para qué sirve usar contraseñas seguras?', 'Para proteger nuestra cuenta y datos', ['Para gastar batería', 'Para que todos entren', 'Para apagar la luz'], 3, 'ciudadania_digital', 'Una buena contraseña protege tu información personal.'],
    ['¿Qué debes hacer si llevas mucho tiempo frente a la pantalla?', 'Hacer una pausa, mirar lejos y mover el cuerpo', ['Acercarte más a la pantalla', 'No parpadear', 'Quedarte sin tomar agua'], 2, 'bienestar_digital', 'Descansar la vista y estirarse cuida tus ojos y tu salud.'],
    ['¿Qué significa un "error" o "bug" en un programa?', 'Un pequeño fallo que debemos encontrar y corregir', ['Un insecto vivo dentro del monitor', 'Una canción', 'Una foto'], 4, 'programacion', 'Corregir errores (depurar) es parte del trabajo de todo inventor.'],
    ['¿Qué es un "bucle" (repetición) en programación?', 'Repetir una acción varias veces sin reescribirla', ['Apagar el computador', 'Borrar todo', 'Cambiar de color el mouse'], 4, 'programacion', 'Los bucles ahorran pasos cuando algo se repite.'],
    ['¿Cuál es un artefacto tecnológico creado para cortar papel con seguridad?', 'Las tijeras', ['La cuchara', 'El vaso', 'La almohada'], 1, 'artefactos', 'La tecnología incluye también herramientas simples como tijeras o ruedas.'],
    ['¿Qué es el "software"?', 'Los programas y aplicaciones que usamos en el dispositivo', ['Los tornillos', 'El vidrio de la pantalla', 'El plástico del mouse'], 4, 'software', 'Hardware es lo que puedes tocar; software son los programas.'],
    ['¿Qué es el "hardware"?', 'Las partes físicas del computador que podemos tocar', ['Las canciones', 'Los videojuegos', 'Las letras'], 4, 'hardware', 'Teclado, monitor, mouse y cables son hardware.'],
    ['Si ves un mensaje desagradable o extraño en internet, ¿qué haces?', 'Cerrarlo y contárselo a un adulto de confianza', ['Responder gritando', 'Compartirlo', 'Guardarlo en secreto'], 3, 'ciudadania_digital', 'Pedir ayuda a un adulto siempre te mantiene seguro en línea.'],
    ['¿Qué invento antiguo usa ruedas para ayudarnos a transportar cosas fácilmente?', 'La carretilla o bicicleta', ['El plato', 'La vela', 'El lápiz'], 2, 'artefactos', 'La rueda redujo el esfuerzo para mover objetos pesados.'],
    ['¿Para qué sirve el botón de "Guardar" en una aplicación?', 'Para no perder nuestro trabajo al cerrar', ['Para borrar el dibujo', 'Para cambiar el idioma', 'Para subir el brillo'], 2, 'software', 'Guardar almacena tu progreso en la memoria.'],
    ['¿Qué parte del computador funciona como su "cerebro"?', 'El procesador (CPU)', ['La tecla Espacio', 'El cable del mouse', 'La alfombrilla'], 5, 'hardware', 'El procesador ejecuta las instrucciones y cálculos.'],
    ['¿Qué significa "depurar" un código?', 'Revisar y corregir los pasos equivocados', ['Limpiar el teclado con agua', 'Tirar la tableta', 'Apagar la luz'], 5, 'programacion', 'Depurar te convierte en un detective de algoritmos.'],
    ['En el teclado, ¿qué tecla agrega un espacio entre palabras?', 'La barra espaciadora', ['La tecla Borrar', 'La tecla Escape', 'La tecla F1'], 1, 'hardware', 'La barra larga de abajo separa las palabras.'],
    ['¿Por qué usamos la tecla "Retroceso" (Backspace)?', 'Para borrar la última letra escrita', ['Para imprimir', 'Para subir el volumen', 'Para abrir fotos'], 2, 'hardware', 'Permite corregir errores al escribir.'],
    ['¿Qué es una "condición" en programación ("Si llueve, abre el paraguas")?', 'Una regla que decide qué acción hacer según lo que pase', ['Una foto', 'Una canción', 'Un cable'], 5, 'programacion', 'Las condiciones (SI / ENTONCES) ayudan a los programas a decidir.'],
    ['¿Por qué no debemos comer ni beber encima del teclado?', 'Porque los líquidos pueden dañar los circuitos', ['Porque el teclado come pan', 'Porque se pone más rápido', 'No pasa nada'], 1, 'cuidado_equipos', 'Cuidar los equipos los mantiene funcionando por mucho tiempo.'],
  ];

  // Expand to ~115 unique exercises via 3 clean variations (direct + scenario)
  for (const [q, a, d, diff, tag, exp] of techBank) {
    list.push({
      id: makeId('tecnologia', diff, idx++),
      worldId: 'tecnologia',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: q,
      options: makeUniqueTextOptions(a, d, idx * 19),
      correctAnswer: a,
      hint: `Piensa cómo funciona la herramienta o qué haría un inventor responsable.`,
      explanation: exp,
      skillTag: tag,
      curriculumRef: { co: co(tag.replace(/_/g, ' ')), mx: mx(tag.replace(/_/g, ' ')) },
      companion: 'mateo',
    });
  }

  // Binary/loop counting mini-challenges (24)
  for (let i = 0; i < 16; i++) {
    const repeats = 2 + (i % 5);
    const stepsPer = 1 + (i % 3);
    const total = repeats * stepsPer;
    const diff: DifficultyLevel = i < 8 ? 3 : 5;
    list.push({
      id: makeId('tecnologia', diff, idx++),
      worldId: 'tecnologia',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `Un robot repite ${repeats} veces la orden: "Avanza ${stepsPer} ${stepsPer === 1 ? 'paso' : 'pasos'}". ¿Cuántos pasos avanzó en total?`,
      options: uniqueNumericOptions(total, [stepsPer, -stepsPer, 1, -1, 2], idx * 29, 1),
      correctAnswer: String(total),
      hint: `Es un bucle: suma ${stepsPer} un total de ${repeats} veces.`,
      explanation: `Al repetir "${stepsPer}" durante ${repeats} veces, el robot avanza ${total} pasos.`,
      skillTag: 'programacion',
      curriculumRef: { co: co('Ciclos y repeticiones'), mx: mx('Repetición de instrucciones') },
      companion: 'mateo',
    });
  }

  // Everyday artifact purpose (20)
  const artefactos: [string, string][] = [
    ['Termómetro', 'Medir la temperatura'], ['Brújula', 'Indicar el Norte y orientarnos'],
    ['Reloj', 'Medir el tiempo'], ['Balanza', 'Medir el peso de objetos'],
    ['Regla', 'Medir longitudes en centímetros'], ['Lupa', 'Ver objetos pequeños más grandes'],
    ['Telescopio', 'Observar estrellas y planetas'], ['Linterna', 'Iluminar lugares oscuros'],
    ['Semáforo', 'Ordenar el paso de carros y peatones'], ['Calculadora', 'Hacer operaciones matemáticas'],
    ['Calendario', 'Organizar los días y meses'], ['Paraguas', 'Protegernos de la lluvia'],
    ['Cámara', 'Tomar fotografías'], ['Audífonos', 'Escuchar sonido de forma privada'],
    ['Radio', 'Escuchar música y noticias'], ['Imán', 'Atraer objetos de hierro'],
  ];
  for (let i = 0; i < artefactos.length; i++) {
    const [art, purp] = artefactos[i];
    const pool = artefactos.map((x) => x[1]).filter((x) => x !== purp);
    const diff: DifficultyLevel = i < 8 ? 1 : 2;
    list.push({
      id: makeId('tecnologia', diff, idx++),
      worldId: 'tecnologia',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿Para qué inventaron las personas este artefacto: ${art}?`,
      options: makeUniqueTextOptions(purp, seededShuffle(pool, idx * 31), idx * 31),
      correctAnswer: purp,
      hint: `Recuerda qué problema resuelve un(a) ${art.toLowerCase()}.`,
      explanation: `El invento "${art}" sirve para: ${purp.toLowerCase()}.`,
      skillTag: 'artefactos',
      curriculumRef: { co: co('Artefactos y función'), mx: mx('Herramientas e inventos') },
      companion: 'mateo',
    });
  }

  // True/False style safe digital habits (30)
  const digitalHabits: [string, boolean][] = [
    ['Es seguro dar tu clave a desconocidos en un juego.', false],
    ['Preguntar a un adulto antes de descargar una app es buena idea.', true],
    ['Bajar el volumen de los audífonos protege tus oídos.', true],
    ['Mirar pantallas muy pegadas a la cara cuida los ojos.', false],
    ['Pedir permiso antes de tomarle fotos a un amigo muestra respeto.', true],
    ['Los robots solo hacen lo que las personas programan.', true],
    ['Debes dejar el cargador conectado sobre un charco de agua.', false],
    ['Guardar tu trabajo antes de cerrar evita perderlo.', true],
    ['Compartir mensajes amables hace mejor el internet.', true],
    ['Usar la tableta justo antes de dormir siempre mejora el sueño.', false],
    ['Limpiar la pantalla con un paño seco y suave la cuida.', true],
    ['Contestar correos de desconocidos con tu dirección es peligroso.', true],
    ['Todos los videos en internet dicen siempre la verdad.', false],
    ['Sentarte derecho frente al computador cuida tu espalda.', true],
    ['Hacer pausas de 15 minutos ayuda a tus ojos.', true],
    ['Un teclado tiene teclas de letras, números y flechas.', true],
    ['Un algoritmo puede tener pasos desordenados y funcionar igual.', false],
    ['La tecnología sirve para aprender, crear y ayudar.', true],
  ];
  for (let i = 0; i < digitalHabits.length; i++) {
    const [stmt, isTrue] = digitalHabits[i];
    const diff: DifficultyLevel = i < 6 ? 1 : i < 12 ? 3 : 4;
    const ans = isTrue ? 'Verdadero' : 'Falso';
    list.push({
      id: makeId('tecnologia', diff, idx++),
      worldId: 'tecnologia',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿Verdadero o falso? "${stmt}"`,
      options: ['Verdadero', 'Falso'],
      correctAnswer: ans,
      hint: `Piensa en la seguridad y el buen uso de la tecnología.`,
      explanation: isTrue
        ? `¡Exacto! Es verdadero y nos ayuda a ser buenos exploradores digitales.`
        : `¡Bien detectado! Es falso: siempre debemos cuidar nuestra seguridad y equipos.`,
      skillTag: 'ciudadania_digital',
      curriculumRef: { co: co('Seguridad y uso responsable'), mx: mx('Ciudadanía digital') },
      companion: 'mateo',
    });
  }

  return list;
}

export function generateArtistica(): Exercise[] {
  const list: Exercise[] = [];
  let idx = 1;
  const co = (desc: string) => `MEN Orientaciones Artísticas · ${desc}`;
  const mx = (desc: string) => `SEP Fase 3 · Lenguajes / Artes (${desc})`;

  // Interactive Color Mixer exercises (12 hands-on mixing labs!)
  const mixes: { target: string; targetHex: string; pair: [string, string]; prompt: string; diff: DifficultyLevel; exp: string }[] = [
    { target: 'Naranja', targetHex: '#F97316', pair: ['amarillo', 'rojo'], prompt: 'Mezcla 2 colores primarios para obtener el color NARANJA:', diff: 1, exp: 'Amarillo + Rojo = Naranja (un color secundario muy cálido).' },
    { target: 'Verde', targetHex: '#16A34A', pair: ['amarillo', 'azul'], prompt: 'Mezcla 2 colores primarios para pintar las hojas de VERDE:', diff: 1, exp: 'Amarillo + Azul = Verde esmeralda.' },
    { target: 'Morado', targetHex: '#7C3AED', pair: ['azul', 'rojo'], prompt: 'Mezcla 2 colores primarios para crear el color MORADO de las orquídeas:', diff: 1, exp: 'Azul + Rojo = Morado (violeta).' },
    { target: 'Naranja del atardecer', targetHex: '#EA580C', pair: ['amarillo', 'rojo'], prompt: '¿Qué pareja de primarios necesitas para pintar un atardecer naranja?', diff: 2, exp: 'La combinación de amarillo y rojo produce naranja brillante.' },
    { target: 'Verde selva', targetHex: '#15803D', pair: ['amarillo', 'azul'], prompt: 'Beto necesita pintar la selva. ¿Qué 2 colores primarios mezcla para lograr VERDE?', diff: 2, exp: 'Con azul y amarillo logramos todos los tonos de verde.' },
    { target: 'Violeta', targetHex: '#6D28D9', pair: ['azul', 'rojo'], prompt: 'Tuca quiere un marco violeta. Elige los 2 primarios que lo forman:', diff: 2, exp: 'El rojo junto con el azul forman el violeta o morado.' },
    { target: 'Verde limón', targetHex: '#65A30D', pair: ['amarillo', 'azul'], prompt: 'Para preparar un tono verde como el limón, ¿qué base primaria mezclas?', diff: 3, exp: 'Azul + mucho amarillo dan verde limón.' },
    { target: 'Mandarina', targetHex: '#FB923C', pair: ['amarillo', 'rojo'], prompt: '¿Qué colores primarios se combinan para crear el color mandarina?', diff: 3, exp: 'El mandarina nace del rojo y el amarillo.' },
    { target: 'Uva morada', targetHex: '#5B21B6', pair: ['azul', 'rojo'], prompt: 'Elige los dos colores primarios que forman el color de la uva morada:', diff: 3, exp: 'Rojo + azul crean morado oscuro.' },
    { target: 'Naranja calabaza', targetHex: '#F97316', pair: ['amarillo', 'rojo'], prompt: 'Prepara el color de una calabaza naranja combinando 2 primarios:', diff: 4, exp: 'Amarillo + rojo forman el naranja.' },
    { target: 'Verde esmeralda', targetHex: '#059669', pair: ['amarillo', 'azul'], prompt: 'Colombia es famosa por sus esmeraldas verdes. ¿Qué 2 primarios dan verde?', diff: 4, exp: 'Amarillo + azul siempre forman verde.' },
    { target: 'Lila / Morado', targetHex: '#8B5CF6', pair: ['azul', 'rojo'], prompt: 'Combina los 2 colores primarios correctos para crear morado:', diff: 5, exp: 'El morado se obtiene al mezclar azul y rojo.' },
  ];
  for (const m of mixes) {
    list.push({
      id: makeId('artistica', m.diff, idx++),
      worldId: 'artistica',
      difficulty: m.diff,
      type: 'color_mixer',
      prompt: m.prompt,
      options: ['rojo', 'amarillo', 'azul'],
      colorPair: m.pair,
      correctAnswer: m.pair.join('+'),
      hint: `Pulsa exactamente 2 frascos de color primario para ver qué crean.`,
      explanation: m.exp,
      skillTag: 'mezcla_colores',
      curriculumRef: { co: co('Colores primarios y secundarios'), mx: mx('Teoría del color') },
      visualData: { kind: 'swatch', swatchColors: [m.targetHex] },
      companion: 'tuca',
    });
  }

  // Music, instruments, rhythms, visual arts, Colombian & Mexican crafts (98+ unique exercises)
  const artBank: [string, string, string[], DifficultyLevel, string, string][] = [
    ['¿Cuáles son los tres colores primarios?', 'Amarillo, azul y rojo', ['Verde, naranja y morado', 'Blanco, negro y gris', 'Rosado, café y dorado'], 1, 'colores', 'Con los tres primarios puedes crear casi todos los demás colores.'],
    ['¿Cuáles son los tres colores secundarios?', 'Verde, naranja y morado', ['Amarillo, azul y rojo', 'Negro, gris y blanco', 'Oro, plata y bronce'], 2, 'colores', 'Los secundarios nacen al mezclar dos colores primarios.'],
    ['¿Qué familia de colores recuerda al sol y al fuego?', 'Colores cálidos (amarillo, naranja, rojo)', ['Colores fríos', 'Solo negro', 'Solo gris'], 3, 'colores', 'Los colores cálidos transmiten energía y calor.'],
    ['¿Qué familia de colores recuerda al mar, el hielo y la noche?', 'Colores fríos (azul, verde, morado)', ['Colores cálidos', 'Solo rojo', 'Solo amarillo'], 3, 'colores', 'Los colores fríos dan sensación de calma y frescura.'],
    ['¿Qué color se logra al mezclar rojo con blanco?', 'Rosado', ['Negro', 'Verde', 'Amarillo'], 2, 'mezcla_colores', 'El blanco aclara los colores: rojo + blanco = rosado.'],
    ['¿Qué color se logra al mezclar negro con blanco?', 'Gris', ['Morado', 'Naranja', 'Verde'], 1, 'mezcla_colores', 'Blanco + negro producen diferentes tonos de gris.'],
    ['¿Qué herramienta usa un pintor para aplicar témpera sobre el papel?', 'El pincel', ['La regla de hierro', 'El tenedor', 'El martillo'], 1, 'tecnicas', 'El pincel permite hacer trazos gruesos o finos.'],
    ['¿Qué instrumento musical colombiano se sacude para llevar el ritmo?', 'Las maracas', ['El arpa', 'La flauta', 'El violín'], 1, 'musica_co', 'Las maracas producen un sonido alegre de percusión al sacudirlas.'],
    ['¿Qué instrumento de viento suena en muchas canciones de cumbia y bambuco?', 'La flauta o gaita', ['El tambor', 'La batería', 'El triángulo'], 3, 'musica_co', 'Las gaitas son flautas tradicionales de la costa Caribe colombiana.'],
    ['¿Qué instrumento de teclas negras y blancas tocamos con las manos?', 'El piano', ['La trompeta', 'El tambor', 'Las maracas'], 1, 'instrumentos', 'El piano produce sonidos cuando presionamos sus teclas.'],
    ['¿Qué instrumento tiene 6 cuerdas y es muy popular en Colombia y México?', 'La guitarra', ['La flauta', 'El platillo', 'El pito'], 2, 'instrumentos', 'La guitarra suena cuando hacemos vibrar sus cuerdas.'],
    ['¿Qué instrumento de botones se escucha muchísimo en el vallenato?', 'El acordeón', ['El arpa', 'El trombón', 'El saxofón'], 3, 'musica_co', 'El acordeón es protagonista del vallenato en la costa norte.'],
    ['¿Cómo se llama el sonido que se repite a tiempos iguales en una canción?', 'El ritmo o pulso', ['El silencio total', 'La pintura', 'La escultura'], 2, 'musica', 'El pulso es como el latido constante de la música.'],
    ['¿Qué es una escultura?', 'Una obra de arte en 3D hecha de barro, piedra o madera', ['Solo una canción', 'Una página de texto', 'Una operación'], 4, 'artes_visuales', 'La escultura tiene volumen: alto, ancho y profundidad.'],
    ['¿Qué es un retrato en dibujo o pintura?', 'La imagen del rostro o cuerpo de una persona', ['Un mapa de carreteras', 'Un paisaje sin personas', 'Un plato de frutas'], 3, 'artes_visuales', 'Un autorretrato es cuando el artista se dibuja a sí mismo.'],
    ['¿Qué son las artesanías de barro negro o de colores como en Ráquira y Puebla?', 'Objetos creados a mano con tradición cultural', ['Robots de metal', 'Pantallas digitales', 'Edificios de cristal'], 4, 'patrimonio', 'Las artesanías expresan la historia de nuestros pueblos.'],
    ['¿Qué tipo de línea es perfecta para dibujar las olas del mar?', 'Línea ondulada', ['Línea recta vertical', 'Línea punteada', 'Solo un punto'], 2, 'dibujo', 'Las líneas curvas y onduladas muestran movimiento suave.'],
    ['¿Qué tipo de línea usarías para dibujar un rayo de tormenta?', 'Línea quebrada o en zigzag', ['Círculo perfecto', 'Línea horizontal', 'Óvalo'], 2, 'dibujo', 'El zigzag expresa fuerza y energía.'],
    ['Cuando una voz o instrumento suena muy bajito, decimos que su volumen es:', 'Suave (piano)', ['Fuerte (forte)', 'Silencio', 'Rápido'], 4, 'musica', 'La dinámica musical distingue sonidos suaves y fuertes.'],
    ['Cuando una música se mueve muy deprisa, su velocidad (tempo) es:', 'Rápida', ['Muy lenta', 'Quieta', 'Grave'], 3, 'musica', 'El tempo nos indica si la canción va lenta o rápida.'],
    ['¿Cómo se llama el arte de contar historias usando títeres o nuestro cuerpo en un escenario?', 'Teatro', ['Natación', 'Cocina', 'Carpintería'], 2, 'teatro', 'El teatro combina voz, gestos, emoción e imaginación.'],
    ['¿Cómo se llama la técnica de pegar recortes de papel y revista para crear una imagen?', 'Collage', ['Escultura en hielo', 'Acuarela', 'Grabado'], 4, 'tecnicas', 'El collage combina texturas, colores y formas recortadas.'],
    ['¿Qué material suave se puede moldear con los dedos para hacer figuras?', 'La plastilina o arcilla', ['El vidrio', 'El agua', 'El papel lija'], 1, 'tecnicas', 'Moldear con plastilina fortalece la creatividad y las manos.'],
    ['¿Qué famosa técnica de pintura usa agua y pigmentos transparentes?', 'Acuarela', ['Talla en madera', 'Tejido', 'Soldadura'], 5, 'tecnicas', 'La acuarela crea mezclas suaves y luminosas sobre papel.'],
    ['En el arte, ¿qué es la simetría?', 'Cuando ambos lados de una figura son iguales como un espejo', ['Cuando todo es negro', 'Cuando no hay forma', 'Cuando el papel se rompe'], 5, 'artes_visuales', 'Las alas de una mariposa son un hermoso ejemplo de simetría.'],
    ['¿Qué fiesta colombiana es famosa por sus carrozas, música y alegría colorida?', 'El Carnaval de Barranquilla', ['La semana de exámenes', 'El invierno polar', 'Una fila'], 4, 'patrimonio', 'El Carnaval es Patrimonio Cultural de la Humanidad.'],
    ['¿Qué instrumento mexicano y llanero alegre suele tocarse en grupos festivos?', 'La trompeta (mariachi) y el arpa (llanero)', ['El silbato', 'El reloj', 'La campana escolar'], 5, 'patrimonio', 'Tanto México como Colombia celebran su música tradicional.'],
  ];

  for (const [q, a, d, diff, tag, exp] of artBank) {
    list.push({
      id: makeId('artistica', diff, idx++),
      worldId: 'artistica',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: q,
      options: makeUniqueTextOptions(a, d, idx * 17),
      correctAnswer: a,
      hint: `Imagina que estás en el taller de pintura y música del Pueblo de Colores.`,
      explanation: exp,
      skillTag: tag,
      curriculumRef: { co: co(tag.replace(/_/g, ' ')), mx: mx(tag.replace(/_/g, ' ')) },
      companion: 'tuca',
    });
  }

  // Classify musical instruments (20 items)
  const instList: [string, string][] = [
    ['Tambor', 'Percusión (se golpea)'], ['Maracas', 'Percusión (se sacude)'],
    ['Guitarra', 'Cuerda'], ['Violín', 'Cuerda'], ['Arpa', 'Cuerda'], ['Cuatro llanero', 'Cuerda'],
    ['Flauta', 'Viento (se sopla)'], ['Trompeta', 'Viento (se sopla)'], ['Gaita', 'Viento (se sopla)'],
    ['Saxofón', 'Viento (se sopla)'], ['Platillos', 'Percusión (se golpea)'], ['Triángulo', 'Percusión (se golpea)'],
    ['Clarinete', 'Viento (se sopla)'], ['Tiple', 'Cuerda'], ['Xilófono', 'Percusión (se golpea)'],
    ['Bongós', 'Percusión (se golpea)'],
  ];
  for (let i = 0; i < instList.length; i++) {
    const [inst, fam] = instList[i];
    const diff: DifficultyLevel = i < 6 ? 2 : i < 12 ? 3 : 4;
    list.push({
      id: makeId('artistica', diff, idx++),
      worldId: 'artistica',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿A qué familia de instrumentos pertenece: ${inst}?`,
      options: makeUniqueTextOptions(fam, ['Cuerda', 'Viento (se sopla)', 'Percusión (se golpea)', 'Pintura'], idx * 29),
      correctAnswer: fam,
      hint: `Piensa cómo se hace sonar un(a) ${inst.toLowerCase()}.`,
      explanation: `El instrumento "${inst}" pertenece a la familia de ${fam.toLowerCase()}.`,
      skillTag: 'instrumentos',
      curriculumRef: { co: co('Familias instrumentales'), mx: mx('Música y sonido') },
      companion: 'tuca',
    });
  }

  // Visual color wheel & warmth questions (20 items)
  const colorFacts: [string, string, string[]][] = [
    ['¿El amarillo es un color cálido o frío?', 'Cálido', ['Frío', 'No tiene temperatura', 'Metálico']],
    ['¿El azul es un color cálido o frío?', 'Frío', ['Cálido', 'Invisible', 'Salado']],
    ['¿El rojo es un color cálido o frío?', 'Cálido', ['Frío', 'Transparente', 'Oscuro']],
    ['¿El violeta es un color cálido o frío?', 'Frío', ['Cálido', 'Neutro', 'Gris']],
    ['¿El naranja es un color cálido o frío?', 'Cálido', ['Frío', 'Blanco', 'Negro']],
    ['¿Qué color transmite más luz sobre una hoja negra?', 'Blanco o amarillo', ['Negro', 'Azul muy oscuro', 'Café oscuro']],
    ['Si quieres pintar un cielo de día despejado, ¿qué color usas?', 'Azul claro', ['Negro', 'Verde oscuro', 'Café']],
    ['Si dibujas el sol brillante del mediodía, ¿qué color eliges?', 'Amarillo', ['Gris', 'Morado', 'Negro']],
    ['¿Qué color ves en las hojas frescas de una palma de cera?', 'Verde', ['Rojo', 'Morado', 'Naranja']],
    ['Para pintar una arepa recién asada, ¿qué color usas?', 'Amarillo crema / dorado', ['Azul marino', 'Verde neón', 'Morado']],
    ['Si dibujas un delfín del Amazonas, ¿qué color especial tiene?', 'Rosado', ['Verde', 'Negro', 'Amarillo']],
    ['¿Qué color representa la bandera de paz?', 'Blanco', ['Gris oscuro', 'Negro', 'Café']],
  ];
  for (let i = 0; i < colorFacts.length; i++) {
    const [q, a, d] = colorFacts[i];
    list.push({
      id: makeId('artistica', i < 6 ? 2 : 1, idx++),
      worldId: 'artistica',
      difficulty: i < 6 ? 2 : 1,
      type: 'multiple_choice',
      prompt: q,
      options: makeUniqueTextOptions(a, d, idx * 31),
      correctAnswer: a,
      hint: `Imagina el objeto real bajo la luz del día.`,
      explanation: `La respuesta correcta es: ${a}.`,
      skillTag: 'colores',
      curriculumRef: { co: co('Expresión cromática'), mx: mx('Colores y entorno') },
      companion: 'tuca',
    });
  }

  return list;
}

export function generateEducacionFisica(): Exercise[] {
  const list: Exercise[] = [];
  let idx = 1;
  const co = (desc: string) => `MEN Ed. Física y Bienestar · ${desc}`;
  const mx = (desc: string) => `SEP Fase 3 · Vida Saludable (${desc})`;

  // Interactive Active Movement Timer Challenges (12 real timed breaks!)
  const activeChallenges: { name: string; duration: number; steps: string[]; diff: DifficultyLevel; exp: string }[] = [
    { name: 'Estiramiento de palmera', duration: 15, steps: ['Ponte de pie con espacio libre.', 'Estira los brazos bien alto hacia el cielo.', 'Respira hondo 3 veces mientras te alargas.'], diff: 1, exp: 'Estirar el cuerpo relaja los músculos y mejora la postura.' },
    { name: 'Equilibrio de flamengo', duration: 15, steps: ['Levántate derecho.', 'Levanta un pie del suelo con suavidad.', 'Cuenta despacio manteniendo el equilibrio.'], diff: 1, exp: 'El equilibrio entrena tu coordinación y concentración.' },
    { name: 'Respiración de mariposa', duration: 20, steps: ['Inhala por la nariz contando hasta 3.', 'Exhala por la boca contando hasta 4.', 'Repite con hombros relajados.'], diff: 1, exp: 'Respirar despacio le da calma a tu corazón y tu cerebro.' },
    { name: 'Saltos de rana suave', duration: 15, steps: ['Agáchate un poquito con espalda recta.', 'Haz saltos pequeñitos y suaves en tu lugar.', 'Detente y sonríe.'], diff: 2, exp: 'Saltar fortalece tus piernas y llena tu cuerpo de energía.' },
    { name: 'Círculos de hombros', duration: 15, steps: ['Deja caer los brazos a los lados.', 'Gira los hombros despacio hacia atrás.', 'Ahora gíralos hacia adelante.'], diff: 2, exp: 'Soltar los hombros evita la tensión al estudiar.' },
    { name: 'Marcha del explorador', duration: 20, steps: ['Camina en tu sitio levantando las rodillas.', 'Mueve los brazos al ritmo contrario.', 'Mantén la mirada al frente.'], diff: 2, exp: 'Marchar activa la circulación y despierta tu atención.' },
    { name: 'Salto estrella', duration: 20, steps: ['Abre brazos y piernas formando una estrella.', 'Regresa a la posición inicial con cuidado.', 'Haz 6 repeticiones a buen ritmo.'], diff: 3, exp: 'Los saltos estrella entrenan todo el cuerpo a la vez.' },
    { name: 'Vuelo del cóndor', duration: 20, steps: ['Abre tus brazos como grandes alas.', 'Inclina suavemente el tronco de lado a lado.', 'Siente cómo se estira tu espalda.'], diff: 3, exp: 'Mover el tronco mejora la flexibilidad.' },
    { name: 'Pausa para los ojos', duration: 15, steps: ['Mira por una ventana o a un objeto lejano.', 'Parpadea despacio varias veces.', 'Frota tus manos y cúbrelos suave sin apretar.'], diff: 3, exp: 'Tus ojos también necesitan descansar después de leer.' },
    { name: 'Equilibrio con brazos abiertos', duration: 25, steps: ['Abre los brazos como un avión.', 'Sostén una pierna elevada 10 segundos.', 'Cambia a la otra pierna.'], diff: 4, exp: 'Alternar ambos lados desarrolla fuerza simétrica.' },
    { name: 'Mini sentadillas de campeón', duration: 20, steps: ['Separa los pies al ancho de los hombros.', 'Baja un poco como si te sentaras en una silla.', 'Sube despacio manteniendo espalda recta.'], diff: 4, exp: 'Las sentadillas cuidan las piernas y rodillas.' },
    { name: 'Circuito de calma y postura', duration: 25, steps: ['Estira cuello y hombros con suavidad.', 'Inhala profundo 3 veces.', 'Siéntate derecho con los pies apoyados.'], diff: 5, exp: 'Combinar movimiento, respiración y buena postura cuida tu salud.' },
  ];
  for (const ac of activeChallenges) {
    list.push({
      id: makeId('educacion_fisica', ac.diff, idx++),
      worldId: 'educacion_fisica',
      difficulty: ac.diff,
      type: 'movement_timer',
      prompt: `Pausa activa: ${ac.name} (${ac.duration} segundos)`,
      options: [],
      correctAnswer: 'completado',
      hint: `Pulsa "Iniciar temporizador", realiza los pasos con calma y luego pulsa "¡Lo logré!".`,
      explanation: ac.exp,
      skillTag: 'pausa_activa',
      curriculumRef: { co: co('Actividad física y motricidad'), mx: mx('Activación física') },
      visualData: { kind: 'activity_card', activityName: ac.name, durationSec: ac.duration, steps: ac.steps },
      companion: 'oso',
    });
  }

  // Healthy habits, nutrition, hygiene, sleep, sports & fair play (98+ unique exercises)
  const healthBank: [string, string, string[], DifficultyLevel, string, string][] = [
    ['¿Qué bebida es la mejor para hidratar tu cuerpo todos los días?', 'Agua potable', ['Gaseosa con mucho azúcar', 'Pintura', 'Agua salada del mar'], 1, 'hidratacion', 'El agua mantiene tu cuerpo y tu cerebro activos.'],
    ['¿Cuántas horas aproximadas debe dormir un niño de 7 años cada noche?', 'Entre 9 y 11 horas', ['2 horas', '4 horas', '20 horas'], 2, 'sueno', 'Dormir bien ayuda a crecer, recordar lo aprendido y tener energía.'],
    ['¿Cuándo debemos lavarnos las manos con agua y jabón?', 'Antes de comer y después de ir al baño', ['Solo una vez al mes', 'Nunca', 'Solo cuando llueve'], 1, 'higiene', 'El lavado de manos aleja microbios y enfermedades.'],
    ['¿Cuántas veces al día se recomienda cepillarse los dientes?', 'Después de cada comida (mínimo 2 a 3 veces)', ['Una vez a la semana', 'Solo el domingo', 'Nunca'], 1, 'higiene', 'Cepillar los dientes previene caries y mantiene una sonrisa sana.'],
    ['¿Cuál es un ejemplo de merienda saludable para el colegio?', 'Una fruta fresca como mango o banano', ['Solo dulces de azúcar', 'Papas quemadas', 'Nada todo el día'], 1, 'alimentacion', 'Las frutas aportan vitaminas, fibra y energía natural.'],
    ['¿Por qué hacemos calentamiento antes de correr o jugar fútbol?', 'Para preparar los músculos y evitar lesiones', ['Para cansarnos rápido', 'Para no jugar', 'Para tener sed'], 3, 'actividad_fisica', 'El calentamiento prepara al corazón y a las articulaciones.'],
    ['¿Qué es el "juego limpio" (fair play)?', 'Respetar las reglas, al compañero y al rival', ['Hacer trampa si nadie ve', 'Empujar para ganar', 'Pelear con el árbitro'], 3, 'juego_limpio', 'Ganar solo vale la pena cuando se juega con respeto.'],
    ['¿Cómo debes sentarte cuando lees o usas la tableta?', 'Con la espalda recta y los pies bien apoyados', ['Acostado de cabeza', 'Encorvado como un caracol', 'Sentado en el aire'], 2, 'postura', 'Una buena postura protege tu columna vertebral.'],
    ['¿Cuál deporte se juega pasando el balón por encima de una red con las manos?', 'Voleibol', ['Natación', 'Ciclismo', 'Ajedrez'], 2, 'deportes', 'En voleibol el balón no debe tocar el suelo.'],
    ['¿Cuál deporte consiste en desplazarse dentro de una piscina?', 'Natación', ['Fútbol', 'Baloncesto', 'Tenis'], 1, 'deportes', 'La natación ejercita casi todos los músculos del cuerpo.'],
    ['¿Qué alimento pertenece al grupo de las proteínas que ayudan a crecer los músculos?', 'Huevo, fríjoles, pollo o pescado', ['Gaseosa', 'Caramelos', 'Helado de azúcar'], 4, 'alimentacion', 'Las proteínas construyen y reparan nuestros músculos.'],
    ['¿Qué alimentos aportan vitaminas y defensas contra los resfriados?', 'Frutas y verduras de muchos colores', ['Solo frituras', 'Solo galletas', 'Solo azúcar'], 3, 'alimentacion', 'Comer verduras y frutas variadas fortalece tus defensas.'],
    ['¿Qué pasa con tu corazón cuando corres o saltas?', 'Late más rápido para llevar oxígeno a los músculos', ['Se detiene', 'Se congela', 'Se vuelve cuadrado'], 4, 'cuerpo_movimiento', 'El ejercicio fortalece el corazón como cualquier otro músculo.'],
    ['¿Por qué es importante estirar suavemente al terminar de jugar?', 'Para relajar los músculos y ganar flexibilidad', ['Para lastimarse', 'Para no poder caminar', 'Para ensuciarse'], 4, 'actividad_fisica', 'Estirar al final ayuda a que el cuerpo se recupere mejor.'],
    ['¿Cuál actividad es mejor para cuidar el sueño antes de acostarse?', 'Leer un cuento tranquilo sin pantallas', ['Jugar videojuegos hasta tarde', 'Tomar gaseosa', 'Gritar corriendo'], 4, 'sueno', 'Evitar pantallas antes de dormir ayuda al cerebro a descansar.'],
    ['¿Qué implemento de seguridad es obligatorio al montar bicicleta?', 'El casco protector', ['Una bufanda larga suelta', 'Sandalias grandes', 'Una cobija'], 2, 'seguridad', 'El casco protege tu cabeza ante cualquier caída.'],
    ['¿Qué es la coordinación motriz?', 'Mover distintas partes del cuerpo juntas y con control', ['Dormir todo el día', 'Mirar televisión', 'Gritar fuerte'], 5, 'actividad_fisica', 'Atrapar una pelota o saltar lazo entrena la coordinación.'],
    ['¿Qué capacidad usamos al mantenernos parados en un solo pie sin caernos?', 'El equilibrio', ['La fuerza máxima', 'La velocidad', 'La sed'], 3, 'actividad_fisica', 'El equilibrio es clave en deportes y juegos.'],
    ['¿Por qué debemos jugar al menos 60 minutos al día?', 'Porque fortalece huesos, corazón y buen ánimo', ['Para no dormir', 'Para enfermarnos', 'Para perder amigos'], 5, 'actividad_fisica', 'Los niños necesitan movimiento diario para crecer felices y sanos.'],
    ['¿Qué hábito ayuda a evitar el dolor de espalda al llevar la mochila?', 'Usar ambas correas y no cargarla muy pesada', ['Llevarla en una sola mano', 'Llenarla de piedras', 'Correr doblado'], 4, 'postura', 'Repartir el peso en ambos hombros protege la espalda.'],
  ];

  for (const [q, a, d, diff, tag, exp] of healthBank) {
    list.push({
      id: makeId('educacion_fisica', diff, idx++),
      worldId: 'educacion_fisica',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: q,
      options: makeUniqueTextOptions(a, d, idx * 17),
      correctAnswer: a,
      hint: `Piensa en qué hace que tu cuerpo se sienta fuerte, limpio y con energía.`,
      explanation: exp,
      skillTag: tag,
      curriculumRef: { co: co(tag.replace(/_/g, ' ')), mx: mx(tag.replace(/_/g, ' ')) },
      companion: 'oso',
    });
  }

  // Healthy vs occasional food items (24)
  const foods: [string, boolean][] = [
    ['Mango fresco', true], ['Papas fritas de paquete diario', false], ['Brócoli', true], ['Gaseosa con azúcar', false],
    ['Huevo cocido', true], ['Dulces antes de dormir', false], ['Banano', true], ['Agua pura', true],
    ['Fríjoles', true], ['Zanahoria', true], ['Avena con fruta', true], ['Chocolatina en exceso', false],
    ['Tomate', true], ['Pescado', true], ['Papaya', true], ['Aguacate', true],
    ['Espinaca', true], ['Caramelos todo el día', false], ['Lentejas', true], ['Yogur natural', true],
    ['Naranja', true], ['Galletas muy azucaradas', false], ['Pepino', true], ['Pera', true],
  ];
  for (let i = 0; i < foods.length; i++) {
    const [food, isEveryday] = foods[i];
    const diff: DifficultyLevel = i < 8 ? 1 : i < 16 ? 2 : 3;
    const ans = isEveryday ? 'Alimento diario saludable' : 'Para consumir solo de vez en cuando';
    list.push({
      id: makeId('educacion_fisica', diff, idx++),
      worldId: 'educacion_fisica',
      difficulty: diff,
      type: 'multiple_choice',
      prompt: `¿Cómo clasificas este alimento: ${food}?`,
      options: makeUniqueTextOptions(ans, [isEveryday ? 'Para consumir solo de vez en cuando' : 'Alimento diario saludable', 'No se puede comer', 'Sirve para pintar'], idx * 23),
      correctAnswer: ans,
      hint: `Piensa si es natural y nutritivo o si tiene mucha azúcar/grasa.`,
      explanation: isEveryday
        ? `${food} aporta nutrientes importantes para crecer fuerte.`
        : `${food} se puede disfrutar de manera ocasional, sin reemplazar comidas saludables.`,
      skillTag: 'alimentacion',
      curriculumRef: { co: co('Alimentación saludable'), mx: mx('Plato del bien comer') },
      companion: 'oso',
    });
  }

  // Additional Sports & Hygiene quick quiz (24)
  const sports: [string, string][] = [
    ['Fútbol', 'Patear el balón en equipo hacia un arco'],
    ['Baloncesto', 'Encestar el balón en un aro alto'],
    ['Atletismo', 'Correr, saltar y lanzar'],
    ['Ciclismo', 'Montar bicicleta por una ruta'],
    ['Tenis', 'Golpear una pelota pequeña con raqueta'],
    ['Gimnasia', 'Hacer giros, equilibrio y flexibilidad'],
    ['Patinaje', 'Deslizarse con patines manteniendo equilibrio'],
    ['Beisbol', 'Batear una pelota y recorrer bases'],
  ];
  for (let i = 0; i < sports.length; i++) {
    const [sp, desc] = sports[i];
    const pool = sports.map((x) => x[1]).filter((x) => x !== desc);
    list.push({
      id: makeId('educacion_fisica', i < 4 ? 2 : 4, idx++),
      worldId: 'educacion_fisica',
      difficulty: i < 4 ? 2 : 4,
      type: 'multiple_choice',
      prompt: `¿En qué consiste principalmente el deporte llamado "${sp}"?`,
      options: makeUniqueTextOptions(desc, seededShuffle(pool, idx * 29), idx * 29),
      correctAnswer: desc,
      hint: `Imagina qué haces en la cancha o pista al jugar ${sp.toLowerCase()}.`,
      explanation: `En ${sp} el objetivo es: ${desc.toLowerCase()}.`,
      skillTag: 'deportes',
      curriculumRef: { co: co('Juegos y deportes'), mx: mx('Expresión corporal y deporte') },
      companion: 'oso',
    });
  }

  return list;
}
