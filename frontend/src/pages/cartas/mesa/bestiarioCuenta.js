// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\bestiarioCuenta.js
// Bestiario propio del DM guardado en su cuenta (mesa_plantillas, tipo 'criatura': una sola fila).
// La fila guarda { lista, encuentros, fav, recientes }: sus criaturas, los encuentros armados, las
// favoritas y las últimas que puso. El navegador guarda una copia para abrir al instante y para jugar
// sin conexión; la cuenta manda. La primera vez que un navegador sincroniza, sus criaturas que la cuenta
// no tenga se suman (no se pierden).
import { mesaApi } from '../../../lib/mesaService';

const CLAVE = 'zazu_bestiario';
const CLAVE_EXTRA = 'zazu_bestiario_extra';
const CLAVE_SYNC = 'zazu_bestiario_sync';
const NOMBRE = 'Mi bestiario';
let fila = null; // id de la fila en la cuenta
let espera = null;
let lista = null;
let extra = null;

const leer = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
export const leerLocal = () => leer(CLAVE, []);
export const leerExtraLocal = () => ({ encuentros: [], fav: [], recientes: [], ...leer(CLAVE_EXTRA, {}) });
const yaSincronizado = () => { try { return localStorage.getItem(CLAVE_SYNC) === '1'; } catch { return false; } };
const marcarSincronizado = () => { try { localStorage.setItem(CLAVE_SYNC, '1'); } catch { /* sin almacenamiento */ } };
const unir = (a = [], b = [], clave = (x) => x) => { const ids = new Set(a.map(clave)); return [...a, ...b.filter((x) => !ids.has(clave(x)))]; };

// Trae el bestiario de la cuenta. Devuelve { lista, extra, enCuenta }; si no hay sesión o falla, la copia local.
export async function traerBestiario() {
  const local = leerLocal();
  const extraLocal = leerExtraLocal();
  lista = local; extra = extraLocal;
  try {
    const api = mesaApi();
    const filas = await api.plantillas();
    const f = filas.find((x) => x.tipo === 'criatura');
    if (f) {
      fila = f.id;
      let l = Array.isArray(f.datos?.lista) ? f.datos.lista : [];
      let e = { encuentros: f.datos?.encuentros || [], fav: f.datos?.fav || [], recientes: f.datos?.recientes || [] };
      if (!yaSincronizado()) { // primera vez en este navegador: sumar lo que solo estaba aquí
        const antes = JSON.stringify([l, e]);
        l = unir(l, local, (x) => x.id).slice(0, 300);
        e = { encuentros: unir(e.encuentros, extraLocal.encuentros, (x) => x.id).slice(0, 60), fav: unir(e.fav, extraLocal.fav).slice(0, 200), recientes: e.recientes.length ? e.recientes : extraLocal.recientes };
        if (JSON.stringify([l, e]) !== antes) await api.actualizarPlantilla(fila, { datos: { ...e, lista: l } });
      }
      lista = l; extra = e;
      escribir(CLAVE, l); escribir(CLAVE_EXTRA, e); marcarSincronizado();
      return { lista: l, extra: e, enCuenta: true };
    }
    if (local.length || extraLocal.encuentros.length || extraLocal.fav.length) fila = await api.guardarPlantilla('criatura', NOMBRE, { ...extraLocal, lista: local });
    marcarSincronizado();
    return { lista: local, extra: extraLocal, enCuenta: true };
  } catch {
    return { lista: local, extra: extraLocal, enCuenta: false };
  }
}

// Sube la fila completa un momento después del último cambio (agrupa cambios seguidos)
function subir(alFallar) {
  clearTimeout(espera);
  espera = setTimeout(async () => {
    const datos = { ...(extra || leerExtraLocal()), lista: lista || leerLocal() };
    try {
      const api = mesaApi();
      if (fila) await api.actualizarPlantilla(fila, { datos });
      else fila = await api.guardarPlantilla('criatura', NOMBRE, datos);
    } catch { alFallar?.(); }
  }, 800);
}

// Guarda las criaturas: al instante en el navegador y luego en la cuenta
export function guardarBestiario(l, alFallar) {
  lista = l; escribir(CLAVE, l); subir(alFallar);
}

// Guarda encuentros, favoritas o recientes (lo demás de la fila no cambia)
export function guardarExtra(cambio, alFallar) {
  extra = { ...(extra || leerExtraLocal()), ...cambio };
  escribir(CLAVE_EXTRA, extra); subir(alFallar);
  return extra;
}