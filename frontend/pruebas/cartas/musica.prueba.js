// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\musica.prueba.js
// Música de la mesa: qué tema suena según el lugar, la hora, el combate y lo que elija el DM; qué eventos traen
// los golpes del 20 y el 1 natural (solo en ataques) y cómo terminó un combate.
import { temaMusica, golpesDeEventos, finalDeCombate, tieneTrono, MUSICA_DE_AMBIENTE } from '../../src/pages/cartas/mesa/musicaMesa';
import { TEMAS_MUSICA, GOLPES_MUSICA, TEMAS_LIBRES, suplenteDe, AVANCES_MUSICA } from '../../src/pages/cartas/comun/retro/musica8bit';
import { musicaPagada } from '../../src/lib/tallerReglas';
import { CATALOGO_PAGO, TEMAS_LIBRES_EXTRA } from '../../src/pages/cartas/comun/retro/temasExtra';
import { TEMAS_PAGO } from '../../api/_lib/musicaPago';
import { crearHandlerMusica } from '../../api/musica';
import { AMBIENTES } from '../../src/pages/cartas/mesa/reglasTablero';

export default async function probar() {
  let total = 0; const problemas = [];
  const igual = (nombre, real, esperado) => { total++; if (JSON.stringify(real) !== JSON.stringify(esperado)) problemas.push(`${nombre}: da ${JSON.stringify(real)}, se esperaba ${JSON.stringify(esperado)}`); };
  const ids = new Set(TEMAS_MUSICA.map((t) => t.id));

  // Todos los ambientes del mapa tienen un tema que existe
  igual('Ambientes sin tema', Object.keys(AMBIENTES).filter((k) => !ids.has(MUSICA_DE_AMBIENTE[k] || 'pueblo')), []);
  igual('Golpes disponibles', ['guarida', 'victoria', 'derrota', 'trono', 'critico', 'pifia'].filter((g) => !GOLPES_MUSICA.includes(g)), []);

  const bosque = { id: 'n1', ambiente: 'bosque', obj: [] };
  const goblin = { id: 'g', lado: 'enemigo', tipo: 'npd', iniciativa: 12, datos: { nombre: 'Goblin' }, pos: { tn: 'n1', tx: 1, ty: 1 } };
  const jefe = { ...goblin, id: 'j', datos: { nombre: 'Grub, jefe goblin' } };
  igual('Bosque de día', temaMusica({ estado: {}, nivel: bosque }), 'bosque');
  igual('Bosque de noche', temaMusica({ estado: { hora: 'Noche' }, nivel: bosque }), 'noche');
  igual('Cripta de noche sigue siendo cripta (interior)', temaMusica({ estado: { hora: 'Noche' }, nivel: { ambiente: 'cripta' } }), 'cripta');
  igual('Castillo', temaMusica({ estado: {}, nivel: { ambiente: 'castillo' } }), 'castillo');
  igual('Combate', temaMusica({ estado: { modo: 'combate' }, participantes: [goblin], nivel: bosque }), 'combate');
  igual('Combate contra un jefe', temaMusica({ estado: { modo: 'combate' }, participantes: [goblin, jefe], nivel: bosque }), 'jefe');
  igual('El jefe caído ya no cuenta', temaMusica({ estado: { modo: 'combate' }, participantes: [goblin, { ...jefe, datos: { ...jefe.datos, caido: true } }], nivel: bosque }), 'combate');
  igual('El lugar con música elegida', temaMusica({ estado: {}, nivel: { ...bosque, musica: 'torre' } }), 'torre');
  igual('El lugar sin música', temaMusica({ estado: {}, nivel: { ...bosque, musica: 'off' } }), null);
  igual('El DM fija un tema', temaMusica({ estado: { musica: 'taberna' }, nivel: { ...bosque, musica: 'torre' } }), 'taberna');
  igual('Con tema fijo, el combate igual suena a combate', temaMusica({ estado: { musica: 'taberna', modo: 'combate' }, participantes: [goblin], nivel: bosque }), 'combate');
  igual('El DM apaga la música: ni en combate', temaMusica({ estado: { musica: 'off', modo: 'combate' }, participantes: [goblin], nivel: bosque }), null);
  igual('Lugar con trono', [tieneTrono({ obj: [{ k: 'trono' }] }), tieneTrono(bosque)], [true, false]);

  // 20 y 1 naturales: solo en ataques
  const ataquePj = (nat) => ({ tipo: 'tirada', datos: { ataque: { objetivoId: 'g' }, tiro: { tipo: 'golpe', nat20: nat === 20, nat1: nat === 1 } } });
  igual('Ataque de jugador con 20', golpesDeEventos([ataquePj(20)]), ['critico']);
  igual('Ataque de jugador con 1', golpesDeEventos([ataquePj(1)]), ['pifia']);
  igual('Ataque de jugador normal', golpesDeEventos([ataquePj(12)]), []);
  igual('Ataque de enemigo con 20', golpesDeEventos([{ tipo: 'orden', datos: { ataque: { critico: true } } }]), ['critico']);
  igual('Prueba de característica con 20: no suena', golpesDeEventos([{ tipo: 'tirada', datos: { tiro: { tipo: 'golpe', nat20: true, titulo: 'Atletismo' } } }]), []);
  igual('El daño de un crítico no suena otra vez', golpesDeEventos([{ tipo: 'tirada', datos: { ataque: { objetivoId: 'g', critico: true }, tiro: { tipo: 'dano', critico: true } } }]), []);

  // Fin del combate
  const pj = { id: 'p', tipo: 'pj', lado: 'grupo', datos: { nombre: 'Nyx' }, pos: { tn: 'n1' } };
  igual('Victoria', finalDeCombate([pj, { ...goblin, datos: { ...goblin.datos, caido: true } }]), 'victoria');
  igual('Derrota', finalDeCombate([{ ...pj, datos: { ...pj.datos, caido: true } }, goblin]), 'derrota');
  igual('Huyeron: ni una ni otra', finalDeCombate([pj, goblin]), null);

  // Gratis y con pago
  igual('Básicos que existen', [...TEMAS_LIBRES].filter((id) => !ids.has(id)), []);
  igual('Cada tema cerrado tiene un básico que suena en su lugar', TEMAS_MUSICA.filter((t) => !TEMAS_LIBRES.has(suplenteDe(t.id))).map((t) => t.id), []);
  igual('Suplentes: variación → su tema; bosque maldito → bosque; mina → subterráneo; traición → cripta',
    [suplenteDe('bosque~lluvia'), suplenteDe('bosque_maldito'), suplenteDe('mina'), suplenteDe('traicion')], ['bosque', 'bosque', 'subterraneo', 'cripta']);
  igual('La música automática de cada ambiente suena también gratis', Object.keys(AMBIENTES).map((k) => suplenteDe(MUSICA_DE_AMBIENTE[k] || 'pueblo')).filter((id) => !TEMAS_LIBRES.has(id)), []);
  igual('Pago: nada, pase, horas, lugares extra, pase de un personaje, admin',
    [musicaPagada(null), musicaPagada({ minutos: 0 }), musicaPagada({ pase_activo: true }), musicaPagada({ minutos: 30 }), musicaPagada({ cupos_extra: 3 }), musicaPagada({ pases: ['p1'] }), musicaPagada({ admin: true }), musicaPagada({ minutos: -20 })],
    [false, false, true, true, true, true, true, false]);
  igual('Más de 80 temas (sin contar variaciones)', TEMAS_MUSICA.filter((t) => !t.base).length >= 80, true);
  igual('Golpes nuevos', ['tesoro', 'sube_nivel', 'misterio'].filter((g) => !GOLPES_MUSICA.includes(g)), []);
  // Leyendas (ópera)
  const leyendas = TEMAS_MUSICA.filter((t) => t.grupo === 'leyenda' && !t.base).map((t) => t.id);
  igual('Leyendas pedidas', ['ultimo_en_pie', 'viaje_sin_retorno', 'ultimo_suspiro', 'el_que_gana', 'sigo_de_pie', 'ultima_defensa', 'golpe_mundo', 'ascenso_caido', 'zebastion'].filter((id) => !leyendas.includes(id)), []);
  igual('El DM elige el tema del combate (leyenda)', temaMusica({ estado: { modo: 'combate', musicaCombate: 'ultimo_en_pie' }, participantes: [goblin, jefe], nivel: bosque }), 'ultimo_en_pie');
  igual('Fuera de combate no suena el de combate', temaMusica({ estado: { musicaCombate: 'ultimo_en_pie' }, nivel: bosque }), 'bosque');
  igual('Sin pago, una leyenda suena como el jefe', suplenteDe('golpe_mundo'), 'jefe');
  // Las partituras de pago no vienen en la página: solo su ficha. El servidor las tiene todas.
  igual('Fichas sin notas en la página', Object.entries(CATALOGO_PAGO).filter(([, t]) => t.voces || t.perc || t.capas || t.eventos).map(([id]) => id), []);
  igual('Cada ficha tiene su partitura en el servidor y al revés', [Object.keys(CATALOGO_PAGO).filter((id) => !TEMAS_PAGO[id]), Object.keys(TEMAS_PAGO).filter((id) => !CATALOGO_PAGO[id])], [[], []]);
  igual('Ficha y partitura dicen lo mismo (nombre, grupo, ritmo)', Object.keys(CATALOGO_PAGO).filter((id) => TEMAS_PAGO[id] && ['nombre', 'grupo', 'bpm', 'div'].some((k) => CATALOGO_PAGO[id][k] !== TEMAS_PAGO[id][k])), []);
  igual('Ningún tema de pago entre los básicos de la página', Object.keys(TEMAS_LIBRES_EXTRA).filter((id) => !TEMAS_LIBRES.has(id)), []);
  {
    const usuario = { id: 'aaaaaaaa-0000-0000-0000-000000000001' };
    const pedir = async ({ token = 'tk', permitido = true, mesa = '' } = {}) => {
      const llamadas = [];
      const fetchFn = async (url, op = {}) => {
        llamadas.push({ url, cuerpo: op.body });
        if (url.endsWith('/auth/v1/user')) return { ok: token === 'tk', json: async () => usuario, text: async () => '' };
        if (url.includes('/rpc/taller_musica_permitida')) return { ok: true, text: async () => JSON.stringify(permitido) };
        return { ok: false, text: async () => '' };
      };
      const r = { statusCode: 200, headers: {}, cuerpo: null };
      r.status = (c) => { r.statusCode = c; return r; }; r.setHeader = (k, v) => { r.headers[k] = v; }; r.json = (j) => { r.cuerpo = j; return r; };
      await crearHandlerMusica({ fetchFn, env: { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_x' } })({ method: 'GET', headers: token ? { authorization: `Bearer ${token}` } : {}, query: { mesa } }, r);
      return { r, llamadas };
    };
    const sin = await pedir({ token: '' });
    const vencida = await pedir({ token: 'otro' });
    const gratis = await pedir({ permitido: false });
    const paga = await pedir();
    const enMesa = await pedir({ mesa: '11111111-2222-3333-4444-555555555555' });
    const mesaRara = await pedir({ mesa: "x'; drop" });
    igual('Servidor: sin sesión 401, sesión vencida 401, cuenta gratis 403, con permiso 200', [sin.r.statusCode, vencida.r.statusCode, gratis.r.statusCode, paga.r.statusCode], [401, 401, 403, 200]);
    igual('Servidor: la cuenta gratis no recibe ninguna partitura', gratis.r.cuerpo?.temas, undefined);
    igual('Servidor: con permiso recibe todas', Object.keys(paga.r.cuerpo?.temas || {}).length, Object.keys(TEMAS_PAGO).length);
    igual('Servidor: sin guardar en caché', paga.r.headers['Cache-Control'], 'private, no-store');
    igual('Servidor: pregunta por la mesa (y solo si es un id válido)', [JSON.parse(enMesa.llamadas.find((l) => l.url.includes('permitida')).cuerpo).p_mesa, JSON.parse(mesaRara.llamadas.find((l) => l.url.includes('permitida')).cuerpo).p_mesa], ['11111111-2222-3333-4444-555555555555', null]);
  }
  igual('Avances: dos, que no son temas de pago ni salen en las listas', [AVANCES_MUSICA.length, AVANCES_MUSICA.filter((a) => TEMAS_PAGO[a.id] || ids.has(a.id)).length], [2, 0]);
  return { nombre: 'Música de la mesa', total, problemas };
}