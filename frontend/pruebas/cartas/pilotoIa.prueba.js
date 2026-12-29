// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\pilotoIa.prueba.js
// El piloto de herramientas del DM IA (pruebas/ia) con un Ollama de mentira: que lea bien las órdenes @ y las
// herramientas, que haga la segunda vuelta cuando el modelo solo llama herramientas, y que la revisión detecte fallas.
import correrPiloto, { _armar, revisar } from '../ia/piloto.nucleo.js';
import { SITUACIONES } from '../ia/situaciones.js';
import { herramientasADirectivas, herramientasPara, instruccionesConHerramientas, HERRAMIENTAS, NUCLEO } from '../../api/_lib/herramientasDm.js';
import { leerDirectivas } from '../../src/pages/cartas/mesa/dmIa/directivas.js';

const vivo = (trozos) => new Response(trozos.map((t) => JSON.stringify(t)).join('\n') + '\n', { status: 200 });
const llamada = (name, args) => ({ function: { name, arguments: args } });

export default async function probar() {
  let total = 0;
  const problemas = [];
  const ok = (n, c) => { total += 1; if (!c) problemas.push(n); };
  const igual = (n, a, b) => { total += 1; if (JSON.stringify(a) !== JSON.stringify(b)) problemas.push(`${n}: da ${JSON.stringify(a)}, se esperaba ${JSON.stringify(b)}`); };

  // ---------- Herramientas → órdenes @ (las lee el mismo lector de la mesa)
  const { lineas, errores } = herramientasADirectivas([
    llamada('cambiar_escena', { tipo: 'cueva', nombre: 'Fondo del "pozo"', quien: 'Zebastion' }),
    llamada('presentes', { lista: [{ nombre: 'Thorin', tipo: 'Noble' }, { tipo: 'Bandido', cantidad: 2, enemigo: true }, { tipo: 'Sombra', oculto: true }] }),
    llamada('poner_en_mapa', JSON.stringify({ criatura: 'Bandido', tipo: 'enemigo', cantidad: 2, donde: 'cerca de Zebastion' })),
    llamada('pedir_tirada', { quien: 'Zebastion', tipo: 'prueba', que: 'Percepción', cd: 13, cd_oculta: true }),
    llamada('iniciar_combate', {}),
    llamada('dar_descanso', { tipo: 'largo', quien: 'todos' }),
    llamada('compra', { quien: 'Zebastion', objeto: 'Cuerda', precio: 1 }),
    llamada('no_existe', {}),
    llamada('volver_hostil', '{roto'),
  ]);
  const d = leerDirectivas(['Narro.', ...lineas].join('\n'));
  igual('Herramientas: escena con quien (sin comillas que rompan)', d.escena, { tipo: 'cueva', nombre: 'Fondo del pozo', quien: 'Zebastion' });
  igual('Herramientas: presentes', d.presentes.map((q) => [q.nombre, q.criatura, q.cantidad, q.enemigo, q.oculto]), [['Thorin', 'Noble', 1, false, false], ['', 'Bandido', 2, true, false], ['', 'Sombra', 1, false, true]]);
  igual('Herramientas: poner con argumentos en texto JSON', d.pon.map((q) => [q.criatura, q.enemigo, q.cantidad]), [['Bandido', true, 2]]);
  igual('Herramientas: tirada con CD oculta', [/Percepción/.test(d.tiradas[0]?.que), d.tiradas[0]?.cd], [true, 13]);
  ok('Herramientas: combate, descanso y compra', d.combate && d.descanso === 'largo' && d.tratos.some((t) => t.tipo === 'compra'));
  igual('Herramientas: desconocidas y rotas van a errores', errores, ['herramienta desconocida: no_existe', 'volver_hostil: argumentos que no son JSON']);
  igual('Herramientas: una por cada orden @', HERRAMIENTAS.length, 23);
  ok('Herramientas: el núcleo existe entero', NUCLEO.every((n) => herramientasPara('nucleo').some((h) => h.function.name === n)) && herramientasPara('nucleo').length === NUCLEO.length);
  const insB = instruccionesConHerramientas({}, 'todas');
  ok('Instrucciones con herramientas: sin el manual de órdenes @', !/@tirada|@escena|@presentes/.test(insB) && /imparcial/.test(insB));
  const insC = instruccionesConHerramientas({}, 'nucleo');
  ok('Instrucciones núcleo: conserva solo las @ sin herramienta', /@descanso/.test(insC) && /@compra/.test(insC) && !/@escena|@presentes|@tirada quien/.test(insC));

  // ---------- Situaciones armadas como la mesa
  igual('Situaciones: 25', SITUACIONES.length, 25);
  const sep = _armar(SITUACIONES.find((s) => s.id === 'juntarse'), 'A').msgs.at(-1).content;
  ok('Situación con grupo separado: el DM lo sabe', /GRUPO SEPARADO/.test(sep));
  const msgsB = _armar(SITUACIONES.find((s) => s.id === 'hablar'), 'B').msgs;
  ok('Con herramientas, el historial y el contexto no traen órdenes @', !msgsB.slice(1).some((x) => /(^|\n)@\w+|@escena|@ambiente/.test(x.content)));
  ok('Sin herramientas, el historial trae las órdenes del DM', _armar(SITUACIONES.find((s) => s.id === 'hablar'), 'A').msgs.some((x) => x.role === 'assistant' && /@presentes/.test(x.content)));

  // ---------- Revisión
  const bajar = SITUACIONES.find((s) => s.id === 'bajar');
  igual('Revisión: respuesta correcta', revisar(bajar, leerDirectivas('Bajas por la escalera húmeda hasta una cámara.\n@escena tipo=cueva nombre="Fondo del pozo"\n@presentes nadie')).fallas, []);
  ok('Revisión: no cambiar de mapa es falla', revisar(bajar, leerDirectivas('Bajas por la escalera húmeda hasta una cámara.\n@presentes nadie')).fallas.some((f) => /no cambió el mapa/.test(f)));
  const embo = SITUACIONES.find((s) => s.id === 'emboscada');
  const malEmbo = revisar(embo, leerDirectivas('Los bandidos atacan. ¿Qué haces? (Puedes atacar, huir o hablar)\n@combate'));
  ok('Revisión: enemigos sin poner y opciones entre paréntesis', malEmbo.fallas.some((f) => /enemigos/.test(f)) && malEmbo.fallas.some((f) => /paréntesis/.test(f)));
  const largo = revisar(bajar, leerDirectivas(`${'palabra '.repeat(130)}\n@escena tipo=cueva nombre="Fondo"`));
  ok('Revisión: narración larga', largo.fallas.some((f) => /larga/.test(f)));

  // ---------- Corrida con un Ollama de mentira
  const pedidos = [];
  const fetchFn = async (url, init) => {
    const b = JSON.parse(init.body); pedidos.push(b);
    if (!b.tools) return vivo([{ message: { content: 'Bajas por la escalera húmeda; la antorcha revela una cámara estrecha.\n@escena tipo=cueva nombre="Fondo del pozo"\n@presentes nadie' } }, { done: true, prompt_eval_count: 3000, eval_count: 90 }]);
    if (b.messages.at(-1).role === 'tool') return vivo([{ message: { content: 'La antorcha revela una cámara estrecha bajo el pozo.' } }, { done: true, prompt_eval_count: 3100, eval_count: 40 }]);
    // Forma B: solo herramientas (fuerza la segunda vuelta) · forma C: narra y llama en la misma respuesta
    const soloHerr = b.tools.length > 9;
    return vivo([{ message: { content: soloHerr ? '' : 'Bajas por la escalera y llegas a una cámara estrecha.', tool_calls: [llamada('cambiar_escena', { tipo: 'cueva', nombre: 'Fondo del pozo' }), llamada('presentes', { lista: [] })] } }, { done: true, prompt_eval_count: 3800, eval_count: 60 }]);
  };
  const r = await correrPiloto({ fetchFn, env: { OLLAMA_API_KEY: 'x', OLLAMA_URL: 'http://ollama.falso' }, solo: 'bajar' });
  igual('Piloto: las tres formas bien', r.filas.map((f) => [f.modo, f.fallas]), [['A', []], ['B', []], ['C', []]]);
  igual('Piloto: B hizo dos llamadas y sumó los tokens', [r.filas[1].vueltas, r.filas[1].tokensIn, r.filas[1].tokensOut], [2, 6900, 100]);
  ok('Piloto: la clave va solo en la cabecera, nunca en el cuerpo', pedidos.every((b) => !JSON.stringify(b).includes('"x"')));
  ok('Piloto: con herramientas se mandan; sin ellas no', !pedidos[0].tools && pedidos[1].tools.length === 23 && pedidos.at(-1).tools.length === NUCLEO.length);
  ok('Piloto: el resumen trae costo y aciertos', r.resumen.length === 3 && r.resumen[0].aciertos === 1 && r.resumen[0].usd > 0);
  const rErr = await correrPiloto({ fetchFn: async () => new Response('no', { status: 401 }), env: { OLLAMA_API_KEY: 'x' }, solo: 'bajar', modos: ['A'] });
  ok('Piloto: un error de Ollama queda anotado sin cortar la corrida', /error: HTTP 401/.test(rErr.filas[0].fallas[0]) && rErr.resumen[0].errores === 1);

  return { nombre: 'Piloto de herramientas del DM IA', total, problemas };
}