// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\useVision.js
// Visión del mapa en un Web Worker. Mientras llega el cálculo nuevo se sigue mostrando el anterior de la misma
// persona; la primera vez (sin nada que mostrar) se calcula aquí mismo para que el mapa nunca aparezca sin niebla.
// Sin soporte de workers (o si el worker falla) todo se calcula en la página, como antes.
import { useEffect, useMemo, useRef, useState } from 'react';
import { lucesDe } from './reglasTablero';
import { pedidoVision, leerVision, guardarVision, calcularVision, SIN_VISTA, puedeMirar } from './visionMesa';

let obrero = null;
let sinObrero = typeof Worker === 'undefined';
let sec = 0;
const esperando = new Map(); // id → resolver
const enCurso = new Map(); // firma → promesa (no se pide dos veces lo mismo)

function elObrero() {
  if (obrero || sinObrero) return obrero;
  try {
    obrero = new Worker(new URL('./vision.worker.js', import.meta.url), { type: 'module' });
    obrero.onmessage = (e) => {
      const { id, firma, claves, error } = e.data || {};
      const listo = esperando.get(id);
      esperando.delete(id);
      listo?.(error ? null : guardarVision(firma, new Set(claves)));
    };
    obrero.onerror = () => {
      sinObrero = true; obrero = null;
      esperando.forEach((listo) => listo(null)); esperando.clear();
    };
  } catch {
    sinObrero = true; obrero = null;
  }
  return obrero;
}

export function pedirVision(pedido) {
  const ya = leerVision(pedido.firma);
  if (ya) return Promise.resolve(ya);
  if (enCurso.has(pedido.firma)) return enCurso.get(pedido.firma);
  const w = elObrero();
  const p = (w
    ? new Promise((listo) => { const id = ++sec; esperando.set(id, listo); w.postMessage({ id, pedido }); })
    : Promise.resolve(null)
  ).then((v) => v || calcularVision(pedido)).finally(() => enCurso.delete(pedido.firma));
  enCurso.set(pedido.firma, p);
  return p;
}

// Casillas que ve «obs» en el piso «nv». null = sin niebla (inactivo).
export function useVision(nv, obs, { radio = Infinity, diagonales = 'normal', conLuces = false, activo = true } = {}) {
  const mira = activo && puedeMirar(nv, obs);
  const pedido = useMemo(
    () => (mira ? pedidoVision(nv, obs, { radio, diagonales, luces: conLuces ? lucesDe(nv) : [] }) : null),
    [mira, nv, obs, radio, diagonales, conLuces],
  );
  const ultimo = useRef(null);
  const [, setListo] = useState(0);

  let vis = null;
  if (pedido) {
    vis = leerVision(pedido.firma);
    if (!vis && ultimo.current?.sujeto === pedido.sujeto) vis = ultimo.current.vis;
    if (!vis) vis = calcularVision(pedido);
    ultimo.current = { sujeto: pedido.sujeto, vis };
  }

  useEffect(() => {
    if (!pedido || leerVision(pedido.firma)) return undefined;
    let vivo = true;
    pedirVision(pedido).then(() => { if (vivo) setListo((n) => n + 1); });
    return () => { vivo = false; };
  }, [pedido]);

  if (!activo) return null;
  return pedido ? vis : SIN_VISTA;
}