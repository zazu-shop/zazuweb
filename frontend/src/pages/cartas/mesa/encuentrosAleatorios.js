// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\encuentrosAleatorios.js
// Encuentros aleatorios por zona: una tabla de d20 por tipo de lugar (camino, bosque, cueva, cripta, costa, mar,
// nieve, ciudad, mazmorra). Cada escena toma la suya por su nombre (el DM puede cambiarla y queda guardada para
// esa escena). Primero se puede tirar si hay encuentro (1 en d6) y luego en la tabla; lo que sale se pone en el
// mapa con un toque, cerca del grupo. Las criaturas son del SRD 5.2.1 (id del bestiario) con nombre en español.

// Fila: de–a en el d20, texto (paráfrasis propia) y criaturas [idSrd, cantidad, nombre]
const F = (de, a, texto, cria = []) => ({ de, a, texto, cria: cria.map(([id, n, nom]) => ({ id: `srd-${id}`, n, nom })) });

export const ZONAS_ENCUENTRO = {
  camino: { nombre: 'Camino', filas: [
    F(1, 4, 'Nada: el camino sigue tranquilo.'),
    F(5, 6, 'Un buhonero con su mula pide compañía hasta el próximo pueblo.'),
    F(7, 9, 'Bandidos cortan el paso y exigen un peaje.', [['bandit', 4, 'Bandido']]),
    F(10, 11, 'Una patrulla de guardias pide nombres y destino.', [['guard', 3, 'Guardia']]),
    F(12, 13, 'Lobos siguen al grupo desde la linde.', [['wolf', 3, 'Lobo']]),
    F(14, 15, 'Goblins emboscados tras un carro volcado.', [['goblin-warrior', 4, 'Goblin']]),
    F(16, 17, 'Un jabalí furioso embiste desde los matorrales.', [['boar', 2, 'Jabalí']]),
    F(18, 19, 'Un jefe bandido y su banda, mejor armados que de costumbre.', [['bandit-captain', 1, 'Jefe bandido'], ['bandit', 3, 'Bandido']]),
    F(20, 20, 'Un ogro hambriento revuelve los restos de una caravana.', [['ogre', 1, 'Ogro']]),
  ] },
  bosque: { nombre: 'Bosque', filas: [
    F(1, 4, 'Nada: solo pájaros y viento entre las hojas.'),
    F(5, 6, 'Un ciervo blanco cruza y se detiene a mirar al grupo.'),
    F(7, 9, 'Una manada de lobos rodea el claro.', [['wolf', 4, 'Lobo']]),
    F(10, 11, 'Telarañas entre los troncos: arañas gigantes acechan arriba.', [['giant-spider', 2, 'Araña gigante']]),
    F(12, 13, 'Un oso pardo defiende su territorio.', [['brown-bear', 1, 'Oso pardo']]),
    F(14, 15, 'Exploradores goblin montan una trampa de lazo.', [['goblin-warrior', 3, 'Goblin'], ['goblin-boss', 1, 'Jefe goblin']]),
    F(16, 17, 'Un enjambre de avispas gigantes sale de un tronco hueco.', [['giant-wasp', 3, 'Avispa gigante']]),
    F(18, 19, 'Un búho oso persigue a algo… y ahora al grupo.', [['owlbear', 1, 'Búho oso']]),
    F(20, 20, 'Lobos terribles guiados por un huargo.', [['dire-wolf', 2, 'Lobo terrible'], ['worg', 1, 'Huargo']]),
  ] },
  cueva: { nombre: 'Cueva o mina', filas: [
    F(1, 4, 'Nada: goteo de agua y eco de pasos.'),
    F(5, 6, 'Un derrumbe reciente bloquea a medias el paso.'),
    F(7, 9, 'Murciélagos gigantes se despiertan con la luz.', [['giant-bat', 3, 'Murciélago gigante']]),
    F(10, 11, 'Un ciempiés gigante sale de una grieta.', [['giant-centipede', 3, 'Ciempiés gigante']]),
    F(12, 13, 'Un manto oscuro cae del techo.', [['darkmantle', 2, 'Manto oscuro']]),
    F(14, 15, 'Kóbolds mineros defienden su veta.', [['kobold-warrior', 5, 'Kóbold']]),
    F(16, 17, 'Un cieno gris se confunde con la roca húmeda.', [['gray-ooze', 1, 'Cieno gris']]),
    F(18, 19, 'Un grick se esconde en un pozo lateral.', [['grick', 1, 'Grick']]),
    F(20, 20, 'Una jalea ocre avanza por la galería.', [['ochre-jelly', 1, 'Jalea ocre']]),
  ] },
  cripta: { nombre: 'Cripta o cementerio', filas: [
    F(1, 4, 'Nada: polvo y silencio.'),
    F(5, 6, 'Un frío repentino apaga una antorcha.'),
    F(7, 9, 'Esqueletos se levantan de sus nichos.', [['skeleton', 4, 'Esqueleto']]),
    F(10, 11, 'Zombis arrastran los pies hacia la luz.', [['zombie', 3, 'Zombi']]),
    F(12, 13, 'Necrófagos rondan una tumba abierta.', [['ghoul', 2, 'Necrófago']]),
    F(14, 15, 'Una sombra se separa de la pared.', [['shadow', 2, 'Sombra']]),
    F(16, 17, 'Ratas en enjambre salen de un osario.', [['swarm-of-rats', 2, 'Enjambre de ratas']]),
    F(18, 19, 'Un espectro vigila el pasillo.', [['specter', 1, 'Espectro']]),
    F(20, 20, 'Un tumulario y sus esqueletos custodian la cámara.', [['wight', 1, 'Tumulario'], ['skeleton', 2, 'Esqueleto']]),
  ] },
  costa: { nombre: 'Costa o muelle', filas: [
    F(1, 4, 'Nada: gaviotas y marea.'),
    F(5, 6, 'Restos de un naufragio en la arena; algo brilla entre ellos.'),
    F(7, 9, 'Cangrejos gigantes salen de las rocas.', [['giant-crab', 4, 'Cangrejo gigante']]),
    F(10, 11, 'Contrabandistas descargan un bote a escondidas.', [['bandit', 3, 'Contrabandista'], ['tough', 1, 'Matón']]),
    F(12, 13, 'Arpías cantan desde un acantilado.', [['harpy', 2, 'Arpía']]),
    F(14, 15, 'Sahuagin suben con la marea.', [['sahuagin-warrior', 3, 'Sahuagin']]),
    F(16, 17, 'Piratas reclaman el lugar como suyo.', [['pirate', 3, 'Pirata']]),
    F(18, 19, 'Una bruja del mar ofrece un trato bajo el muelle.', [['sea-hag', 1, 'Bruja del mar']]),
    F(20, 20, 'Un merrow arrastra a alguien hacia el agua.', [['merrow', 1, 'Merrow']]),
  ] },
  mar: { nombre: 'Mar abierto', filas: [
    F(1, 5, 'Nada: buen viento.'),
    F(6, 7, 'Calma chicha: el barco no avanza en horas.'),
    F(8, 10, 'Tiburones rodean el casco.', [['reef-shark', 3, 'Tiburón de arrecife']]),
    F(11, 12, 'Un pulpo gigante se aferra a la borda.', [['giant-octopus', 1, 'Pulpo gigante']]),
    F(13, 14, 'Sahuagin trepan por el ancla.', [['sahuagin-warrior', 4, 'Sahuagin']]),
    F(15, 16, 'Un barco pirata se acerca con la bandera negra.', [['pirate', 4, 'Pirata']]),
    F(17, 18, 'Un tiburón cazador sigue la estela.', [['hunter-shark', 1, 'Tiburón cazador']]),
    F(19, 19, 'Una orca embiste el casco.', [['killer-whale', 1, 'Orca']]),
    F(20, 20, 'Un plesiosaurio sale de la niebla.', [['plesiosaurus', 1, 'Plesiosaurio']]),
  ] },
  nieve: { nombre: 'Nieve o montaña', filas: [
    F(1, 4, 'Nada: el viento borra las huellas.'),
    F(5, 6, 'La ventisca obliga a buscar refugio.'),
    F(7, 9, 'Lobos hambrientos siguen al grupo.', [['wolf', 4, 'Lobo']]),
    F(10, 11, 'Cabras gigantes bloquean el sendero de cornisa.', [['giant-goat', 2, 'Cabra gigante']]),
    F(12, 13, 'Un oso polar sale de una cueva de hielo.', [['polar-bear', 1, 'Oso polar']]),
    F(14, 15, 'Mefits de hielo juegan con los viajeros.', [['ice-mephit', 3, 'Mefit de hielo']]),
    F(16, 17, 'Un lobo invernal guía a su manada.', [['winter-wolf', 1, 'Lobo invernal'], ['wolf', 2, 'Lobo']]),
    F(18, 19, 'Un ettercap ha tejido el paso entre dos pinos.', [['ettercap', 1, 'Ettercap'], ['giant-spider', 1, 'Araña gigante']]),
    F(20, 20, 'Un dragón blanco joven reclama el valle.', [['white-dragon-wyrmling', 1, 'Dragón blanco joven']]),
  ] },
  ciudad: { nombre: 'Ciudad, aldea o posada', filas: [
    F(1, 5, 'Nada fuera de lo común.'),
    F(6, 7, 'Un carterista roza a alguien del grupo.'),
    F(8, 9, 'Un noble arrogante exige paso.', [['noble', 1, 'Noble'], ['guard', 2, 'Guardia']]),
    F(10, 11, 'Una pelea de taberna estalla a su alrededor.', [['tough', 3, 'Matón']]),
    F(12, 13, 'La guardia busca a alguien que se parece a un personaje.', [['guard', 4, 'Guardia']]),
    F(14, 15, 'Un espía sigue al grupo desde hace rato.', [['spy', 1, 'Espía']]),
    F(16, 17, 'Ratas gigantes salen de una alcantarilla.', [['giant-rat', 5, 'Rata gigante']]),
    F(18, 19, 'Cultistas reparten panfletos… y vigilan.', [['cultist', 3, 'Cultista'], ['cultist-fanatic', 1, 'Fanático']]),
    F(20, 20, 'Un hombre rata ataca en un callejón.', [['wererat', 1, 'Hombre rata']]),
  ] },
  mazmorra: { nombre: 'Mazmorra, torre o templo', filas: [
    F(1, 4, 'Nada: la antorcha chisporrotea.'),
    F(5, 6, 'Ruido de piedra: algo se movió en otra sala.'),
    F(7, 9, 'Estirges revolotean desde el techo.', [['stirge', 4, 'Estirge']]),
    F(10, 11, 'Una armadura animada cobra vida.', [['animated-armor', 1, 'Armadura animada']]),
    F(12, 13, 'Un cofre que no debería estar aquí.', [['mimic', 1, 'Mímico']]),
    F(14, 15, 'Un monstruo herrumbroso olfatea el metal.', [['rust-monster', 1, 'Monstruo herrumbroso']]),
    F(16, 17, 'Hobgoblins en ronda de guardia.', [['hobgoblin-warrior', 3, 'Hobgoblin']]),
    F(18, 19, 'Un cubo gelatinoso limpia el pasillo.', [['gelatinous-cube', 1, 'Cubo gelatinoso']]),
    F(20, 20, 'Un fuego fatuo atrae al grupo hacia una trampa.', [['will-o-wisp', 1, 'Fuego fatuo']]),
  ] },
};

export const ZONAS_LISTA = Object.entries(ZONAS_ENCUENTRO).map(([k, z]) => [k, z.nombre]);

// La zona que le corresponde a una escena por sus palabras (el DM puede elegir otra)
const PISTAS = [
  ['mar', /\b(mar|barco|gale[oó]n|cubierta|nav[ií]o|kraken|alta mar|traves[ií]a)\b/i],
  ['costa', /\b(costa|playa|muelle|puerto|isla|acantilado|naufragio|arrecife)\b/i],
  ['nieve', /\b(nieve|hielo|helad|ventisca|monta[nñ]a|glaciar|cumbre)/i],
  ['cripta', /\b(cripta|cementerio|tumba|mausoleo|osario|capilla|panteón|necr)/i],
  ['cueva', /\b(cueva|caverna|mina|t[uú]nel|galer[ií]a|gruta)/i],
  ['mazmorra', /\b(mazmorra|torre|templo|laboratorio|pasillo|calabozo|fortaleza|ruinas?|volc[aá]n|sal[oó]n)/i],
  ['bosque', /\b(bosque|arboleda|selva|claro|espesura)/i],
  ['ciudad', /\b(ciudad|aldea|pueblo|posada|taberna|calle|mercado|mansi[oó]n|granero|plaza|capital)/i],
  ['camino', /\b(camino|sendero|ruta|emboscada|campamento|r[ií]o)/i],
];
export function zonaDeEscena(esc) {
  if (esc?.zonaEnc && ZONAS_ENCUENTRO[esc.zonaEnc]) return esc.zonaEnc;
  const t = `${esc?.nombre || ''} ${esc?.resumen || ''}`;
  return PISTAS.find(([, re]) => re.test(t))?.[0] || 'camino';
}

export const filaDe = (zona, d20) => (ZONAS_ENCUENTRO[zona]?.filas || []).find((f) => d20 >= f.de && d20 <= f.a) || null;
export const hayEncuentro = (d6, umbral = 1) => d6 <= umbral;
export const textoCriaturas = (fila) => (fila?.cria || []).map((c) => `${c.n > 1 ? `${c.n} × ` : ''}${c.nom}`).join(', ');

// Dónde ponerlos: a unas casillas del grupo, del lado con más espacio (el que llama busca casillas libres)
export function puntoDeAparicion(nv, pjs, dist = 6) {
  const enNv = (pjs || []).filter((p) => p.pos?.tn === nv.id);
  if (!enNv.length) return [Math.floor(nv.w / 2), Math.floor(nv.h / 2)];
  const cx = Math.round(enNv.reduce((s, p) => s + p.pos.tx, 0) / enNv.length);
  const cy = Math.round(enNv.reduce((s, p) => s + p.pos.ty, 0) / enNv.length);
  const opciones = [[cx + dist, cy], [cx - dist, cy], [cx, cy + dist], [cx, cy - dist]];
  const dentro = opciones.find(([x, y]) => x >= 0 && y >= 0 && x < nv.w && y < nv.h);
  const [x, y] = dentro || [cx, cy];
  return [Math.max(0, Math.min(nv.w - 1, x)), Math.max(0, Math.min(nv.h - 1, y))];
}

// El nivel donde está la mayor parte del grupo
export function nivelDelGrupo(tactico, pjs) {
  const niveles = tactico?.niveles || [];
  const cuenta = new Map();
  for (const p of pjs || []) if (p.pos?.tn) cuenta.set(p.pos.tn, (cuenta.get(p.pos.tn) || 0) + 1);
  const [mejor] = [...cuenta.entries()].sort((a, b) => b[1] - a[1])[0] || [];
  return niveles.find((n) => n.id === mejor) || niveles[0] || null;
}