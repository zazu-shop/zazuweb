// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\api\_lib\herramientasDm.js
// Herramientas (llamadas a funciones) para el DM IA: lo mismo que las órdenes @ de dmIa.js, pero con datos
// estructurados en vez de líneas de texto. Por ahora solo las usa el piloto (pruebas/ia/piloto.mjs), que compara
// las dos formas con el modelo real; herramientasADirectivas las traduce a las órdenes @ para que la mesa las
// procese igual que hoy.
import { instruccionesDm } from "./dmIa.js";

const txt = (description) => ({ type: "string", description });
const num = (description) => ({ type: "number", description });
const sn = (description) => ({ type: "boolean", description });
const enu = (vals, description) => ({ type: "string", enum: vals, description });
const fn = (name, description, properties, required = []) => ({ type: "function", function: { name, description, parameters: { type: "object", properties, required } } });

const LUGARES = ["aldea", "taberna", "mazmorra", "castillo", "cripta", "cueva", "bosque"];
const MARCAS = ["arbol", "sauce", "arbol muerto", "estatua", "monolito", "altar", "fuente", "portal", "pozo", "ruinas", "cristal", "hoguera", "penasco"];
const TRAMPAS = ["foso", "dardos", "pinchos", "red", "gas", "runa", "glifo", "alarma", "placa"];

/** Todas las herramientas: una por cada orden @ */
export const HERRAMIENTAS = [
  fn("pedir_tirada", "Pide UNA tirada y espera el resultado (el programa tira y suma la ficha). Como mucho una por respuesta.", {
    quien: txt("Nombre del personaje, varios separados por coma, «todos» o «voluntarios»"),
    tipo: enu(["prueba", "salvacion", "ataque", "iniciativa"], "Tipo de tirada"),
    que: txt("Habilidad o característica: Percepción, Atletismo, Destreza…"),
    cd: num("CD que fijas antes de ver el dado"),
    cd_oculta: sn("true si los jugadores no deben ver la CD"),
  }, ["quien", "tipo", "que"]),
  fn("prueba_de_grupo", "Prueba de grupo: aprueba si la mitad o más tiene éxito.", { que: txt("Habilidad"), cd: num("CD") }, ["que", "cd"]),
  fn("poner_ambiente", "Cambia el sonido ambiental.", { sonido: txt("1 o 2 palabras del lugar o momento: taberna, bosque, tensión…") }, ["sonido"]),
  fn("hablar_como_pnj", "Indica que en esta respuesta hablas como un PNJ (su diálogo va entre «comillas» en la narración y se lee con su voz).", { nombre: txt("Nombre del PNJ") }, ["nombre"]),
  fn("cambiar_escena", "El grupo (o una parte) llega a otro lugar: el programa crea el mapa. Úsala en la MISMA respuesta donde narras la llegada. Si vuelven a un lugar anterior, usa su mismo nombre.", {
    tipo: enu(LUGARES, "Tipo de lugar"),
    nombre: txt("Nombre del lugar"),
    quien: txt("«todos» o los nombres de los que van, si el grupo se separa"),
  }, ["tipo", "nombre"]),
  fn("poner_en_mapa", "Pone en el mapa a alguien que aparece AHORA en la escena (PNJ o enemigos). Úsala antes de iniciar_combate.", {
    nombre: txt("Nombre propio (vacío si no tiene)"),
    criatura: txt("Tipo: Aldeano, Posadero, Guardia, Bandido, Goblin, Lobo, Esqueleto…"),
    tipo: enu(["pnj", "enemigo"], "pnj o enemigo"),
    donde: txt("Zona del mapa o «cerca de <nombre>»"),
    cantidad: num("Cuántos (1 a 6)"),
    oculto: sn("true si está escondido o aún no lo ven"),
  }, ["criatura", "tipo"]),
  fn("marcar_lugar", "Dibuja grande y con nombre un lugar importante de la escena («el gran sauce»).", {
    nombre: txt("Nombre propio del lugar"), tipo: enu(MARCAS, "Qué es"), donde: txt("Zona del mapa"),
  }, ["nombre", "tipo"]),
  fn("poner_trampa", "Esconde una trampa (los jugadores no la ven).", { tipo: enu(TRAMPAS, "Tipo"), donde: txt("Zona del mapa") }, ["tipo"]),
  fn("iniciar_combate", "Empieza el combate: el programa pide iniciativa, mueve a los enemigos y resuelve los ataques.", {}),
  fn("presentes", "OBLIGATORIA en cada respuesta: quiénes hay en la escena ahora (los que se ven o están por actuar), aunque ya estén en el mapa. El programa agrega solo a los que faltan. Lista vacía si no hay nadie.", {
    lista: { type: "array", description: "Personas y criaturas en la escena", items: { type: "object", properties: {
      nombre: txt("Nombre propio (vacío si no tiene)"), tipo: txt("Tipo de criatura o PNJ: Noble, Aldeano, Bandido…"),
      cantidad: num("Cuántos"), enemigo: sn("true si es enemigo"), oculto: sn("true si está escondido"),
    }, required: ["tipo"] } },
  }, ["lista"]),
  fn("volver_hostil", "Un PNJ o grupo se vuelve enemigo (alguien lo ataca o él ataca): el programa empieza el combate.", { nombre: txt("Nombre") }, ["nombre"]),
  fn("cumplir_hito", "El grupo cumplió un hito de la trama: el programa reparte la experiencia.", { id: txt("id del hito"), px: num("PX por personaje"), texto: txt("Qué lograron") }, ["id", "texto"]),
  fn("terminar_historia", "La historia llegó a su final.", { texto: txt("Cómo terminó") }, ["texto"]),
  fn("hacer_dano", "Daño fuera de combate (caídas, venenos, trampas que narras).", { quien: txt("Nombre o «todos»"), dados: txt("2d6, 1d8+2 o un número"), tipo: txt("Tipo de daño"), motivo: txt("Qué pasó") }, ["quien", "dados"]),
  fn("curar", "Curación fuera de combate (pociones, PNJ que curan).", { quien: txt("Nombre"), dados: txt("2d4+2 o un número"), motivo: txt("Qué lo cura") }, ["quien", "dados"]),
  fn("cambiar_estado", "Pone o quita un estado.", { quien: txt("Nombre"), estado: txt("envenenado, asustado, derribado…"), poner: sn("true pone, false quita") }, ["quien", "estado", "poner"]),
  fn("dar_descanso", "Concede un descanso al terminar (lugar seguro, reglas 2024).", { tipo: enu(["corto", "largo"], "Tipo"), quien: txt("«todos» o nombres") }, ["tipo"]),
  fn("dar_botin", "Lo que encuentran o les pagan.", { quien: txt("Nombre o «todos»"), oro: num("Piezas de oro"), objetos: txt("Objetos separados por coma") }, ["quien"]),
  fn("dar_inspiracion", "Premia un gran momento (una vez por escena como mucho).", { quien: txt("Nombre"), motivo: txt("Qué hizo") }, ["quien"]),
  fn("cansancio", "Suma o quita niveles de cansancio.", { quien: txt("Nombre o «todos»"), niveles: num("1 o -1") }, ["quien", "niveles"]),
  fn("compra", "Cierra una compra con un mercader.", { quien: txt("Nombre"), objeto: txt("Objeto"), precio: num("Precio en po"), cantidad: num("Cantidad") }, ["quien", "objeto", "precio"]),
  fn("venta", "Cierra una venta a un mercader.", { quien: txt("Nombre"), objeto: txt("Objeto"), precio: num("Precio en po") }, ["quien", "objeto", "precio"]),
  fn("declarar_ataque", "En combate: un jugador dice que ataca con algo a alguien (si no tiró ya con sus cartas).", { quien: txt("Personaje"), con: txt("Arma o conjuro"), objetivo: txt("Enemigo") }, ["quien", "con", "objetivo"]),
];

/** Las de todos los turnos (las demás siguen como órdenes @): menos esquema que mandar en cada llamada */
export const NUCLEO = ["pedir_tirada", "hablar_como_pnj", "cambiar_escena", "poner_en_mapa", "marcar_lugar", "iniciar_combate", "presentes", "volver_hostil", "poner_ambiente"];

export function herramientasPara(cuales = "todas") {
  return cuales === "nucleo" ? HERRAMIENTAS.filter((h) => NUCLEO.includes(h.function.name)) : HERRAMIENTAS;
}

/**
 * Las instrucciones del DM sin el manual de las órdenes @ (lo reemplazan las herramientas). Con «nucleo», se
 * conserva el manual solo de las órdenes que no tienen herramienta.
 */
export function instruccionesConHerramientas(config = {}, cuales = "todas") {
  const base = instruccionesDm(config);
  const i = base.indexOf("\nFormato.");
  const reglas = (i > 0 ? base.slice(0, i) : base)
    .replace(/una @tirada/gi, "una tirada (pedir_tirada)").replace(/usa @hostil/g, "usa volver_hostil")
    .replace(/las órdenes @/g, "las herramientas").replace(/@(\w+)/g, "$1");
  const comun = [
    "",
    "Formato. Escribe tu narración como texto normal de la respuesta. Para lo que necesites del programa (tiradas, mapa, PNJ, combate, botín…) usa las herramientas, en la MISMA respuesta que la narración: no esperes su resultado para narrar, salvo el de una tirada.",
    "En cada respuesta llama a «presentes» con quiénes hay en la escena. Cada persona o criatura que aparece ahora va también con poner_en_mapa; los enemigos, antes de iniciar_combate.",
    "Usa los nombres de zona que te da el programa. Coloca solo lo que el grupo podría encontrar pronto.",
  ];
  if (cuales !== "nucleo") return [reglas, ...comun].join("\n");
  // Las órdenes @ que no tienen herramienta en el núcleo: su línea del manual original
  const fuera = ["@grupo", "@trampa", "@hito", "@fin", "@dano", "@cura", "@estado", "@descanso", "@botin", "@inspiracion", "@cansancio", "@compra", "@ataque"];
  const manual = base.split("\n").filter((l) => fuera.some((o) => l.startsWith(o)));
  return [reglas, ...comun, "Para lo demás, añade AL FINAL una línea por orden, así:", ...manual].join("\n");
}

const limpio = (v) => String(v ?? "").replace(/["\n\r]+/g, " ").replace(/\s{2,}/g, " ").trim();
const arg = (k, v) => (v === undefined || v === null || v === "" ? "" : ` ${k}="${limpio(v)}"`);
const argsDe = (c) => {
  const a = c?.function?.arguments ?? c?.arguments ?? {};
  if (typeof a === "string") { try { return JSON.parse(a) || {}; } catch { return null; } }
  return a && typeof a === "object" ? a : {};
};

/**
 * Traduce las llamadas a herramientas a las órdenes @ de siempre (una por línea), para que la mesa las procese
 * igual. Las llamadas con argumentos rotos o desconocidas van a «errores».
 * @returns {{ lineas: string[], errores: string[] }}
 */
export function herramientasADirectivas(llamadas = []) {
  const lineas = []; const errores = [];
  for (const c of llamadas || []) {
    const nombre = c?.function?.name || c?.name || "";
    const a = argsDe(c);
    if (!a) { errores.push(`${nombre}: argumentos que no son JSON`); continue; }
    switch (nombre) {
      case "pedir_tirada": lineas.push(`@tirada${arg("quien", a.quien)}${arg("tipo", a.tipo)}${arg("que", a.que)}${a.cd_oculta && a.cd ? ` cd=? cdoculta=${Number(a.cd) || ""}` : arg("cd", a.cd)}`); break;
      case "prueba_de_grupo": lineas.push(`@grupo${arg("que", a.que)}${arg("cd", a.cd)}`); break;
      case "poner_ambiente": lineas.push(`@ambiente ${limpio(a.sonido)}`); break;
      case "hablar_como_pnj": lineas.push(`@pnj${arg("nombre", a.nombre)} habla`); break;
      case "cambiar_escena": lineas.push(`@escena${arg("tipo", a.tipo)}${arg("nombre", a.nombre)}${arg("quien", a.quien)}`); break;
      case "poner_en_mapa": lineas.push(`@pon${arg("nombre", a.nombre)}${arg("criatura", a.criatura)}${arg("tipo", a.tipo)}${arg("donde", a.donde)}${arg("cantidad", a.cantidad)}${a.oculto ? " oculto=si" : ""}`); break;
      case "marcar_lugar": lineas.push(`@marca${arg("nombre", a.nombre)}${arg("tipo", a.tipo)}${arg("donde", a.donde)}`); break;
      case "poner_trampa": lineas.push(`@trampa${arg("tipo", a.tipo)}${arg("donde", a.donde)}`); break;
      case "iniciar_combate": lineas.push("@combate"); break;
      case "presentes": {
        const l = Array.isArray(a.lista) ? a.lista : [];
        const partes = l.map((x) => {
          const tipo = limpio(x?.tipo || x?.criatura).replace(/[,;=]/g, " ");
          if (!tipo) return "";
          const n = limpio(x?.nombre).replace(/[,;=]/g, " ");
          return `${n ? `${n}=` : ""}${tipo}${Number(x?.cantidad) > 1 ? ` x${Math.min(6, Number(x.cantidad))}` : ""}${x?.enemigo ? " enemigo" : ""}${x?.oculto ? " oculto" : ""}`;
        }).filter(Boolean);
        lineas.push(`@presentes ${partes.join(", ") || "nadie"}`); break;
      }
      case "volver_hostil": lineas.push(`@hostil${arg("nombre", a.nombre)}`); break;
      case "cumplir_hito": lineas.push(`@hito${arg("id", a.id)}${arg("px", a.px)}${arg("texto", a.texto)}`); break;
      case "terminar_historia": lineas.push(`@fin${arg("texto", a.texto)}`); break;
      case "hacer_dano": lineas.push(`@dano${arg("quien", a.quien)}${arg("dados", a.dados)}${arg("tipo", a.tipo)}${arg("motivo", a.motivo)}`); break;
      case "curar": lineas.push(`@cura${arg("quien", a.quien)}${arg("dados", a.dados)}${arg("motivo", a.motivo)}`); break;
      case "cambiar_estado": lineas.push(`@estado${arg("quien", a.quien)}${arg("estado", a.estado)} on=${a.poner === false ? "no" : "si"}`); break;
      case "dar_descanso": lineas.push(`@descanso${arg("tipo", a.tipo)}${arg("quien", a.quien)}`); break;
      case "dar_botin": lineas.push(`@botin${arg("quien", a.quien)}${arg("oro", a.oro)}${arg("objeto", a.objetos)}`); break;
      case "dar_inspiracion": lineas.push(`@inspiracion${arg("quien", a.quien)}${arg("motivo", a.motivo)}`); break;
      case "cansancio": lineas.push(`@cansancio${arg("quien", a.quien)}${arg("niveles", a.niveles)}`); break;
      case "compra": lineas.push(`@compra${arg("quien", a.quien)}${arg("objeto", a.objeto)}${arg("precio", a.precio)}${arg("cantidad", a.cantidad)}`); break;
      case "venta": lineas.push(`@venta${arg("quien", a.quien)}${arg("objeto", a.objeto)}${arg("precio", a.precio)}`); break;
      case "declarar_ataque": lineas.push(`@ataque${arg("quien", a.quien)}${arg("con", a.con)}${arg("objetivo", a.objetivo)}`); break;
      default: errores.push(`herramienta desconocida: ${nombre || "(sin nombre)"}`);
    }
  }
  return { lineas, errores };
}