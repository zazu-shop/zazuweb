// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\retro\retroCuenta.js
// Guarda el modo retro en la cuenta (en los datos del usuario de Supabase, sin tablas nuevas) y lo trae al
// iniciar sesión. Gana el cambio más reciente, venga del navegador o de la cuenta.
import { supabase } from '../../../../lib/supabaseClient';
import { engancharCuenta, ponerRetro, marcaRetro, leerRetro } from './retro';

let listo = false;
export function sincronizarRetro() {
  if (listo) return;
  listo = true;
  const traer = (user) => {
    const v = user?.user_metadata?.zazu_retro;
    if (v && typeof v === 'object' && Number(v.t) > marcaRetro()) ponerRetro(v.m, { t: Number(v.t), desdeCuenta: true });
    else if (user && marcaRetro() && (!v || Number(v.t) < marcaRetro())) subir({ m: leerRetro(), t: marcaRetro() });
  };
  const subir = async (v) => {
    try {
      const { data } = await supabase.auth.getSession();
      if (data?.session) await supabase.auth.updateUser({ data: { zazu_retro: v } });
    } catch { /* sin conexión: queda en este navegador */ }
  };
  engancharCuenta(subir);
  supabase.auth.getSession().then(({ data }) => traer(data?.session?.user)).catch(() => {});
  supabase.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_IN') traer(s?.user); });
}