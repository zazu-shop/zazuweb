// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [esAdmin, setEsAdmin] = useState(false);
  // De qué usuario es la respuesta de is_admin: mientras no coincida con la sesión,
  // todavía no se sabe si es admin (evita el rebote entre /admin/login y el panel)
  const [adminDe, setAdminDe] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setCargando(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCargando(false);
    });
    // Sin llamadas a Supabase dentro del aviso (pueden trabarse): solo se guarda la sesión
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nuevaSession) => {
      setSession(nuevaSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // is_admin una sola vez por usuario (no en cada renovación del token)
  const userId = session?.user?.id || null;
  useEffect(() => {
    if (!supabase || !userId) {
      setEsAdmin(false);
      setAdminDe(null);
      return;
    }
    let activo = true;
    supabase.rpc("is_admin").then(({ data }) => {
      if (!activo) return;
      setEsAdmin(Boolean(data));
      setAdminDe(userId);
    }, () => {
      if (!activo) return;
      setEsAdmin(false);
      setAdminDe(userId);
    });
    return () => { activo = false; };
  }, [userId]);

  const adminListo = !userId || adminDe === userId;

  const login = async (email, password) => {
    if (!supabase) throw new Error("Supabase no está configurado.");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  // Devuelve si la cuenta quedó con sesión abierta o espera confirmar el correo
  const registrar = async (email, password) => {
    if (!supabase) throw new Error("Supabase no está configurado.");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/cuenta` },
    });
    if (error) throw error;
    return { conSesion: Boolean(data?.session) };
  };

  // Manda el correo con el enlace para elegir otra contraseña (lleva a /cuenta/clave)
  const recuperarClave = async (email) => {
    if (!supabase) throw new Error("Supabase no está configurado.");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/cuenta/clave`,
    });
    if (error) throw error;
  };

  const cambiarClave = async (password) => {
    if (!supabase) throw new Error("Supabase no está configurado.");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  };

  // todos: también cierra la sesión en los otros dispositivos
  const logout = async (todos = false) => {
    if (!supabase) return;
    await supabase.auth.signOut(todos === true ? { scope: "global" } : undefined);
  };

  return (
    <AuthContext.Provider value={{ session, esAdmin: adminListo && esAdmin, adminListo, cargando, login, registrar, recuperarClave, cambiarClave, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Los mensajes de Supabase llegan en inglés: los pasa a español */
export function errorDeCuenta(err) {
  const m = String(err?.message || err || "");
  const t = [
    [/invalid login credentials/i, "Correo o contraseña incorrectos."],
    [/email not confirmed/i, "Aún no confirmas tu correo. Revisa tu bandeja (y la de spam)."],
    [/user already registered|already been registered/i, "Ese correo ya tiene cuenta. Inicia sesión o recupera tu contraseña."],
    [/password should be at least|weak password/i, "La contraseña es muy corta o muy simple: usa al menos 8 caracteres."],
    [/same.*password|different from the old/i, "La nueva contraseña debe ser distinta de la anterior."],
    [/rate limit|too many requests|security purposes/i, "Demasiados intentos seguidos. Espera un minuto y vuelve a probar."],
    [/unable to validate email|invalid email|email address .* is invalid/i, "Ese correo no parece válido."],
    [/auth session missing|session.*expired|jwt expired/i, "El enlace venció o ya se usó. Pide uno nuevo."],
    [/failed to fetch|network/i, "No hay conexión. Revisa tu internet."],
  ];
  for (const [re, txt] of t) if (re.test(m)) return txt;
  return m || "No se pudo completar la acción.";
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}