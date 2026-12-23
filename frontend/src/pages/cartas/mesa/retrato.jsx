// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\retrato.jsx
// Retrato de una ficha fuera del mapa (listas, turnos, cartas): su arte, su sprite de pixel art (si el DM activó
// el estilo pixel art) o su ícono de trazo.
import { ICONOS } from './npdGenericos';
import { SpriteSvg, spriteDeFicha, haySprite } from './sprites';
import { useArte } from '../../../lib/arteCache';

let pixelActivo = true; // el pixel art es el estilo del juego
// MesaJuego lo pone en cada render según lo que eligió el DM (como el modo de salud de los enemigos)
export const ponerPixel = (v) => { pixelActivo = !!v; };
export const pixelOn = () => pixelActivo;

// Imagen de arte servida desde la caché del navegador (se descarga una sola vez)
export function ImgArte({ src, alt = '', ...resto }) {
  const local = useArte(src);
  return local ? <img src={local} alt={alt} {...resto} /> : <span className={resto.className} aria-hidden="true" />;
}

// En modo retro el retrato es el sprite de pixel art (el mismo del mapa): un arte en colores, pasado a dos tonos,
// queda como una mancha
export const enRetro = () => typeof document !== 'undefined' && !!document.documentElement.dataset.retro;
// El juego es pixel art: las fichas (listas, turnos, foco, grupo) usan el sprite del mapa en todos los modos
const spriteRetro = (datos) => { if (!pixelActivo && !enRetro()) return ''; const k = spriteDeFicha(datos); return k && haySprite(k) ? k : ''; };

// Avatar redondo de las listas (grupo, últimas tiradas): sprite en retro, si no su arte, si no la inicial
export function RetratoAva({ datos = {} }) {
  const k = spriteRetro(datos);
  if (k) return <SpriteSvg k={k} className="zpx zr-sprite" />;
  if (datos.arte && !String(datos.arte).startsWith('vec:')) return <ImgArte src={datos.arte} loading="lazy" />;
  return String(datos.nombre || '?').slice(0, 1);
}

export default function Retrato({ datos = {}, className = '', iconoClase = '' }) {
  const kr = spriteRetro(datos);
  if (kr) return <SpriteSvg k={kr} className={`zpx zr-sprite ${className}`} />;
  // El arte del personaje manda en cartas y listas; en modo pixel, quien no tiene arte usa su sprite
  if (datos.arte && !String(datos.arte).startsWith('vec:')) return <ImgArte src={datos.arte} loading="lazy" decoding="async" className={className} onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />;
  const k = pixelActivo ? spriteDeFicha(datos) : '';
  if (k && haySprite(k)) return <SpriteSvg k={k} className={`zpx ${className}`} />;
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={iconoClase}><path d={ICONOS[datos.icono] || ICONOS.humanoide} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}