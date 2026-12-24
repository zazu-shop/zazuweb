// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\musica.prueba.js
// Música de la mesa: qué tema suena según el lugar, la hora, el combate y lo que elija el DM; qué eventos traen
// los golpes del 20 y el 1 natural (solo en ataques) y cómo terminó un combate.
import { temaMusica, golpesDeEventos, finalDeCombate, tieneTrono, MUSICA_DE_AMBIENTE } from '../../src/pages/cartas/mesa/musicaMesa';
import { TEMAS_MUSICA, GOLPES_MUSICA } from '../../src/pages/cartas/comun/retro/musica8bit';
import { AMBIENTES } from '../../src/pages/cartas/mesa/reglasTablero';

export default function probar() {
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
  return { nombre: 'Música de la mesa', total, problemas };
}