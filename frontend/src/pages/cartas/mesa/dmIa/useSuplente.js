// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\useSuplente.js
// Modo narrativo sin el dueño: el jugador que hace de relevo toma el lugar del DM en la base (escena, criaturas,
// combate, notas del DM) mientras el dueño no está. El permiso dura 3 minutos y se renueva cada minuto: si el relevo
// se va, vence solo y el siguiente lo toma. El dueño, al volver, lo suelta. Una llamada por minuto, de un solo
// navegador: casi nada de tráfico. Sin el SQL de la fase 5, devuelve siempre false y todo sigue como antes.
import { useEffect, useRef, useState } from 'react';
import { quienRelevo } from './directivas';

const CADA = 60000;

export default function useSuplente({ activo, mesa, uid, presentes, participantes, api }) {
  const [suplente, setSuplente] = useState(false);
  const tengo = useRef(false);
  const mesaId = mesa?.id || null;
  const dueno = mesa?.dm_id || null;
  const relevo = activo && mesaId ? quienRelevo(dueno, presentes, participantes) : null;
  const soyDueno = !!uid && uid === dueno;
  const debo = !!uid && !soyDueno && relevo === uid;

  // El dueño de vuelta: suelta cualquier relevo que haya quedado (no hace falta esperar a que venza)
  useEffect(() => {
    if (activo && mesaId && soyDueno && relevo === uid) api.relevoDm?.(mesaId, false).catch(() => {});
  }, [activo, mesaId, soyDueno, relevo === uid]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!debo || !api.relevoDm) return undefined;
    let vivo = true;
    const pedir = async () => {
      let hasta = null;
      try { hasta = await api.relevoDm(mesaId, true); } catch { hasta = null; }
      if (!vivo) return;
      tengo.current = !!hasta;
      setSuplente(!!hasta);
    };
    pedir();
    const t = setInterval(pedir, CADA);
    return () => {
      vivo = false; clearInterval(t);
      if (tengo.current) { tengo.current = false; api.relevoDm(mesaId, false).catch(() => {}); }
      setSuplente(false);
    };
  }, [debo, mesaId]); // eslint-disable-line react-hooks/exhaustive-deps

  return debo && suplente;
}