// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\PaginaDnd.jsx
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import EstadoGuardado from '../comun/componentes/EstadoGuardado';
import ClubCartas from '../comun/componentes/ClubCartas';
import PanelLiga from './editor/PanelLiga';
import PanelMulticlase from './editor/PanelMulticlase';
import PanelClasePropia from './editor/PanelClasePropia';
import PanelEspeciePropia from './editor/PanelEspeciePropia';
import PanelSubclasePropia from './editor/PanelSubclasePropia';
import { BarraBiblioteca, BuscarEnClub, ClubDeItem, Plegable, olvidarListasClub } from './biblioteca/BibliotecaDnd';
import { TIPO_DOTE, TIPO_TRASFONDO } from './reglas/bibliotecaTipos';
import { faltasDotes, antesDe, dotesTomadas, motivoDote, motivoEleccion, requisitoClub, cambiosConjurosLiga } from './reglas/revisar';
import EditorEfectos, { EleccionesEfectos } from './editor/EditorEfectos';
import { SelectorUsos } from './editor/EditorRasgos';
import PanelLibros from './editor/PanelLibros';
import Mochila from './mazo/Mochila';
import SelectorConjuros from './editor/SelectorConjuros';
import { ConQueHace } from './editor/QueHaceConjuro';
import HistoriaPersonaje from './editor/HistoriaPersonaje';
import { cargaDe, noCabe, itemDelBaul } from './reglas/mochila';
import Biblioteca, { LibrosCtx, useListaClub } from './biblioteca/BibliotecaDnd';
import { TIPO_CLASE, TIPO_ESPECIE, tipoSubclase } from './reglas/bibliotecaTipos';
import { CLASE_PROPIA_VACIA } from './reglas/clasePropia';
import { claveNombre } from './reglas/bibliotecaDiff';
import { ESPECIE_PROPIA_VACIA } from './reglas/especiePropia';
import { actualizarEnBiblioteca, obtenerDeBiblioteca } from '../../../lib/cartasService';
import { textoEfecto } from './reglas/dndEfectos';
import { flushSync } from 'react-dom';
import { useCelular } from '../comun/useCelular';
import { LIGA, faccionLiga, libroDe, libroEn, opcionesLibro, prohibidoLiga } from './datos/liga';
import { BonosOtrasFuentes, ConjurosPropios } from './editor/ContenidoPropio';

import { Link, useSearchParams } from 'react-router-dom';
import Carta from '../comun/componentes/Carta';
import PrepararConjuros from './mazo/PrepararConjuros';
import { ARMORS_EN } from './datos/dndIngles';
import { vectorArt, dibujo, esVectorial, valorVectorial, CATALOGO } from '../comun/arte/arteVectorial';
import { useAuth } from '../../../lib/AuthContext';
import { supabase } from '../../../lib/supabaseClient';
import { listarMazos, guardarMazo, borrarMazo, leerPartida, guardarPartida } from '../../../lib/cartasService';
import { useTaller, usarArmado, registrarImpresion, esFaltaDeCupo, textoError, comprar } from '../../../lib/tallerService';
import { quePuede } from '../../../lib/tallerReglas';
import { IDIOMAS_ESTANDAR, IDIOMAS_RAROS, IDIOMAS_WOW, IDIOMAS_FAERUN, SPECIES, CLASSES, SPELLS, WEAPONS, ARMORS, SKILLS, ABILITIES, BACKGROUNDS, PLACEHOLDERS, MASTERY_TEXT, FEATS, featById, ORIGIN_FEATS, ORIGEN_EN_MEJORA, TIPOS_ADEPTO, weaponProficient, WEAPON_PROF, FIGHTING_STYLES, fightingStyleLevel } from './datos/dndData';
import { buildDeck, fill, slug, masteryOptions, newCharacter, fmt, masteryCount, masteredIds, duplicatedCustoms } from './reglas/dndCalc';
import { ventajasEnSalvaciones } from './reglas/ventajas';
import { resumenTexto } from './exportar/resumen';
import '../comun/estilos/cartas.css';
import { FORMATOS, MAX_MB, pesoKB, leerParaEditar } from '../comun/imagenes';
import { etiqueta } from '../comun/etiquetas';
import { DosManos, IconoAviso } from '../comun/componentes/Iconos';
import SelectorPuntos, { ARRAY_ESTANDAR, COSTO_PUNTOS } from './editor/SelectorPuntos';
import CabeceraFija from './editor/CabeceraFija';
import MisPersonajes, { DialogoPrestar } from './editor/MisPersonajes';
import ArmarAuto from './editor/ArmarAuto';
import { armadoAuto, ARMADOS_GRATIS } from '../../../lib/tallerReglas';
import { publicoDePj } from '../mesa/reglasMesa';
import CargandoCartas from '../comun/componentes/CargandoCartas';
import { importarSeguro } from '../comun/cargaSegura';

// Se descargan aparte: el modo mazo (se precarga en un momento libre) y la ficha PDF (al pedirla)
const cargarModoMazo = () => import('./mazo/ModoMazo');
const ModoMazo = lazy(cargarModoMazo);
// Galería de pregenerados: se descarga solo al abrirla
const GaleriaPregenerados = lazy(importarSeguro(() => import('./editor/GaleriaPregenerados')));
// Ventanas que se abren a pedido: se descargan la primera vez que se usan
const MisImagenes = lazy(importarSeguro(() => import('../comun/componentes/MisImagenes')));
const EditorArte = lazy(importarSeguro(() => import('../comun/componentes/EditorArte')));
// Modo mesa: partida compartida en vivo (se descarga al entrar)
const MesaJuego = lazy(importarSeguro(() => import('../mesa/MesaJuego')));
const EntrarMesa = lazy(importarSeguro(() => import('../mesa/EntrarMesa')));
const SubirNivel = lazy(importarSeguro(() => import('./editor/SubirNivel')));
const MazoDefinitivo = lazy(importarSeguro(() => import('./admin/MazoDefinitivo')));
const ExplorarOpciones = lazy(importarSeguro(() => import('./editor/ExplorarOpciones')));
import { NOMBRE_CAR } from './datos/caracteristicas';
import { abrirPestana } from '../../../lib/abrirPestana';

const STORE_KEY = 'zazu_cartas_dnd_v1';
const STEPS = ['Especie y trasfondo', 'Clase y subclase', 'Características', 'Conjuros', 'Equipo', 'Resumen', 'Arte de las cartas'];

// Personaje en blanco que todavía nadie tocó: no se lista ni se guarda, solo sostiene la página vacía
// Personaje nuevo: especie y clase quedan «por elegir» (por dentro hay valores provisionales para calcular, pero no se
// marcan ni se muestran sus rasgos, ni se abre el asistente de subir de nivel hasta que el jugador los elige)
const vacioNuevo = () => ({ ...newCharacter(), nuevo: true, porElegir: ['especie', 'clase'] });
const sinElegir = (c, ...que) => que.filter((k) => (c?.porElegir || []).includes(k));
// Al elegir especie o clase, deja de estar «por elegir»
const marcarElegido = (c, p) => {
  const quitar = [...(p.speciesId != null ? ['especie'] : []), ...(p.classId != null ? ['clase'] : [])];
  if (!quitar.length || !c.porElegir?.length) return p;
  const resto = c.porElegir.filter((k) => !quitar.includes(k));
  return { ...p, porElegir: resto.length ? resto : undefined };
};
const esVacio = (c) => !!c?.nuevo && !c.dirty && !c.cloudId;
// ¿Tiene algún personaje de verdad (propio, tocado o guardado)?
const hayPersonajes = (lista) => lista.some((c) => !esVacio(c) && !(c.isExample && (!c.dirty || (c.name || '').trim() === 'Zazu')));

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY));
    if (raw?.characters?.length) {
      // El ejemplo sin tocar se reemplaza por la versión más reciente
      // El ejemplo de Zazu ya no se usa (está entre los pregenerados): se quita aunque se haya tocado,
      // salvo que lo hayan convertido en otro personaje (le cambiaron el nombre)
      raw.characters = raw.characters.filter((c) => !(c.isExample && !c.cloudId && (!c.dirty || (c.name || '').trim() === 'Zazu')));
      if (raw.characters.length) return { ...raw, currentId: raw.characters.some((c) => c.id === raw.currentId) ? raw.currentId : raw.characters[0].id };
    }
  } catch { /* almacenamiento no disponible */ }
  const v = vacioNuevo();
  return { characters: [v], currentId: v.id };
}


// Nombre de conjuro en las listas: español · inglés
const nombreConjuro = (x) => `${x.name}${x.en ? ` · ${x.en}` : ''}`;

const NOMBRE_CORTO = { FUE: 'FUE', DES: 'DES', CON: 'CON', INT: 'INT', SAB: 'SAB', CAR: 'CAR' };

// Arte de un personaje que se puede mostrar (no los dibujos vectoriales «vec:…», que no son imágenes)
const arteReal = (c) => [c?.art?.full_hero, c?.art?.hero].find((x) => x && !String(x).startsWith('vec:')) || '';

export default function CartasDnd() {
  const [store, setStore] = useState(loadStore);
  const [step, setStep] = useState(0);
  const cabRef = useRef(null); // cabecera fija al hacer scroll
  const [spellScope, setSpellScope] = useState('mine');
  const [spellQ, setSpellQ] = useState(''); // búsqueda de conjuros
  const [verSinComp, setVerSinComp] = useState(false); // mostrar armas sin competencia
  const [verReversos, setVerReversos] = useState(false); // mostrar el reverso (cuadrícula) en el mazo
  // Imprimir a doble cara: '' = solo frentes · 'mixto' = reverso con arte y cuadrícula · 'arte' = reverso con arte · 'cuadricula' = solo cuadrícula
  const [imprimirReverso, setImprimirReverso] = useState('');
  const [notice, setNotice] = useState('');
  const [buscarDote, setBuscarDote] = useState(null); // { clave, nivel } de la mejora que busca una dote del club
  const [draft, setDraft] = useState(null);
  // Requisitos de una carta-dote: se guardan solo los que tienen valor
  const setReq = (patch) => setDraft((dr) => {
    const r = { ...(dr.requisito || {}), ...patch };
    Object.keys(r).forEach((k) => { if (!r[k] || (Array.isArray(r[k]) && !r[k].length)) delete r[k]; });
    const { requisito, ...resto } = dr; // eslint-disable-line no-unused-vars
    return Object.keys(r).length ? { ...resto, requisito: r } : resto;
  });
  const [confirmDel, setConfirmDel] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const [editing, setEditing] = useState(null); // { key, name, cost, tag, desc, left, right }
  const [wDraft, setWDraft] = useState(null);
  const [mazoStart, setMazoStart] = useState(null);
  const [params, setParams] = useSearchParams();
  const mazoOpen = params.get('mazo') === '1';
  // Abrir/cerrar el modo mazo usa la URL, así el botón "atrás" del celular lo cierra
  // Si ya está abierto no se apila otra entrada en el historial (cada toque extra obligaba a volver varias veces)
  const openMazo = (key = null) => { setMazoStart(key); if (params.get('mazo') === '1') return; setParams((p) => { p.set('mazo', '1'); return p; }); };
  const closeMazo = () => { if (window.history.length > 1) window.history.back(); else setParams((p) => { p.delete('mazo'); return p; }, { replace: true }); };
  const { session, cargando: cargandoAuth, esAdmin } = useAuth();
  const [pregenAbierta, setPregenAbierta] = useState(false); // personajes pregenerados
  const [spellAbiertos, setSpellAbiertos] = useState({}); // niveles de conjuros abiertos en el editor (sin búsqueda)
  const [definitivo, setDefinitivo] = useState(false); // deck definitivo (administradores)
  const [explorar, setExplorar] = useState(''); // «¿qué da?»: especie, clase, subclase, trasfondo o dote
  // Cajas del editor plegables: tocar su título las pliega o despliega (la mochila empieza plegada)
  const panelRef = useRef(null);
  const plegadas = useRef(new Set(['0:Libros de esta partida']));
  const claveCaja = (h) => `${step}:${String(h.childNodes[0]?.textContent || h.textContent).trim().slice(0, 40)}`;
  const alPlegar = (e) => {
    const h = e.target.closest('h4');
    if (!h || e.target.closest('button, a, input, select, label, summary') || !h.parentElement?.classList.contains('zc-box')) return;
    const k = claveCaja(h);
    if (plegadas.current.has(k)) plegadas.current.delete(k); else plegadas.current.add(k);
    h.parentElement.classList.toggle('is-plegada', plegadas.current.has(k));
    h.setAttribute('aria-expanded', String(!plegadas.current.has(k)));
  };
  // Al cambiar de paso (Siguiente, Anterior o las pestañas) se vuelve al inicio del paso
  const pasoPrevio = useRef(step);
  useEffect(() => {
    if (pasoPrevio.current === step) return;
    pasoPrevio.current = step;
    const w = panelRef.current?.closest('.zc-wizard');
    if (!w) return;
    const y = w.getBoundingClientRect().top + window.scrollY - 70;
    if (window.scrollY > y) window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    if (w.scrollHeight > w.clientHeight) w.scrollTop = 0;
  }, [step]);
  useLayoutEffect(() => {
    panelRef.current?.querySelectorAll('.zc-box > h4').forEach((h) => {
      h.classList.add('zc-plegable-h');
      h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0');
      const plegada = plegadas.current.has(claveCaja(h));
      h.parentElement.classList.toggle('is-plegada', plegada);
      h.setAttribute('aria-expanded', String(!plegada));
    });
  });
  const [subida, setSubida] = useState(null); // nivel al que acaba de subir (asistente)
  // «Mis personajes»: inicio para quien tiene cuenta y al menos un personaje guardado (se muestra al entrar)
  // Al entrar siempre se ve «Mis personajes» (los de la cuenta y los de este navegador); la configuración solo
  // aparece al tocar «Editar» o «Nuevo personaje». La lista se pone al día cuando llegan los de la cuenta.
  const [inicio, setInicio] = useState(() => new URLSearchParams(window.location.search).get('mazo') !== '1' && hayPersonajes(store.characters));
  const [forzarEditor, setForzarEditor] = useState(false); // tocó «Nuevo personaje» sin tener otros: mostrar el editor
  const [listaLista, setListaLista] = useState(false); // ya llegaron los personajes de la cuenta (o no hay cuenta)
  const [recargarNube, setRecargarNube] = useState(0); // volver a traer los personajes (tras quedarse un préstamo)
  const [armarAbierto, setArmarAbierto] = useState(false); // ventana «Armar automáticamente»
  const [prestarDe, setPrestarDe] = useState(null); // admin: personaje que se va a prestar 7 días
  const [pregunta, setPregunta] = useState(null); // confirmación con la estética de la página (en vez de window.confirm)
  const preguntar = (texto, si = 'Reemplazar') => new Promise((resolve) => setPregunta({ texto, si, resolve }));
  const responder = (ok) => { pregunta?.resolve(ok); setPregunta(null); };
  const inicioVisto = useRef(inicio); // ya se mostró: al llegar la lista no se vuelve a abrir encima de lo que estés haciendo
  const volverAlInicio = useRef(false); // si jugaste desde el inicio, al cerrar el modo mazo vuelves ahí
  useEffect(() => {
    if (!mazoOpen && volverAlInicio.current) { volverAlInicio.current = false; setInicio(true); }
  }, [mazoOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  const userId = session?.user?.id || null;
  // Lo que es de pago en el Taller (ver lib/tallerReglas.js). Sin cuenta: lo gratis. Con cuenta pero sin el SQL de
  // cobros (la base no responde el estado): no se frena nada.
  const taller = useTaller(userId);
  const armado = armadoAuto(taller, esAdmin, !!userId); // «Armar automáticamente»: 2 gratis por día; sin límite con pase o admin
  const armarLibre = armado.puede;
  const [pedirPase, setPedirPase] = useState(null); // { texto, extras }: aviso con el enlace a los planes

  const ch = store.characters.find((c) => c.id === store.currentId) || store.characters[0];
  // «Mis personajes» se ve al entrar con personajes guardados, al pedirlo, o siempre que no haya ninguno propio
  const mostrarInicio = !mazoOpen && (inicio || (!hayPersonajes(store.characters) && !forzarEditor));
  // Mientras llegan los personajes de la cuenta no se muestra la configuración (antes aparecía un momento y luego la lista)
  const esperandoLista = !!supabase && !mazoOpen && !mostrarInicio && !forzarEditor && (cargandoAuth || (!!userId && !listaLista && !inicioVisto.current));
  // Un personaje guardado en la cuenta queda bloqueado (solo lectura) hasta tocar «Editar»:
  // así mover algo sin querer no lo marca como cambiado.
  const [editando, setEditando] = useState(false);
  useEffect(() => { setEditando(editarAlCambiar.current); editarAlCambiar.current = false; setConfirmDescartar(false); }, [store.currentId]); // eslint-disable-line react-hooks/exhaustive-deps
  const bloqueado = !!(userId && ch.cloudId && !ch.dirty && !editando);
  const faltaEsp = sinElegir(ch, 'especie').length > 0;
  const faltaClase = sinElegir(ch, 'clase').length > 0;
  const fondoReverso = ch.art?.reverso || null; // arte propio para el dorso de las cartas
  const completaFor = (c) => ch.art?.[`full_${c.key}`] || null; // carta especial: arte en toda la carta
  const [misImg, setMisImg] = useState(null); // clave de arte con «Mis imágenes» abierto
  // Arte propio: el retrato del héroe es libre; el de las demás cartas, la carta especial y el reverso van con el
  // pase de extras de ese personaje (o el pase del mes). Lo que ya tenía se conserva; los dibujos del Taller, libres.
  const reglasTaller = userId ? (taller ? quePuede(taller, ch.cloudId, ch.campana?.de) : null) : quePuede({}, '');
  const permiteArte = (key) => {
    if (!reglasTaller || key === 'hero') return true;
    if (key === 'reverso') return reglasTaller.reversos;
    if (String(key).startsWith('full_')) return reglasTaller.especial;
    return reglasTaller.arte;
  };
  const avisoPase = (que) => setPedirPase({ texto: `${que} es parte del pase de extras de este personaje (S/ 10) o del pase del mes.`, extras: true });
  const usarImagen = (key, src) => {
    if (!permiteArte(key)) { avisoPase(key === 'reverso' ? 'El arte propio del reverso' : String(key).startsWith('full_') ? 'La carta especial' : 'El arte propio en las cartas'); setMisImg(null); return; }
    update((x) => ({ art: { ...x.art, [key]: src } })); setMisImg(null);
  };
  // Blindado: si algún dato raro rompe el cálculo (un nivel o una elección imposibles), se arma sin lo dudoso
  // en vez de dejar la página en blanco, y se avisa
  const mazoCalc = useMemo(() => {
    try { return { ...buildDeck(ch), roto: '' }; } catch (e) {
      try { return { ...buildDeck({ ...ch, level: Math.max(1, Math.min(20, Number(ch.level) || 1)), multiclaseOn: false, multiclase: [], feats: {} }), roto: e.message || 'error' }; } catch {
        return { ...buildDeck({ ...newCharacter(), id: ch.id, name: ch.name }), roto: e.message || 'error' };
      }
    }
  }, [ch]);
  const { d, cards, rolls } = mazoCalc;
  // Conjuros base de otro libro (Descarga Caótica, Mortaja Espiritual: libros de 2014) solo si ese libro está activo
  const enLibros = (x) => !x.libro || libroEn(x.libro, d.libros);
  // PG y CA calculados sin lo escrito a mano (solo se recalcula si hay algo escrito)
  const sinMano = useMemo(() => (ch.hpOverride || (ch.acOverride !== '' && ch.acOverride != null) ? buildDeck({ ...ch, hpOverride: '', acOverride: '' }).d : d), [ch, d]);
  // ---------- Modo mesa: la mesa abierta (se recuerda en esta pestaña) y el hueco donde va el modo mazo
  const [mesaId, setMesaId] = useState(() => { try { return sessionStorage.getItem('zazu_mesa_abierta') || null; } catch { return null; } });
  // ?mesa=CÓDIGO abre la entrada con el código, salvo que ya se esté dentro de una mesa (al recargar)
  const [entrarMesa, setEntrarMesa] = useState(() => (params.get('mesa') != null && !mesaId ? params.get('mesa') : null));
  const [slotMesa, setSlotMesa] = useState(null);
  const [slotCartas, setSlotCartas] = useState(null); // en la mesa, las cartas van en su propio panel
  const [slotGrande, setSlotGrande] = useState(null); // y la carta elegida se abre grande en el centro
  const publicoMesa = useMemo(() => publicoDePj(ch, d, cards), [ch, d, cards]);
  const abrirMesa = (id) => {
    if (mazoOpen) closeMazo();
    setMesaId(id);
    try { sessionStorage.setItem('zazu_mesa_abierta', id); } catch { /* sin almacenamiento */ }
  };
  // Modo narrativo: cada personaje tiene UNA versión narrativa (una copia) que se usa en todas sus campañas
  // narrativas. Lo que gana ahí (PX, niveles, objetos) sigue de una campaña a la siguiente, pero el personaje
  // original de tu mazo no cambia. campana = { de, deNombre, mesaId (la última campaña), nombre, mesas: [ids] }.
  const copiaEnCurso = useRef('');
  const anotarCampana = (c, mid, nombreMesa) => ({
    ...c.campana, mesaId: mid, nombre: String(nombreMesa || c.campana?.nombre || '').slice(0, 60),
    mesas: [...new Set([...(c.campana?.mesas || (c.campana?.mesaId ? [c.campana.mesaId] : [])), mid])].slice(-50),
  });
  const copiaParaCampana = async (mid, nombreMesa = '') => {
    if (!mid || ch.campana?.mesaId === mid || copiaEnCurso.current === mid) return;
    // Ya es la versión narrativa: solo se anota esta campaña
    // (sin marcarla «con cambios»: es solo la lista de campañas, no un cambio del personaje)
    if (ch.campana) { setStore((st) => ({ ...st, characters: st.characters.map((c) => (c.id === ch.id ? { ...c, campana: anotarCampana(c, mid, nombreMesa) } : c)) })); return; }
    // Es el original: se usa su versión narrativa si ya existe (la de más experiencia, si quedaron varias de antes)
    const idOrigen = ch.cloudId || ch.id;
    const ya = store.characters.filter((c) => c.campana && (c.campana.de === idOrigen || c.campana.de === ch.id))
      .sort((a, b) => (Number(b.baul?.xp) || 0) - (Number(a.baul?.xp) || 0))[0];
    if (ya) {
      setStore((st) => ({ ...st, currentId: ya.id, characters: st.characters.map((c) => (c.id === ya.id ? { ...c, campana: anotarCampana(ya, mid, nombreMesa) } : c)) }));
      setNotice(`Juegas con la versión narrativa de ${ch.name}: trae lo que ganó en sus campañas narrativas anteriores.`);
      return;
    }
    copiaEnCurso.current = mid;
    const { cloudId: _c, savedAt: _s, ownerId: _o, campana: _k, ...resto } = ch;
    const base = { ...resto, id: `pj_${Date.now()}`, creadoEn: new Date().toISOString(), isExample: false, dirty: true,
      campana: { de: idOrigen, deNombre: ch.name, mesaId: mid, nombre: String(nombreMesa).slice(0, 60), mesas: [mid] } };
    let nuevo = base;
    if (userId) {
      try { const g = await guardarMazo(base, userId); nuevo = { ...g, id: g.cloudId, dirty: false }; } catch (err) { setNotice('La versión narrativa quedó solo en este navegador: ' + err.message); }
    }
    setStore((st) => ({ ...st, characters: [...st.characters, nuevo], currentId: nuevo.id }));
    copiaEnCurso.current = '';
    setNotice(`En el modo narrativo juegas con la versión narrativa de ${ch.name}: lo que gane aquí lo conserva en sus próximas campañas narrativas, y tu personaje original no cambia.`);
  };
  // La versión narrativa le pasa su progreso al original (nivel, experiencia, elecciones, baúl): el original
  // conserva su nombre, su id y su fecha; la versión narrativa sigue existiendo para las próximas campañas
  const pasarAlOriginal = (copia) => {
    const de = copia?.campana?.de;
    const orig = de ? store.characters.find((c) => !c.campana && (c.id === de || c.cloudId === de)) : null;
    if (!orig) { setNotice(`No encuentro el personaje original de ${copia?.name || 'esta versión'} en tu lista: quizás lo eliminaste.`); return; }
    const { id: _i, cloudId: _c, savedAt: _s, ownerId: _o, campana: _k, creadoEn: _f, name: _n, isExample: _e, dirty: _d, ...progreso } = copia;
    setStore((st) => ({ ...st, characters: st.characters.map((c) => (c.id === orig.id ? { ...c, ...progreso, dirty: true } : c)) }));
    setNotice(`${orig.name} ahora tiene el progreso de su versión narrativa (nivel, experiencia y baúl). Guárdalo para subirlo a tu cuenta.`);
  };
  const salirMesa = () => {
    setMesaId(null); setSlotMesa(null);
    // Al salir del modo narrativo se vuelve al personaje original (la versión narrativa queda guardada aparte)
    const de = ch.campana?.de;
    const orig = de ? store.characters.find((c) => !c.campana && (c.id === de || c.cloudId === de)) : null;
    if (orig) setStore((st) => ({ ...st, currentId: orig.id }));
    try { sessionStorage.removeItem('zazu_mesa_abierta'); } catch { /* sin almacenamiento */ }
    if (params.get('mesa') != null) setParams((p) => { p.delete('mesa'); return p; }, { replace: true });
  };
  // Ventajas en salvaciones que dan tus propias cartas (Dual Mind, Astucia Gnómica, Sentido del Peligro…)
  const ventajas = useMemo(() => ventajasEnSalvaciones(cards), [cards]);
  // Lo de la biblioteca del club que es de los libros de esta partida: sale directo en cada lista de elección
  const clubOn = !!userId && [...d.libros].some((l) => l !== 'phb');
  const deMisLibros = (l) => l.filter((x) => x.libro && libroEn(x.libro, d.libros));
  const clasesClub = deMisLibros(useListaClub('clase', clubOn));
  const especiesClub = deMisLibros(useListaClub('especie', clubOn));
  // Subclases de la clase elegida (para una clase del club: «club:<su nombre>»)
  const paraClaseSub = ch.classId === 'propia' ? (claveNombre(ch.clasePropia?.name || '') ? `club:${claveNombre(ch.clasePropia.name)}` : '') : ch.classId;
  const todasSubClub = deMisLibros(useListaClub('subclase', clubOn));
  const subclasesClub = todasSubClub.filter((x) => x.para_clase === paraClaseSub);
  // Multiclase: subclases del club para la clase propia cuando va como segunda clase (Artífice de EFA, por ejemplo)
  const paraPropiaMc = claveNombre(ch.clasePropia?.name || '') ? `club:${claveNombre(ch.clasePropia.name)}` : '';
  const subPropiaMc = paraPropiaMc ? todasSubClub.filter((x) => x.para_clase === paraPropiaMc) : [];
  const trasfondosClub = deMisLibros(useListaClub('trasfondo', clubOn));
  const dotesClubTodas = deMisLibros(useListaClub('dote', clubOn));
  const dotesBib = dotesClubTodas.filter((x) => !(ch.customCards || []).some((c) => c.bib?.id === x.id));
  const abrevDe = (l) => libroDe(l)?.abrev || '';
  // ¿Los números escritos son los totales de la hoja o la base sin bonos? (se guarda en el personaje)
  const scoreMode = ch.scoresAre === 'total' ? 'total' : 'base';
  const setScoreMode = (modo) => {
    if (modo === scoreMode) return;
    // Al cambiar de modo, los números se convierten para que el resultado no cambie
    update({ scoresAre: modo, scores: modo === 'total' ? { ...d.scores } : { ...d.baseScores } });
  };
  // Método de la base: array estándar, compra de puntos (27) o libre/tiradas
  const valoresBase = ABILITIES.map((x) => Number(ch.scores[x]));
  const esArray = [...valoresBase].sort((x, y) => y - x).join() === ARRAY_ESTANDAR.join();
  const metodo = ch.scoreMethod || (esArray ? 'array' : valoresBase.every((n) => n >= 8 && n <= 15) ? 'compra' : 'libre');
  const arrayFaltan = ARRAY_ESTANDAR.filter((n, i, arr) => valoresBase.filter((x) => x === n).length < arr.filter((y) => y === n).length);
  const arrayOk = esArray;
  const puntosUsados = valoresBase.reduce((t, n) => t + (COSTO_PUNTOS[n] ?? 99), 0);
  const elegirMetodo = (m) => update((c) => {
    if (m === 'array' && !esArray) return { scoreMethod: m, scores: { FUE: 15, DES: 14, CON: 13, INT: 12, SAB: 10, CAR: 8 } };
    if (m === 'compra' && !valoresBase.every((n) => n >= 8 && n <= 15)) return { scoreMethod: m, scores: Object.fromEntries(ABILITIES.map((x) => [x, Math.min(15, Math.max(8, Number(c.scores[x])))])) };
    return { scoreMethod: m };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      setNotice('El navegador se quedó sin espacio para guardar imágenes. Usa imágenes más pequeñas o quita algunas.');
    }
  }, [store]);

  // Sincroniza con la cuenta: al entrar trae los mazos guardados; al salir quita los de la cuenta de este navegador
  useEffect(() => {
    if (cargandoAuth || !supabase) return;
    if (!userId) {
      setListaLista(true);
      setStore((s) => {
        const locales = s.characters.filter((c) => !c.ownerId);
        const characters = locales.length ? locales : [vacioNuevo()];
        return { characters, currentId: characters.some((c) => c.id === s.currentId) ? s.currentId : characters[0].id };
      });
      return;
    }
    let activo = true;
    listarMazos()
      .then((mazos) => {
        if (!activo) return;
        setStore((s) => {
          const locales = s.characters.filter((c) => !c.ownerId || c.ownerId === userId);
          // Las bandas de Trench Crusade viven en la misma tabla: aquí solo los personajes de D&D
          const deCuenta = mazos.filter((m) => m.datos?.juego !== 'trench').map((m) => {
            const local = locales.find((c) => c.cloudId === m.id);
            // El id del personaje es el de su fila en la cuenta: dos filas nunca comparten id
            // Liga: si se guardó antes de existir la lista base de conjuros, la base es lo que está en la cuenta
            let baseLiga = m.datos?.baseLiga;
            if (m.datos?.liga?.activa && !baseLiga) {
              const nivel = Math.min(20, (Number(m.datos.level) || 1) + (m.datos.multiclaseOn ? (m.datos.multiclase || []).reduce((t, x) => t + (Number(x.level) || 0), 0) : 0));
              baseLiga = { level: nivel, spells: [...(m.datos.spells || [])] };
            }
            if (local?.dirty) return { ...local, ...(local.baseLiga || !baseLiga ? {} : { baseLiga }), id: m.id, creadoEn: local.creadoEn || m.created_at || '' }; // conserva cambios aún no guardados
            return { ...m.datos, ...(baseLiga ? { baseLiga } : {}), id: m.id, cloudId: m.id, ownerId: userId, dirty: false, savedAt: m.updated_at, creadoEn: m.datos?.creadoEn || m.created_at || '', isExample: false };
          });
          // El ejemplo (Zazu) sin tocar solo se queda si no tienes ningún personaje propio
          const borradores = locales.filter((c) => !c.cloudId && !(c.isExample && (!c.dirty || (c.name || '').trim() === 'Zazu')) && !(esVacio(c) && deCuenta.length));
          const characters = [...deCuenta, ...borradores];
          if (!characters.length) characters.push(vacioNuevo());
          const actual = s.characters.find((c) => c.id === s.currentId);
          const nuevoId = actual?.cloudId && characters.some((c) => c.id === actual.cloudId) ? actual.cloudId : s.currentId;
          return { characters, currentId: characters.some((c) => c.id === nuevoId) ? nuevoId : characters[0].id };
        });
        return mazos;
      })
      .then((mazos) => {
        setListaLista(true);
        if (!mazos || inicioVisto.current) return;
        inicioVisto.current = true;
        if (mazos.some((m) => m.datos?.juego !== 'trench') && new URLSearchParams(window.location.search).get('mazo') !== '1') setInicio(true);
      })
      .catch((err) => { setListaLista(true); setNotice('No se pudieron cargar tus personajes guardados: ' + err.message); });
    return () => { activo = false; };
  }, [userId, cargandoAuth, recargarNube]);

  // Un personaje prestado se juega y sube de nivel, pero su especie, linaje, clase y trasfondo quedan como los armó
  // el admin (la base tampoco deja cambiarlos)
  const FIJOS_PRESTAMO = ['speciesId', 'lineage', 'classId', 'backgroundId'];
  const sinFijos = (c, cambio) => {
    if (!c.prestamo || !cambio) return cambio;
    const quita = FIJOS_PRESTAMO.filter((k) => k in cambio && cambio[k] !== c[k]);
    if (!quita.length) return cambio;
    setNotice('Es un personaje prestado: su especie, linaje, clase y trasfondo no se cambian. Si te lo quedas (menú ⋯ en Mis personajes), lo editas entero.');
    const limpio = { ...cambio }; quita.forEach((k) => delete limpio[k]);
    return limpio;
  };
  const update = (patch) => (bloqueado ? setNotice('El personaje está guardado. Toca «Editar» para hacer cambios.') : setStore((s) => ({
    ...s,
    characters: s.characters.map((c) => (c.id === ch.id ? { ...c, ...marcarElegido(c, sinFijos(c, typeof patch === 'function' ? patch(c) : patch)), dirty: true } : c)),
  })));

  // modo: undefined = revisar nombre · 'reemplazar' = sobrescribir al del mismo nombre · 'otro' = guardar aparte
  const saveToAccount = async (modo) => {
    if (!userId) return;
    // Las copias de campaña del DM IA llevan el mismo nombre que su original a propósito: no cuentan como repetidas
    const mismoNombre = !ch.campana && store.characters.find((c) => c.cloudId && c.id !== ch.id && c.cloudId !== ch.cloudId && !c.campana
      && c.name.trim().toLowerCase() === String(ch.name).trim().toLowerCase());
    if (mismoNombre && !modo) { setDupGuardar(mismoNombre); return; }
    setDupGuardar(null);
    setGuardando(true);
    try {
      let pj = { ...ch, isExample: false };
      // Liga: la lista de conjuros guardada al llegar a cada nivel es la base para revisar los cambios (reglas 2024)
      if (ch.liga?.activa && (!ch.baseLiga || !cambiosConjurosLiga(ch, d))) pj = { ...pj, baseLiga: { level: d.lvlTotal, spells: [...(ch.spells || [])] } };
      if (mismoNombre && modo === 'otro') {
        let n = 2;
        while (store.characters.some((c) => c.name === `${ch.name} (${n})`)) n++;
        pj = { ...pj, name: `${ch.name} (${n})` };
      }
      const guardado = await guardarMazo(pj, userId);
      // Reemplazar: este queda guardado y el otro del mismo nombre se borra de la cuenta (con sus imágenes)
      if (mismoNombre && modo === 'reemplazar') await borrarMazo(mismoNombre.cloudId, userId);
      const conId = { ...guardado, id: guardado.cloudId };
      setStore((s) => {
        const sin = s.characters.filter((c) => c.id !== ch.id && !(modo === 'reemplazar' && c.id === mismoNombre?.id));
        const i = s.characters.findIndex((c) => c.id === ch.id);
        sin.splice(Math.min(i, sin.length), 0, conId);
        return { ...s, characters: sin, currentId: conId.id };
      });
      setEditando(false);
      setNotice('');
    } catch (err) {
      if (esFaltaDeCupo(err.message)) {
        setNotice('');
        setPedirPase({ texto: `${textoError(err.message)} El personaje sigue guardado en este navegador.`, extras: false });
      } else setNotice('No se pudo guardar: ' + err.message);
    } finally {
      setGuardando(false);
    }
  };

  // Preparar conjuros desde el modo mazo es parte de jugar: se permite aunque el personaje esté bloqueado
  // y, si ya estaba en la cuenta, se guarda solo.
  const prepararEnMesa = (ids) => cambiarEnMesa({ prepared: ids });
  // Paladín y Explorador (2024): tras un descanso largo cambian UN conjuro por otro de su lista que puedan lanzar
  const unoDL = ['paladin', 'explorador'].includes(ch.classId) && !d.multi && !!d.conjurosCuenta && !!d.spellList;
  const poolUno = unoDL ? [
    ...SPELLS.filter((x) => enLibros(x) && x.lvl > 0 && x.lvl <= (d.maxSpellLevel || 0) && x.cls.includes(d.spellList) && !d.granted?.has?.(x.id) && !d.siempre?.has?.(x.id)),
    ...(ch.classId === 'paladin' ? d.poolPreparar.filter((x) => x.custom) : []),
  ] : [];
  const prepararUno = (ids) => {
    if (ch.classId === 'paladin') return cambiarEnMesa({ prepared: ids, spells: [...new Set([...(ch.spells || []), ...ids])] });
    const enPool = new Set(poolUno.map((x) => x.id));
    return cambiarEnMesa({ spells: [...(ch.spells || []).filter((id) => !enPool.has(id)), ...ids] });
  };
  const armaNombre = (id) => WEAPONS.find((w) => w.id === id)?.name || (ch.customWeapons || []).find((w) => w.id === id)?.name || id;
  // Cambios que el modo mazo hace tras un descanso largo (preparados, truco del linaje élfico)
  const cambiarEnMesa = async (patch) => {
    const nuevo = { ...ch, ...patch };
    setStore((s) => ({ ...s, characters: s.characters.map((c) => (c.id === ch.id ? { ...nuevo, dirty: true } : c)) }));
    if (!userId || !ch.cloudId || ch.dirty) return;
    try {
      await guardarMazo({ ...nuevo, isExample: false }, userId);
      setStore((s) => ({ ...s, characters: s.characters.map((c) => (c.id === ch.id ? { ...c, dirty: false } : c)) }));
    } catch (err) {
      setNotice('No se pudieron guardar los conjuros preparados: ' + err.message);
    }
  };

  // Baúl (XP, monedas, objetos): también es parte de jugar. Se guarda en el personaje aunque esté bloqueado
  // y, si ya está en la cuenta, se sube solo un momento después del último cambio.
  const baulTimer = useRef(null);
  // Mochila desde el modo mazo: como el baúl, se guarda aunque el personaje esté bloqueado. El equipo inicial
  // también toca armas, armadura y escudo, y el oro va al baúl.
  const equipoTimer = useRef(null);
  const equipoEnMesa = (patch) => {
    const yaGuardado = userId && ch.cloudId && !ch.dirty;
    setStore((s) => ({ ...s, characters: s.characters.map((c) => (c.id === ch.id ? { ...c, ...patch, dirty: yaGuardado ? c.dirty : true } : c)) }));
    if (!yaGuardado) return;
    clearTimeout(equipoTimer.current);
    const pj = { ...ch, ...patch, isExample: false };
    equipoTimer.current = setTimeout(() => {
      guardarMazo(pj, userId).catch((err) => setNotice('No se pudo guardar la mochila: ' + err.message));
    }, 1200);
  };
  // Vender algo de lo equipado en la hoja (modo narrativo: un mercader compra el arma o la armadura). Devuelve el
  // nombre de lo que se quitó, o '' si no lo lleva. Quita una sola arma igual (si lleva dos dagas, queda una).
  const venderEquipo = (nombre, precio = 0) => {
    const st = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const q = st(nombre);
    if (!q) return '';
    const igual = (n) => st(n) === q || (q.length > 3 && (st(n).includes(q) || q.includes(st(n))));
    // El dinero entra al Baúl en el mismo cambio que quita el equipo (un solo guardado)
    const pc = Math.round(Math.max(0, Number(precio) || 0) * 100);
    const b = ch.baul || {}; const m = b.monedas || {};
    const baul = { ...b, monedas: { ...m, po: (Number(m.po) || 0) + Math.floor(pc / 100), pa: (Number(m.pa) || 0) + Math.floor((pc % 100) / 10), pc: (Number(m.pc) || 0) + (pc % 10) } };
    const iw = (ch.weapons || []).findIndex((id) => igual(WEAPONS.find((w) => w.id === id)?.name || id));
    if (iw >= 0) { equipoEnMesa({ weapons: ch.weapons.filter((_, i) => i !== iw), baul }); return WEAPONS.find((w) => w.id === ch.weapons[iw])?.name || ch.weapons[iw]; }
    const ic = (ch.customWeapons || []).findIndex((w) => igual(w.name));
    if (ic >= 0) { equipoEnMesa({ customWeapons: ch.customWeapons.filter((_, i) => i !== ic), baul }); return ch.customWeapons[ic].name; }
    if (ch.shield && /escudo|shield/.test(q)) { equipoEnMesa({ shield: false, baul }); return 'Escudo'; }
    const ar = ARMORS[ch.armorId];
    if (ch.armorId && ch.armorId !== 'ninguna' && ar && (igual(ar.name) || /armadura|armor/.test(q))) { equipoEnMesa({ armorId: 'ninguna', baul }); return ar.name; }
    return '';
  };
  // Diario desde el modo mazo (su historia y las entradas de cada partida): se guarda como el baúl, aunque esté bloqueado
  const diarioTimer = useRef(null);
  const diarioEnMesa = (patch) => {
    const yaGuardado = userId && ch.cloudId && !ch.dirty;
    setStore((s) => ({ ...s, characters: s.characters.map((c) => (c.id === ch.id ? { ...c, ...patch, dirty: yaGuardado ? c.dirty : true } : c)) }));
    if (!yaGuardado) return;
    clearTimeout(diarioTimer.current);
    const pj = { ...ch, ...patch, isExample: false };
    diarioTimer.current = setTimeout(() => {
      guardarMazo(pj, userId).catch((err) => setNotice('No se pudo guardar el diario: ' + err.message));
    }, 1200);
  };
  const baulEnMesa = (baul) => {
    const yaGuardado = userId && ch.cloudId && !ch.dirty;
    setStore((s) => ({ ...s, characters: s.characters.map((c) => (c.id === ch.id ? { ...c, baul, dirty: yaGuardado ? c.dirty : true } : c)) }));
    if (!yaGuardado) return;
    clearTimeout(baulTimer.current);
    const pj = { ...ch, baul, isExample: false };
    baulTimer.current = setTimeout(() => {
      guardarMazo(pj, userId).catch((err) => setNotice('No se pudo guardar el baúl: ' + err.message));
    }, 1200);
  };
  // Subir de nivel desde el baúl: abre la edición con el nivel nuevo para elegir lo que da
  const [subidaEnMazo, setSubidaEnMazo] = useState(false);
  const subirNivelEnMesa = (nuevo) => {
    if (nuevo) setStore((s) => ({ ...s, characters: s.characters.map((c) => (c.id === ch.id ? { ...c, level: nuevo, dirty: true } : c)) }));
    // Una sola clase: el asistente se abre encima del mazo y al terminar se vuelve a él (sin pasar por el editor)
    if (nuevo) { setSubidaEnMazo(true); setSubida(nuevo); return; }
    if (userId && ch.cloudId) setEditando(true);
    closeMazo();
    // Con un nivel nuevo, el asistente muestra lo que da y deja elegir ahí mismo (no se salta al primer paso del editor)
    if (nuevo) setSubida(nuevo); else setStep(1);
    setNotice(nuevo ? `Subiste a nivel ${nuevo}: elige en el asistente lo que da el nivel y guarda.` : 'Sube de nivel en la clase que quieras y guarda.');
  };

  const toggleIn = (field, value) => update((c) => ({
    [field]: c[field].includes(value) ? c[field].filter((v) => v !== value) : [...c[field], value],
  }));

  // Un «Nuevo personaje» que nunca se tocó (ni se guardó) es un borrador vacío: se descarta al salir de él
  const vacio = esVacio;
  const createCharacter = () => {
    const n = vacioNuevo();
    setStore((s) => ({ characters: [...s.characters.filter((c) => !vacio(c)), n], currentId: n.id }));
    setStep(0); setInicio(false); setForzarEditor(true);
  };
  // Cambiar de personaje sin dejar borradores vacíos atrás
  const editarAlCambiar = useRef(false);
  const cambiarA = (id, { editar = false } = {}) => {
    editarAlCambiar.current = editar;
    setStore((s) => ({ ...s, characters: s.characters.filter((c) => c.id === id || !vacio(c)), currentId: id }));
  };
  // Eliminar cualquier personaje (el actual o uno de «Mis personajes»)
  const borrarPersonaje = (pj) => {
    if (pj.cloudId && userId) borrarMazo(pj.cloudId, userId).catch((err) => setNotice('No se pudo borrar de tu cuenta: ' + err.message));
    setStore((s) => {
      const rest = s.characters.filter((c) => c.id !== pj.id);
      const lista = rest.length ? rest : [vacioNuevo()];
      return { characters: lista, currentId: s.currentId === pj.id ? lista[0].id : s.currentId };
    });
  };
  // Descartar cambios: lo guardado vuelve de la cuenta; un borrador sin guardar se elimina
  const [confirmDescartar, setConfirmDescartar] = useState(false);
  const descartarCambios = async () => {
    if (!confirmDescartar) { setConfirmDescartar(true); setTimeout(() => setConfirmDescartar(false), 4000); return; }
    setConfirmDescartar(false);
    if (!ch.cloudId) {
      const nombre = ch.name;
      borrarPersonaje(ch);
      setEditando(false);
      setForzarEditor(false);
      if (store.characters.some((c) => c.cloudId)) setInicio(true);
      setNotice(`Descartaste «${nombre}».`);
      return;
    }
    try {
      const m = (await listarMazos()).find((x) => x.id === ch.cloudId);
      if (!m) throw new Error('ya no está en tu cuenta');
      setStore((s) => ({ ...s, characters: s.characters.map((c) => (c.id === ch.id ? { ...m.datos, id: m.id, cloudId: m.id, ownerId: userId, dirty: false, savedAt: m.updated_at, isExample: false } : c)) }));
      setEditando(false);
      setNotice('Cambios descartados: quedó como estaba guardado.');
    } catch (err) {
      setNotice('No se pudo traer la versión guardada: ' + err.message);
    }
  };

  const deleteCharacter = () => {
    if (store.characters.length <= 1) return;
    if (!confirmDel) { setConfirmDel(true); return; }
    setConfirmDel(false);
    if (ch.cloudId && userId) {
      borrarMazo(ch.cloudId, userId).catch((err) => setNotice('No se pudo borrar de tu cuenta: ' + err.message));
    }
    setStore((s) => {
      const rest = s.characters.filter((c) => c.id !== ch.id);
      return { characters: rest, currentId: rest[0].id };
    });
  };

  const [galeria, setGaleria] = useState(null); // carta con la galería de dibujos abierta
  const [encuadre, setEncuadre] = useState(null); // { key, src, titulo } mientras se ajusta una imagen
  const [dupGuardar, setDupGuardar] = useState(null); // personaje de la cuenta con el mismo nombre

  const uploadArt = async (key, file) => {
    if (!file) return;
    if (!permiteArte(key)) { avisoPase(key === 'reverso' ? 'El arte propio del reverso' : String(key).startsWith('full_') ? 'La carta especial' : 'El arte propio en las cartas'); return; }
    if (!FORMATOS.includes(file.type)) {
      setNotice('Formato no admitido. Usa JPG, PNG, WebP, GIF o AVIF (las fotos HEIC del iPhone: expórtalas como JPG).');
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setNotice(`La imagen pesa ${(file.size / 1024 / 1024).toFixed(1)} MB; el máximo es ${MAX_MB} MB.`);
      return;
    }
    try {
      // Primero se abre el editor de encuadre; se guarda solo el recorte final
      const src = await leerParaEditar(file);
      const card = cards.find((x) => x.key === key);
      const vertical = key === 'reverso' || key.startsWith('full_');
      setEncuadre({ key, src, titulo: key === 'reverso' ? 'Reverso de las cartas' : vertical ? 'Carta especial (arte completo)' : card?.kind === 'hero' ? 'Retrato' : card?.name, alto: vertical ? 896 : 320 });
    } catch {
      setNotice('No se pudo leer esa imagen.');
    }
  };

  // Ficha A4 con el estilo del Taller, en una pestaña lista para guardar como PDF
  const exportarFicha = (detalle = false, pj = ch) => {
    // La pestaña se abre en el mismo clic (si no, el navegador la bloquea) y se llena cuando llega el código de la ficha
    const w = abrirPestana('', '_blank');
    if (!w) { setNotice('Tu navegador bloqueó la ventana de la ficha. Permite ventanas emergentes para este sitio y vuelve a intentarlo.'); return; }
    w.document.write('<p style="font:italic 20px Georgia,serif;color:#6b5d73;padding:40px">Preparando la ficha…</p>');
    import('./exportar/fichaDnd')
      .then(({ fichaHtml }) => { w.document.open(); w.document.write(fichaHtml(pj, { detalle })); w.document.close(); })
      .catch(() => { w.close(); setNotice('No se pudo preparar la ficha. Revisa tu conexión y vuelve a intentarlo.'); });
  };
  // Precarga del modo mazo cuando el navegador está libre: al tocarlo, abre sin espera
  useEffect(() => {
    const ric = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
    const id = ric(() => { cargarModoMazo().catch(() => {}); });
    return () => (window.cancelIdleCallback ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, []);

  // Descarga un .txt con todo lo calculado, para comparar con otra hoja
  const exportarResumen = (pj = ch) => {
    const blob = new Blob([resumenTexto(pj)], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(pj.name || 'personaje').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w -]+/g, '').trim() || 'personaje'} - resumen.txt`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const copyPrompt = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice('Descripción copiada. Pégala en tu generador de imágenes.');
    } catch {
      setNotice('No se pudo copiar automáticamente. Descripción: ' + text);
    }
  };

  const saveCustom = () => {
    if (!draft?.name?.trim()) return;
    update((c) => {
      const exists = c.customCards.some((x) => x.id === draft.id);
      return { customCards: exists ? c.customCards.map((x) => (x.id === draft.id ? draft : x)) : [...c.customCards, draft] };
    });
    setDraft(null);
  };

  const toggleHidden = (key) => update((c) => {
    const h = c.hidden || [];
    return { hidden: h.includes(key) ? h.filter((k) => k !== key) : [...h, key] };
  });
  // Carta que sale de algo de la biblioteca del club (rasgo de especie, clase o subclase, o una carta del club):
  // de dónde sale, para poder guardar la edición también en el club
  const fuenteClub = (c) => {
    if (!c || !userId) return null;
    const k = c.key || '';
    const enRasgos = (def, campo, tipo, filtro = () => true) => {
      if (!def?.bib?.id) return null;
      const i = (def.rasgos || []).findIndex((r) => filtro(r) && k.endsWith(`_${slug(r.name || '')}`));
      return i >= 0 ? { campo, tipo, def, i, raw: def.rasgos[i] } : null;
    };
    if (c.kind === 'species' && ch.speciesId === 'propia') return enRasgos(ch.especiePropia, 'especiePropia', TIPO_ESPECIE);
    if ((c.kind === 'class' || c.kind === 'subclass') && (c.clase || ch.classId) === 'propia') {
      const r = enRasgos(ch.clasePropia, 'clasePropia', TIPO_CLASE, (x) => !!x.sub === (c.kind === 'subclass'));
      if (r) return r;
    }
    if (c.kind === 'subclass' && ch.useCustomSubclass) return enRasgos(ch.customSubclass, 'customSubclass', tipoSubclase(paraClaseSub, d.cl.name));
    if (c.kind === 'custom') {
      const cc = (ch.customCards || []).find((x) => `custom_${x.id}` === k);
      return cc?.bib?.id ? { campo: 'customCards', tipo: TIPO_DOTE, def: cc, raw: cc } : null;
    }
    return null;
  };
  const openEdit = (c) => {
    const o = (ch.overrides || {})[c.key] || {};
    // De la biblioteca: se edita su texto original (con {spellDC}, {INTn}…), no el ya calculado
    const f = fuenteClub(c);
    const base = f ? { desc: f.raw.desc || '', left: f.raw.left || '', right: f.raw.right || '' } : { desc: c.desc, left: c.left, right: c.right };
    const usesN = o.usesN ?? (c.uses?.n || '');
    setEditing({ key: c.key, original: c, name: o.name ?? c.name, cost: o.cost ?? c.cost, tag: o.tag ?? c.tag, desc: o.desc ?? base.desc, req: o.req ?? c.req ?? '', usesN, usesN0: usesN, usesRest: o.usesRest ?? (c.uses?.rest || 'DL'), left: o.left ?? base.left, right: o.right ?? base.right });
  };
  // Guarda la edición en la carta del personaje y en la biblioteca del club (versión nueva, con historial)
  const [guardandoClub, setGuardandoClub] = useState(false);
  const guardarEnClub = async () => {
    const f = fuenteClub(editing.original);
    if (!f) return;
    const usosCambiados = String(editing.usesN) !== String(editing.usesN0);
    const nUsos = Number(editing.usesN) > 0 ? Number(editing.usesN) : 0;
    let nuevoDef;
    if (f.campo === 'customCards') {
      nuevoDef = { ...f.raw, name: editing.name, cost: editing.cost, tag: editing.tag, desc: editing.desc, req: editing.req, left: editing.left, right: editing.right,
        ...(usosCambiados ? { usesN: nUsos || '', usesRest: nUsos ? editing.usesRest : '' } : {}) };
    } else {
      const rasgo = { ...f.raw, name: editing.name, cost: editing.cost, desc: editing.desc, left: editing.left, right: editing.right,
        uses: usosCambiados ? (nUsos ? { n: nUsos, rest: editing.usesRest === 'DC' ? 'DC' : 'DL' } : null) : f.raw.uses };
      nuevoDef = { ...f.def, rasgos: f.def.rasgos.map((r, j) => (j === f.i ? rasgo : r)) };
    }
    setGuardandoClub(true);
    try {
      const datos = f.tipo.limpiar(nuevoDef);
      const r = await actualizarEnBiblioteca({ id: f.def.bib.id, versionBase: f.def.bib.version, nombre: f.tipo.nombre(nuevoDef), libro: f.tipo.libro(nuevoDef), datos, nota: `Carta «${editing.name}» editada desde el taller` });
      olvidarListasClub();
      const conBib = { ...nuevoDef, bib: { id: f.def.bib.id, version: r.version, firma: f.tipo.firma(nuevoDef) } };
      update((c) => {
        const ov = { ...(c.overrides || {}) }; delete ov[editing.key];
        if (f.campo === 'customCards') return { overrides: ov, customCards: (c.customCards || []).map((x) => (x.id === f.def.id ? { ...conBib, id: x.id } : x)) };
        return { overrides: ov, [f.campo]: conBib };
      });
      setNotice(`«${editing.name}» guardada también en el club (versión ${r.version}). Los demás la traen con «Traer versiones nuevas».`);
      setEditing(null);
    } catch (e) {
      setNotice(/mientras editabas/.test(e.message || '')
        ? 'Alguien actualizó esa entrada en el club mientras editabas. Pulsa «Traer versiones nuevas» (paso 1) y vuelve a editarla.'
        : `No se pudo guardar en el club: ${e.message || e}`);
    } finally {
      setGuardandoClub(false);
    }
  };
  const saveEdit = () => {
    const { key, original, usesN0, ...vals } = editing;
    update((c) => ({ overrides: { ...(c.overrides || {}), [key]: vals } }));
    setEditing(null);
  };
  const restoreEdit = () => {
    update((c) => { const o = { ...(c.overrides || {}) }; delete o[editing.key]; return { overrides: o }; });
    setEditing(null);
  };
  const saveListItem = (field, draft, clear) => {
    if (!draft?.name?.trim()) return;
    update((c) => {
      const list = c[field] || [];
      return { [field]: list.some((x) => x.id === draft.id) ? list.map((x) => (x.id === draft.id ? draft : x)) : [...list, draft] };
    });
    clear(null);
  };
  const removeListItem = (field, id) => update((c) => ({ [field]: (c[field] || []).filter((x) => x.id !== id) }));
  // La dote de origen que trajo un trasfondo del club (deTrasfondo) se va al cambiar de trasfondo: así probar varios no
  // deja una carta por cada uno. Se queda si la usas en otra parte (una mejora de nivel, por ejemplo)
  const sinDoteDeTrasfondo = (c, featNuevo = '') => {
    const prev = String(c.customBg?.feat || '');
    if (!prev.startsWith('club:') || prev === featNuevo) return {};
    const carta = (c.customCards || []).find((x) => `club:${x.id}` === prev);
    if (!carta?.deTrasfondo || JSON.stringify(c.feats || {}).includes(prev)) return {};
    return { customCards: (c.customCards || []).filter((x) => x.id !== carta.id) };
  };
  const chooseBackground = (id) => update((c) => ({ ...(id ? sinDoteDeTrasfondo(c) : {}), backgroundId: id, bgBonus: { ...(c.bgBonus || {}), mode: c.bgBonus?.mode === 'included' ? 'included' : '2-1', plus2: '', plus1: '' } }));
  // Dotes de otros libros (cartas personalizadas con etiqueta de dote) para Mejoras por nivel y dote de origen
  const dotesClub = (ch.customCards || []).filter((c) => /dote|feat/i.test(c.tag || '') || c.requisito);
  // Carta que llega de la biblioteca (o que se acaba de publicar): reemplaza a la suya o se agrega
  const guardarCartaClub = (n) => update((c) => {
    const l = c.customCards || [];
    const i = l.findIndex((x) => (n.id && x.id === n.id) || (n.bib && x.bib?.id === n.bib.id));
    const carta = { ...n, id: i >= 0 ? l[i].id : n.id || `cc${Date.now()}` };
    return { customCards: i >= 0 ? l.map((x, j) => (j === i ? carta : x)) : [...l, carta] };
  });
  // Trasfondo propio para la biblioteca: si su dote de origen es una dote del club, va por nombre y enlace
  const cbAhora = { abilities: ['', '', ''], skills: ['', ''], tool: '', feat: '', ...(ch.customBg || {}) };
  const cartaOrigen = String(cbAhora.feat).startsWith('club:') ? (ch.customCards || []).find((c) => `club:${c.id}` === cbAhora.feat) : null;
  const trasfondoDef = {
    name: ch.customBackground || '', libro: cbAhora.libro || '', abilities: cbAhora.abilities, skills: cbAhora.skills, tool: cbAhora.tool, feat: cbAhora.feat, ...(cbAhora.pagina ? { pagina: cbAhora.pagina } : {}),
    ...(cartaOrigen ? { featClub: { nombre: cartaOrigen.name, bib: cartaOrigen.bib?.id || '' } } : {}),
    ...(cbAhora.bib ? { bib: cbAhora.bib } : {}),
  };
  const aplicarTrasfondo = (n) => {
    // Su dote de origen del club: la que ya tengas (por enlace o nombre) o se trae de la biblioteca
    const fc = n.featClub;
    const yaEsta = fc ? (ch.customCards || []).find((c) => (fc.bib && c.bib?.id === fc.bib) || c.name?.trim().toLowerCase() === fc.nombre.trim().toLowerCase()) : null;
    const featNuevo = yaEsta ? `club:${yaEsta.id}` : n.feat || '';
    update((c) => ({ ...sinDoteDeTrasfondo(c, featNuevo), customBackground: n.name || '', customBg: { abilities: [0, 1, 2].map((i) => n.abilities?.[i] || ''), skills: [0, 1].map((i) => n.skills?.[i] || ''), tool: n.tool || '', feat: featNuevo, libro: n.libro || '', ...(n.pagina ? { pagina: n.pagina } : {}), ...(n.bib ? { bib: n.bib } : {}) } }));
    if (fc && !yaEsta && fc.bib) {
      obtenerDeBiblioteca(fc.bib).then((item) => {
        if (!item) return;
        const id = `cc${Date.now()}`;
        guardarCartaClub({ ...TIPO_DOTE.importar(item), id, deTrasfondo: true });
        update((c) => ({ customBg: { ...(c.customBg || {}), feat: `club:${id}` } }));
      }).catch(() => setNotice(`No se pudo traer la dote «${fc.nombre}» de la biblioteca: búscala en «Buscar dotes y cartas del club».`));
    }
  };
  // Elegir algo de la biblioteca directo en una lista (clase, especie, subclase, trasfondo, dote)
  const traerDelClub = async (id, usar) => {
    try {
      const item = await obtenerDeBiblioteca(id);
      if (!item) throw new Error('no está');
      usar(item);
    } catch {
      setNotice('No se pudo traer eso de la biblioteca. Prueba de nuevo.');
    }
  };
  // Guarda un personaje en la cuenta y deja en la lista la versión con su id de la nube (el préstamo lo necesita)
  const subirNube = async (c) => {
    if (!userId) throw new Error('Inicia sesión para guardarlo en tu cuenta.');
    const g = await guardarMazo({ ...c, isExample: false }, userId);
    const conId = { ...g, id: g.cloudId };
    setStore((s) => ({ ...s, characters: s.characters.map((x) => (x.id === c.id ? conId : x)), currentId: s.currentId === c.id ? conId.id : s.currentId }));
    return conId;
  };
  // Ocultar o volver a mostrar un personaje en «Mis personajes» (no se borra nada). Si ya está guardado en la cuenta, la
  // marca se guarda sola para que se vea igual en otros dispositivos; los prestados y los que tienen cambios sin guardar
  // la guardan con el siguiente «Guardar»
  const ocultarPersonaje = (c, oculto) => {
    const marca = oculto ? { oculto: true, ocultoEn: new Date().toISOString() } : { oculto: false, ocultoEn: null };
    setStore((s) => ({ ...s, characters: s.characters.map((x) => (x.id === c.id ? { ...x, ...marca } : x)) }));
    if (userId && c.cloudId && !c.dirty && !c.prestamo) {
      guardarMazo({ ...c, ...marca, isExample: false }, userId).catch((err) => setNotice('No se pudo guardar en tu cuenta que está oculto: ' + err.message));
    }
  };
  const reemplazaPropia = async (actual, nuevoId, que) => !actual?.name || actual.bib?.id === nuevoId || !((actual.rasgos || []).length)
    || preguntar(`Tu ${que} propia «${actual.name}» se reemplaza. ¿Seguir?`);
  const usarClaseClub = async (x) => {
    if (ch.clasePropia?.bib?.id === x.id) { update({ classId: 'propia', spells: [], subclassId: '' }); return; }
    if (!(await reemplazaPropia(ch.clasePropia, x.id, 'clase'))) return;
    traerDelClub(x.id, (item) => update({ classId: 'propia', spells: [], subclassId: '', clasePropia: TIPO_CLASE.importar(item) }));
  };
  const usarEspecieClub = async (x) => {
    if (ch.especiePropia?.bib?.id === x.id) { update({ speciesId: 'propia' }); return; }
    if (!(await reemplazaPropia(ch.especiePropia, x.id, 'especie'))) return;
    traerDelClub(x.id, (item) => update({ speciesId: 'propia', especiePropia: TIPO_ESPECIE.importar(item) }));
  };
  // Subclase del club para una clase de la multiclase (se guarda dentro de esa entrada como subPropia)
  const usarSubclaseClubMc = (i, x) => traerDelClub(x.id, (item) => update((c) => ({
    multiclase: (c.multiclase || []).map((m, j) => (j === i ? { ...m, subclassId: `club:${x.id}`, subPropia: tipoSubclase(paraPropiaMc, ch.clasePropia?.name || 'Clase propia').importar(item) } : m)),
  })));
  const usarSubclaseClub = (x) => {
    if (ch.customSubclass?.bib?.id === x.id) { update({ useCustomSubclass: true }); return; }
    traerDelClub(x.id, (item) => update({ useCustomSubclass: true, customSubclass: tipoSubclase(paraClaseSub, d.cl.name).importar(item) }));
  };
  // Dote de la biblioteca: se agrega como carta y queda puesta donde se eligió (mejora o dote de origen)
  const usarDoteClub = (x, poner) => traerDelClub(x.id, (item) => {
    const id = `cc${Date.now()}`;
    guardarCartaClub({ ...TIPO_DOTE.importar(item), id });
    poner(`club:${id}`);
  });
  const setCb = (patch) => update((c) => ({ customBg: { abilities: ['', '', ''], skills: ['', ''], tool: '', feat: '', ...(c.customBg || {}), ...patch } }));
  const setBb = (patch) => update((c) => ({ bgBonus: { mode: '2-1', plus2: '', plus1: '', ...(c.bgBonus || {}), ...patch } }));

  const hiddenCount = cards.filter((c) => c.hidden).length;
  const repetidas = duplicatedCustoms(ch, cards);
  const nRepetidas = Object.keys(repetidas).length;
  const [confirmRep, setConfirmRep] = [notice === '__rep__', (v) => setNotice(v ? '__rep__' : '')];
  const quitarRepetidas = () => {
    if (!confirmRep) { setConfirmRep(true); return; }
    update((c) => ({ customCards: (c.customCards || []).filter((x) => !repetidas[x.id]) }));
    setConfirmRep(false);
  };
  const shownCards = showHidden ? cards : cards.filter((c) => !c.hidden);

  const portrait = ch.art.hero;
  // Arte de cada carta: la imagen subida; si no hay, el retrato (si así se eligió) o el dibujo vectorial
  const artFor = (card) => ch.art[card.key] || (ch.artDefault === 'retrato' && card.kind !== 'hero' ? portrait : null);

  // Conjuros disponibles
  // Otorgados por dotes/especie (✦) y siempre preparados por la clase o subclase (●): ninguno cuenta
  // Conjuros marcados a mano que no vienen de ningún lado (para avisar a quien no lanza conjuros)
  const sinFuente = (ch.spells || []).filter((id) => !d.granted.has(id) && !d.siempre.has(id)).map((id) => SPELLS.find((s) => s.id === id)).filter(Boolean);
  const grantedIds = new Map([...d.granted, ...[...d.siempre].map(([id, f]) => [id, `${f} (siempre preparado)`])]);
  const ligaOn = !!ch.liga?.activa;
  // Celular: el mazo en vivo no se dibuja hasta pedirlo (ni al imprimir se pierde: se fuerza antes)
  const esCelular = useCelular();
  const [verMazoCel, setVerMazoCel] = useState(false);
  // Estilo de la impresión: normal (los dibujos del Taller, gratis) o pixel art (con pase): esquinas rectas, marco
  // negro y el arte en bloques, como las cartas del juego
  const [imprimirPixel, setImprimirPixel] = useState(false);
  const idImpresion = ch.cloudId || ch.id;
  // Límites de impresión de esta cuenta, para mostrarlos junto a las opciones (null: sin datos todavía)
  const limitesImpresion = (() => {
    if (!userId) return { visitante: true };
    if (!taller || !reglasTaller) return null;
    if (taller.admin) return { todo: 'Cuenta de administrador: todo incluido' };
    if (reglasTaller.reversos) return { todo: taller.pase_activo ? 'Pase del mes: todo incluido' : 'Pase de extras de este personaje: todo incluido' };
    return { libre: true }; // los frentes en estilo normal se imprimen gratis, todos los mazos que quieras
  })();
  // «Imprimir» desde la lista de personajes o el menú «…»: no imprime de una vez; lleva a las opciones de impresión
  // (con los límites a la vista) y las resalta un momento
  const panelImpresion = useRef(null);
  const [resaltarImpresion, setResaltarImpresion] = useState(false);
  const irAImprimir = () => {
    setVerMazoCel(true);
    setTimeout(() => {
      panelImpresion.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setResaltarImpresion(true);
      setTimeout(() => setResaltarImpresion(false), 2600);
    }, 450);
  };
  // ¿Qué se puede imprimir ahora mismo? null = todo bien; si no, el motivo (mismas reglas para el botón y para Ctrl+P)
  const motivoSinImprimir = () => {
    if (!userId) return imprimirReverso || imprimirPixel ? 'cuenta' : null;
    if (!reglasTaller) return null; // sin el SQL de cobros (o cargando): no se frena nada
    if (imprimirReverso && !reglasTaller.reversos) return 'reversos';
    if (imprimirPixel && !reglasTaller.pixel) return 'pixel';
    return null;
  };
  const avisoSinImprimir = (m) => {
    if (m === 'cuenta') setPedirPase({ texto: `${imprimirReverso ? 'Imprimir con reversos' : 'Imprimir en pixel art'} es parte del pase de extras, y para eso necesitas una cuenta. Sin cuenta puedes imprimir los frentes en el estilo normal.`, extras: false });
    else if (m === 'reversos') avisoPase('Imprimir con reversos');
    else if (m === 'pixel') avisoPase('Imprimir en pixel art');
  };
  const imprimir = async () => {
    // Gratis: el mazo de cualquier personaje con los dibujos del Taller. Reversos y pixel art: con el pase de extras
    const m = motivoSinImprimir();
    if (m) { avisoSinImprimir(m); return; }
    if (userId && reglasTaller) registrarImpresion(idImpresion).catch(() => {}); // solo se anota (estadística del admin); ya no frena
    if (imprimirPixel) await new Promise((r) => setTimeout(r, 900)); // que terminen de armarse los dibujos en pixel
    document.documentElement.dataset.impresion = 'ok'; // ya se revisó: el aviso de Ctrl+P no hace falta
    flushSync(() => setVerMazoCel(true)); window.print();
  };
  // Ctrl+P (o el menú del navegador) sin pasar por «Imprimir mazo»: mismas reglas. Si no se puede, la hoja sale con
  // un aviso en lugar de las cartas; si se puede y es un mazo gratis nuevo, se anota igual
  const reglasPrint = useRef(null);
  reglasPrint.current = { motivo: motivoSinImprimir, id: idImpresion, anotar: !!(userId && reglasTaller && !reglasTaller.reversos) };
  useEffect(() => {
    const raiz = document.documentElement;
    const antes = () => {
      flushSync(() => setVerMazoCel(true));
      if (raiz.dataset.impresion === 'ok') return;
      const r = reglasPrint.current;
      const m = r.motivo();
      raiz.dataset.impresion = m ? 'bloqueada' : 'ok';
      if (!m && r.anotar) registrarImpresion(r.id).catch(() => {});
    };
    const despues = () => { delete raiz.dataset.impresion; };
    window.addEventListener('beforeprint', antes);
    window.addEventListener('afterprint', despues);
    return () => { window.removeEventListener('beforeprint', antes); window.removeEventListener('afterprint', despues); delete raiz.dataset.impresion; };
  }, []);
  const availableSpells = SPELLS.filter((s) => {
    if (ligaOn && LIGA.conjurosProhibidos.includes(s.id)) return false;
    if (!enLibros(s) && !(ch.spells || []).includes(s.id)) return false; // de un libro que esta partida no usa (Libros de 2014)
    if (spellScope === 'all' || grantedIds.has(s.id)) return true;
    // Conjuros que un rasgo o dote suma a tu lista (si lanzas conjuros)
    if (d.listaExtra.has(s.id) && (d.caster || d.lanzadores.length) && (s.lvl === 0 || s.lvl <= (d.maxSpellLevel || 0))) return true;
    // Multiclase: la lista de cada clase lanzadora, hasta el nivel que esa clase puede preparar
    if (d.multi && d.lanzadores.length) return d.lanzadores.some((x) => x.list && s.cls.includes(x.list) && (s.lvl === 0 || s.lvl <= x.max));
    if (!d.spellList) return false;
    return s.cls.includes(d.spellList) && (s.lvl === 0 || s.lvl <= d.maxSpellLevel);
  });
  const normalizar = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const filtroConjuro = (s) => !spellQ.trim() || normalizar(`${s.name} ${s.en || ''} ${s.school} ${s.desc}`).includes(normalizar(spellQ.trim()));
  const spellsByLevel = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((l) => availableSpells.filter((s) => s.lvl === l && filtroConjuro(s))).filter((g) => g.length);

  // Libros de la partida: los usa la biblioteca para filtrar y para ofrecer «Agregar ese libro»
  const otrosLibros = [...d.libros].some((l) => l !== 'phb');
  const librosCtx = { libros: d.libros, otros: otrosLibros, liga: ligaOn, activar: (id) => update(() => ({ libros: [...new Set([...[...d.libros].filter((x) => x !== 'phb'), id])] })) };

  // Club (amigos y mazos compartidos): en la barra del personaje, o en el encabezado de «Mis personajes»
  const club = supabase && !cargandoAuth ? (
    <ClubCartas userId={userId} juego="dnd" item={ch}
      onRecibido={(g) => { setStore((s) => ({ ...s, characters: [...s.characters.filter((c) => !c.isExample), { ...g, id: g.cloudId }], currentId: g.cloudId })); setStep(0); setInicio(false); }} />
  ) : null;

  return (
    <LibrosCtx.Provider value={librosCtx}>
    <CabeceraFija cabRef={cabRef} />
    <div className={`zc-page${ligaOn ? ' zc-liga' : ''}`} style={ligaOn && faccionLiga(ch.liga?.faccion) ? { '--fac': faccionLiga(ch.liga.faccion).color, '--fac2': faccionLiga(ch.liga.faccion).color2 } : undefined}>
      <header ref={cabRef} className={`zc-header no-print${mostrarInicio ? ' en-inicio' : ''}`}>
        <div className="zc-cab-top">
          <div className="zt-juegos" role="tablist" aria-label="Juego">
            <span role="tab" aria-selected="true" className="is-on">D&amp;D 2024</span>
            <Link to="/bitacora/cartas/trench" role="tab" aria-selected="false">Trench Crusade</Link>
          </div>
          {/* La página de la temporada (lore, reglas, baneos) a mano siempre, sin tener que crear o editar un personaje;
              se abre en otra pestaña para no perder lo que se está armando. El logo de la Liga queda como estaba. */}
          <div className="zc-liga-marca">
            <Link className="zc-liga-temporada" to="/bitacora/cartas/liga" target="_blank" rel="noopener" title={`${LIGA.nombre}: lore, reglas y baneos (se abre en otra pestaña)`}>
              {!ligaOn && LIGA.tema?.emblema && <img src={LIGA.tema.emblema} alt="" />}
              <span><b>{LIGA.temporada} ↗</b><small>Lore, reglas y baneos</small></span>
            </Link>
            {ligaOn && LIGA.tema?.logo && <img className="zc-liga-logo" src={LIGA.tema.logo} alt={`${LIGA.nombre} · ${LIGA.sede}`} />}
            {ligaOn && faccionLiga(ch.liga?.faccion)?.escudo && <img className="zc-liga-escudo" src={faccionLiga(ch.liga.faccion).escudo} alt={faccionLiga(ch.liga.faccion).name} title={`${faccionLiga(ch.liga.faccion).name} · «${faccionLiga(ch.liga.faccion).lema}»`} />}
          </div>
        </div>
        {/* Barra del personaje: elegir o crear, nombre y nivel (a la vista en todos los pasos) y acciones */}
        <div className="zc-charbar">
          <div className="zc-char-pick">
            <select value={ch.id} aria-label="Personaje" onChange={(e) => { cambiarA(e.target.value); setStep(0); }}>
              {store.characters.some((c) => c.cloudId) && (
                <optgroup label="En tu cuenta">
                  {store.characters.filter((c) => c.cloudId && (!c.oculto || c.id === ch.id)).map((c) => <option key={c.id} value={c.id}>{etiqueta(c)}</option>)}
                </optgroup>
              )}
              <optgroup label="Solo en este navegador">
                {store.characters.filter((c) => !c.cloudId && (!c.oculto || c.id === ch.id)).map((c) => <option key={c.id} value={c.id}>{etiqueta(c)}</option>)}
              </optgroup>
            </select>
            <button className="zc-btn zc-btn-ghost zc-btn-icon" onClick={createCharacter} title="Nuevo personaje" aria-label="Nuevo personaje">+</button>
            {(
              <button className="zc-btn zc-btn-ghost zc-btn-icon zc-btn-pregen" onClick={() => { setInicio(true); setForzarEditor(false); window.scrollTo({ top: 0 }); }} title="Mis personajes" aria-label="Mis personajes">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7.5" height="9" rx="1.2" /><rect x="13.5" y="3" width="7.5" height="9" rx="1.2" /><rect x="3" y="14" width="7.5" height="7" rx="1.2" /><rect x="13.5" y="14" width="7.5" height="7" rx="1.2" /></svg>
              </button>
            )}
            {esAdmin && (
              <button className="zc-btn zc-btn-ghost zc-btn-icon zc-btn-pregen" onClick={() => setDefinitivo(true)} title="Deck definitivo: todas las cartas para revisarlas (solo administradores)" aria-label="Deck definitivo">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="10" height="14" rx="1.5" /><rect x="8" y="7" width="10" height="14" rx="1.5" /><path d="M11 12h4M11 15h4" /></svg>
              </button>
            )}
            <button className="zc-btn zc-btn-ghost zc-btn-icon zc-btn-pregen" onClick={() => setPregenAbierta(true)} title="Pregenerados: personajes listos para jugar" aria-label="Personajes pregenerados">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="11" height="15" rx="1.5" /><path d="M8 3h11.5A1.5 1.5 0 0 1 21 4.5V17" /><path d="M8.5 10.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.3 1.3.4-2.6-1.9-1.8 2.6-.4z" /></svg>
            </button>
          </div>
          <label className="zc-char-name">
            <span>Nombre</span>
            <input value={ch.name} readOnly={bloqueado} onChange={(e) => update({ name: e.target.value })} />
          </label>
          <div className="zc-char-level">
            <span>{d.multi ? `Nivel ${d.cl.name}` : 'Nivel'}{d.multi ? <small className="zc-nivel-total"> · total {d.lvlTotal}</small> : null}</span>
            <div className="zc-stepper">
              <button type="button" onClick={() => update({ level: Math.max(1, (Number(ch.level) || 1) - 1) })} disabled={bloqueado || d.lvl <= 1} aria-label="Bajar nivel">−</button>
              <input type="number" min="1" max="20" value={ch.level} readOnly={bloqueado} aria-label="Nivel" onChange={(e) => update({ level: Math.max(1, Math.min(20 - (d.lvlTotal - d.lvl), Number(e.target.value) || 1)) })} />
              <button type="button" onClick={() => { const n = Math.min(20, (Number(ch.level) || 1) + 1); update({ level: n }); if (n > (Number(ch.level) || 1) && !faltaClase) setSubida(n); }} disabled={bloqueado || d.lvlTotal >= 20} aria-label="Subir nivel">+</button>
            </div>
          </div>
          <label className="zc-char-reglas">
            <span>Reglas</span>
            <select value={ch.liga?.activa ? 'liga' : ''} disabled={bloqueado} aria-label="Reglas de juego"
              onChange={(e) => { const on = e.target.value === 'liga'; update({ liga: { ...(ch.liga || {}), activa: on, ...(on && !ch.liga?.temporada ? { temporada: LIGA.id } : {}) } }); if (on) setStep(0); }}>
              <option value="">D&amp;D 2024</option>
              <option value="liga">{LIGA.nombre}</option>
            </select>
          </label>
          <div className="zc-char-actions">
            <button className="zc-btn zc-btn-deck" onClick={() => openMazo()}>Modo mazo</button>
            <button className="zc-btn zc-btn-ghost" onClick={() => setEntrarMesa('')} title="Jugar en vivo con tu grupo">Mesa</button>
            {supabase && (userId ? (
              bloqueado
                ? <button className="zc-btn zc-btn-gold" onClick={() => setEditando(true)}>Editar</button>
                : ch.cloudId && !ch.dirty
                  ? <button className="zc-btn zc-btn-gold" onClick={() => setEditando(false)} title="Cerrar la edición sin cambios">Listo</button>
                  : <>
                    <button className="zc-btn zc-btn-gold" onClick={() => saveToAccount()} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
                    {(ch.cloudId || !ch.isExample) && (
                      <button className="zc-btn zc-btn-ghost zc-btn-descartar" onClick={descartarCambios} disabled={guardando}
                        title={ch.cloudId ? 'Vuelve a como estaba guardado en tu cuenta' : 'Elimina este personaje sin guardar'}>
                        {confirmDescartar ? (ch.cloudId ? '¿Descartar? Toca otra vez' : '¿Eliminar? Toca otra vez') : 'Descartar'}
                      </button>
                    )}
                  </>
            ) : (
              <Link className="zc-btn zc-btn-gold" to="/cuenta/login?volver=/bitacora/cartas">Guardar</Link>
            ))}
            {!(mostrarInicio) && club}
            <details className="zc-more" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { e.currentTarget.open = false; setConfirmDel(false); } }}>
              <summary className="zc-btn zc-btn-ghost" aria-label="Más acciones" title="Más acciones">⋯</summary>
              <div className="zc-more-menu">
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; irAImprimir(); }}>Imprimir mazo (3×3)…</button>
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; exportarFicha(); }}>Exportar ficha (PDF A4)</button>
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; exportarFicha(true); }}>Exportar ficha + descripción de conjuros</button>
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; exportarResumen(); }}>Exportar resumen (.txt)</button>
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; createCharacter(); }}>Nuevo personaje</button>
                <button className="zc-more-danger" onClick={deleteCharacter} disabled={store.characters.length <= 1}>
                  {confirmDel ? `¿Eliminar a ${ch.name}? Toca otra vez` : 'Eliminar personaje'}
                </button>
              </div>
            </details>
          </div>
          {supabase && !cargandoAuth && <EstadoGuardado userId={userId} item={ch} volver="/bitacora/cartas" />}
        </div>
      </header>

      {dupGuardar && (
        <div className="zc-dup-banner no-print">
          <span>Ya tienes en tu cuenta un personaje llamado <b>{dupGuardar.name}</b> ({CLASSES[dupGuardar.classId]?.name || 'sin clase'} {dupGuardar.level}). ¿Qué hago?</span>
          <button className="zc-btn zc-btn-gold" onClick={() => saveToAccount('reemplazar')}>Reemplazarlo con este (borra el otro)</button>
          <button className="zc-btn" onClick={() => saveToAccount('otro')}>Guardar como otro</button>
          <button className="zc-btn zc-btn-ghost" onClick={() => setDupGuardar(null)}>Cancelar</button>
        </div>
      )}
      {pedirPase && (
        <div className="zc-notice zc-pase no-print" role="status">
          <span>{pedirPase.texto}</span>
          {pedirPase.extras && ch.cloudId && taller && !taller.admin && (
            <button type="button" className="zc-btn zc-btn-gold" onClick={async () => { try { const r = await comprar('extras', { id: ch.cloudId, nombre: ch.name }); window.location.assign(r.init_point); } catch (e) { setPedirPase({ texto: e.message, extras: false }); } }}>Pase de extras · S/ 10</button>
          )}
          <Link className="zc-btn zc-btn-ghost" to="/taller/planes">Ver planes</Link>
          <button type="button" className="zc-link" onClick={() => setPedirPase(null)} aria-label="Cerrar">×</button>
        </div>
      )}
      {notice && notice !== '__rep__' && (
        <div className="zc-notice no-print" onClick={() => setNotice('')}>{notice} <span>×</span></div>
      )}
      {mazoCalc.roto && (
        <div className="zc-notice no-print" role="alert">Algo de este personaje no se pudo calcular ({mazoCalc.roto}). Se muestra sin multiclase ni mejoras hasta que lo corrijas en el editor; no se borró nada.</div>
      )}

      {esperandoLista && <p className="zc-cargando-lista no-print" role="status">Cargando tus personajes…</p>}
      {mostrarInicio && (
        <MisPersonajes
          taller={taller}
          personajes={store.characters.filter((c) => !c.isExample && !vacio(c))}
          actualId={ch.id}
          onJugar={(id) => { cambiarA(id); setInicio(false); volverAlInicio.current = true; setStep(0); openMazo(); }}
          onEditar={(id) => { cambiarA(id, { editar: true }); if (id === ch.id) setEditando(true); setInicio(false); setStep(0); window.scrollTo({ top: 0 }); }}
          onFicha={(pj, detalle) => exportarFicha(detalle, pj)}
          onResumen={(pj) => exportarResumen(pj)}
          onImprimir={(id) => { cambiarA(id); setInicio(false); irAImprimir(); }}
          onEliminar={(pj) => borrarPersonaje(pj)}
          onOcultar={ocultarPersonaje}
          onPasarAlOriginal={pasarAlOriginal}
          esAdmin={!!esAdmin}
          onRecargar={() => setRecargarNube((n) => n + 1)}
          onSubirNube={esAdmin ? subirNube : null}
          onNuevo={() => { createCharacter(); setInicio(false); }}
          onPregenerados={() => setPregenAbierta(true)}
          onArmarAuto={() => setArmarAbierto(true)}
          armado={armado}
          onMesa={() => setEntrarMesa('')}
          onElegir={(id) => cambiarA(id)}
          onMesaCon={(id) => { cambiarA(id); setEntrarMesa(entrarMesa || ''); }}
          club={club}
          visitante={!userId} />
      )}
      {/* Personaje guardado: en escritorio las cartas ocupan todo el ancho hasta tocar «Editar» arriba */}
      <div className={`zc-layout${bloqueado ? ' is-bloqueado' : ''}${mostrarInicio || esperandoLista ? ' is-oculto' : ''}`}>
        {/* ---------------- Asistente ---------------- */}
        <aside className="zc-wizard no-print">
          {bloqueado ? (
            <div className="zc-panel zc-bloqueado">
              <p className="eyebrow">Personaje guardado</p>
              <h3>{ch.name}</h3>
              <p>La configuración está cerrada para que nada cambie sin querer. Puedes jugar en <b>Modo mazo</b>, imprimir o revisar las cartas.</p>
              <div className="zc-bloqueado-acc">
                <button className="zc-btn zc-btn-gold" onClick={() => setEditando(true)}>Editar personaje</button>
                <button className="zc-btn zc-btn-deck" onClick={() => openMazo()}>Modo mazo</button>
              </div>
            </div>
          ) : (<>
          <ol className="zc-steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>
                <button onClick={() => setStep(i)}><span>{i + 1}</span>{s}</button>
              </li>
            ))}
          </ol>

          <div className="zc-panel" ref={panelRef} onClick={alPlegar} onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('zc-plegable-h')) { e.preventDefault(); alPlegar(e); } }}>

            {step === 0 && <PanelLibros ch={ch} d={d} update={update} userId={userId} esAdmin={!!esAdmin} />}
            {step === 0 && <PanelLiga ch={ch} d={d} metodo={metodo} update={update} />}
            {step === 0 && !ch.prestamo && (armarLibre
              ? <p className="zxo-fila"><button type="button" className="zc-btn zc-btn-gold zaa-abrir" onClick={() => setArmarAbierto(true)}>✦ Armar automáticamente</button> <small className="zc-hint">eliges especie y clase y el Taller arma el resto (nivel 1){armado.ilimitado ? '' : ` · ${armado.quedan === 1 ? 'te queda 1 gratis hoy' : `te quedan ${armado.quedan} gratis hoy`}`}</small></p>
              : armado.sesion
                ? <p className="zxo-fila"><Link className="zc-btn zc-btn-ghost zaa-abrir is-cerrado" to="/taller/planes">✦ Armar automáticamente · con pase</Link> <small className="zc-hint">ya usaste tus {ARMADOS_GRATIS} armados gratis de hoy; mañana tienes {ARMADOS_GRATIS} más, o sin límite con el pase del mes</small></p>
                : <p className="zxo-fila"><Link className="zc-btn zc-btn-ghost zaa-abrir is-cerrado" to="/cuenta/login?volver=/bitacora/cartas">✦ Armar automáticamente</Link> <small className="zc-hint">inicia sesión: cada cuenta tiene {ARMADOS_GRATIS} armados gratis por día</small></p>)}
            {step === 0 && <p className="zxo-fila"><button type="button" className="zc-link zxo-abrir" onClick={() => setExplorar('especie')}>ⓘ ¿Qué da cada especie y sus linajes?</button></p>}
            {step === 0 && (
              <div className="zc-choice-grid">
                {Object.entries(SPECIES).filter(([id]) => id !== 'propia' || otrosLibros || ch.speciesId === 'propia').map(([id, s]) => {
                  // La especie propia enlazada a la biblioteca ya sale abajo con su nombre: aquí queda para escribir otra
                  const enlazada = id === 'propia' && ch.especiePropia?.bib && especiesClub.some((x) => x.id === ch.especiePropia.bib.id);
                  if (enlazada) {
                    return (
                      <button key={id} className="zc-choice" onClick={async () => { if (await preguntar(`Tu especie «${s.name}» del club se reemplaza por una en blanco. ¿Seguir?`)) update({ speciesId: 'propia', especiePropia: { ...ESPECIE_PROPIA_VACIA } }); }}>
                        <b>Escribir otra especie</b><small className="zc-muted">De un libro que aún no está en la biblioteca</small>
                      </button>
                    );
                  }
                  return (
                  <button key={id} className={`zc-choice ${ch.speciesId === id && !faltaEsp ? 'is-on' : ''}`} onClick={() => update({ speciesId: id })}>
                    <b>{s.name}</b>
                    <small>{s.size} · {s.speed} pies{s.darkvision ? ` · Visión ${s.darkvision}` : ''}</small>
                    <small className="zc-muted">{s.propia ? (s.traits.length ? s.traits.map((t) => t.name).join(', ') : 'La escribes tú (otros libros)') : s.traits.map((t) => t.name).join(', ')}</small>
                  </button>
                  );
                })}
                {especiesClub.map((x) => (
                  <button key={x.id} className={`zc-choice ${ch.speciesId === 'propia' && ch.especiePropia?.bib?.id === x.id ? 'is-on' : ''}`} onClick={() => usarEspecieClub(x)}>
                    <b>{x.nombre}</b>
                    <small>{abrevDe(x.libro) && <span className="zc-sello-mini">{abrevDe(x.libro)}</span>} Biblioteca del club · v{x.version}</small>
                  </button>
                ))}
              </div>
            )}
            {step === 0 && ch.speciesId === 'propia' && <PanelEspeciePropia ch={ch} update={update} userId={userId} />}
            {step === 0 && !faltaEsp && (() => {
              // Linaje de la especie y dote extra del humano
              const sp = SPECIES[ch.speciesId];
              const humano = ch.speciesId === 'humano';
              if (!sp?.lineages && !humano && !sp?.spells) return null;
              const sf = humano ? ORIGIN_FEATS.find((f) => f.id === ch.speciesFeat) : null;
              const lista = sf?.magicInitiate;
              const setSs = (k, v) => update((c) => ({ speciesSpells: { ...(c.speciesSpells || {}), [k]: v } }));
              return (
                <div className="zc-box">
                  <h4>{sp.name}: tus elecciones</h4>
                  {sp.lineages && (
                    <label className="zc-field">
                      <span>{sp.lineageLabel || 'Linaje'}</span>
                      <select value={ch.lineage && sp.lineages[ch.lineage] ? ch.lineage : ''} onChange={(e) => update({ lineage: e.target.value })}>
                        <option value="">— Elige —</option>
                        {Object.entries(sp.lineages).filter(([id, l]) => !l.libro || libroEn(l.libro, d.libros) || id === ch.lineage).map(([id, l]) => <option key={id} value={id}>{l.name}{l.libro ? ` · ${libroDe(l.libro)?.abrev || l.libro}` : ''}</option>)}
                      </select>
                    </label>
                  )}
                  {sp.lineages && !d.lineage && <p className="zc-hint zc-warn">Sin elegir: las cartas muestran el texto general.</p>}
                  {d.lineage?.desc && <p className="zc-hint" dangerouslySetInnerHTML={{ __html: d.lineage.desc.replace(/\{prof\}/g, d.prof).replace(/\{CON\}/g, fmt(d.m.CON)) }} />}
                  {d.lineage?.cantripSwap && (
                    <label className="zc-field">
                      <span>Truco del {d.lineage.name}</span>
                      <select value={ch.lineageCantrip || d.lineage.spells?.[0]?.[0] || 'prestidigitacion'} onChange={(e) => update({ lineageCantrip: e.target.value })}>
                        {SPELLS.filter((x) => enLibros(x) && x.lvl === 0 && x.cls.includes(d.lineage.cantripSwap)).map((x) => <option key={x.id} value={x.id}>{nombreConjuro(x)}</option>)}
                      </select>
                    </label>
                  )}
                  {humano && (
                    <label className="zc-field">
                      <span>Versátil: dote de origen extra</span>
                      <select value={ch.speciesFeat || ''} onChange={(e) => update({ speciesFeat: e.target.value })}>
                        <option value="">— Elige —</option>
                        {ORIGIN_FEATS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                      </select>
                    </label>
                  )}
                  {lista && (
                    <div className="zc-row zc-row-stack">
                      {[['c1', 'Truco 1', 0], ['c2', 'Truco 2', 0], ['s1', 'Conjuro nv 1', 1]].map(([k, label, nv]) => (
                        <label key={k} className="zc-field"><span>{label}</span>
                          <select value={ch.speciesSpells?.[k] || ''} onChange={(e) => setSs(k, e.target.value)}>
                            <option value="">—</option>
                            {SPELLS.filter((x) => enLibros(x) && x.lvl === nv && x.cls.includes(lista)).map((x) => <option key={x.id} value={x.id}>{nombreConjuro(x)}</option>)}
                          </select>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
            {step === 0 && !faltaEsp && faltaClase && d.innatas?.size > 0 && (
              <p className="zc-hint">Tu especie o tu dote te dan magia ({[...d.innatas].join(', ')}): con qué característica se lanza lo eliges en el paso 2, al final, cuando ya tengas tu clase.</p>
            )}
            {step === 0 && (() => {
              const bi = d.bgInfo;
              const bb = ch.bgBonus || { mode: 'included' };
              const cb = { abilities: ['', '', ''], skills: ['', ''], tool: '', feat: '', ...(ch.customBg || {}) };
              const mi = bi.feat?.magicInitiate;
              const miCantrips = mi ? SPELLS.filter((x) => enLibros(x) && x.lvl === 0 && x.cls.includes(mi)) : [];
              const miSpells = mi ? SPELLS.filter((x) => enLibros(x) && x.lvl === 1 && x.cls.includes(mi)) : [];
              const setBs = (k, v) => update((c) => ({ bgSpells: { c1: '', c2: '', s1: '', ...(c.bgSpells || {}), [k]: v } }));
              return (
                <div className="zc-box">
                  <h4>Trasfondo <button type="button" className="zc-link zxo-abrir" onClick={() => setExplorar('trasfondo')}>ⓘ ¿Qué da cada uno?</button></h4>
                  <select value={ch.backgroundId || (ch.customBg?.bib && trasfondosClub.some((x) => x.id === ch.customBg.bib.id) ? `bib:${ch.customBg.bib.id}` : '')}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (!v.startsWith('bib:')) { chooseBackground(v); return; }
                      chooseBackground('');
                      traerDelClub(v.slice(4), (item) => aplicarTrasfondo(TIPO_TRASFONDO.importar(item)));
                    }}>
                    <option value="">Otro / lo escribo yo</option>
                    {Object.entries(BACKGROUNDS).map(([id, b]) => <option key={id} value={id}>{b.name}</option>)}
                    {trasfondosClub.length > 0 && (
                      <optgroup label="De tus libros (biblioteca del club)">
                        {trasfondosClub.map((x) => <option key={x.id} value={`bib:${x.id}`}>{x.nombre}{abrevDe(x.libro) ? ` · ${abrevDe(x.libro)}` : ''}</option>)}
                      </optgroup>
                    )}
                  </select>
                  {(() => {
                    // Dotes de origen que quedaron de trasfondos del club que probaste antes (o de antes de este arreglo)
                    const actual = String(ch.customBg?.feat || '');
                    const usadas = JSON.stringify(ch.feats || {});
                    const sobran = (ch.customCards || []).filter((x) => (x.deTrasfondo || (x.bib && /marca de drag|dote de origen|origin feat|dragonmark/i.test(`${x.tag || ''} ${x.left || ''}`)))
                      && (ch.backgroundId || `club:${x.id}` !== actual) && !usadas.includes(`club:${x.id}`));
                    if (!sobran.length) return null;
                    return (
                      <div className="zc-bg-sobran" role="status">
                        <p><b>{sobran.length === 1 ? 'Quedó 1 dote de origen' : `Quedaron ${sobran.length} dotes de origen`}</b> que no son de tu trasfondo actual (de trasfondos que probaste antes): {sobran.map((x) => x.name).join(', ')}. Cada una suma su carta y sus bonos.</p>
                        <button type="button" className="zc-btn zc-btn-ghost" disabled={bloqueado} onClick={async () => {
                          if (!(await preguntar(`Se quitan ${sobran.length === 1 ? 'esta dote' : `estas ${sobran.length} dotes`} de ${ch.name || 'tu personaje'}: ${sobran.map((x) => x.name).join(', ')}. Si alguna la elegiste a propósito, vuelve a agregarla desde «Buscar dotes y cartas del club». ¿Seguir?`, 'Quitarlas'))) return;
                          const ids = new Set(sobran.map((x) => x.id));
                          update((c) => ({ customCards: (c.customCards || []).filter((x) => !ids.has(x.id)) }));
                        }}>{sobran.length === 1 ? 'Quitarla' : 'Quitarlas'}</button>
                      </div>
                    );
                  })()}

                  {ch.backgroundId && BACKGROUNDS[ch.backgroundId] ? (
                    <dl className="zc-bg-info">
                      <dt>Puedes mejorar</dt><dd>{bi.abilities.join(', ')}</dd>
                      <dt>Habilidades</dt><dd>{bi.skills.join(' y ')} <small>(se marcan solas)</small></dd>
                      <dt>Herramienta</dt><dd>{bi.tool}</dd>
                      <dt>Dote de origen</dt><dd><b>{bi.feat?.name}</b> <small>(sale como carta)</small></dd>
                    </dl>
                  ) : (
                    <div className="zc-bg-custom">
                      <Plegable def={trasfondoDef} resumen={TIPO_TRASFONDO.resumen(trasfondoDef)}>
                      <BarraBiblioteca tipo={TIPO_TRASFONDO} userId={userId} setMsg={setNotice}
                        def={trasfondoDef}
                        aplicar={aplicarTrasfondo}
                        sugerir="¿Es de otro libro? Busca si alguien del club ya lo publicó." />
                                            <div className="zc-row">
                        <label className="zc-field"><span>Nombre</span>
                          <input value={ch.customBackground || ''} placeholder="Ej: Ladrón de guante blanco" onChange={(e) => update({ customBackground: e.target.value })} />
                        </label>
                        <label className="zc-field"><span>Libro</span>
                          <select value={cb.libro || ''} onChange={(e) => setCb({ libro: e.target.value })}>
                            <option value="">—</option>
                            {opcionesLibro(cb.libro).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                          </select>
                        </label>
                      </div>
                      <div className="zc-row">
                        {[0, 1, 2].map((i) => (
                          <label key={i} className="zc-field"><span>Caract. {i + 1}</span>
                            <select value={cb.abilities[i] || ''} onChange={(e) => { const a = [...cb.abilities]; a[i] = e.target.value; setCb({ abilities: a }); }}>
                              <option value="">—</option>
                              {ABILITIES.map((a) => <option key={a} value={a}>{a}</option>)}
                            </select>
                          </label>
                        ))}
                      </div>
                      <div className="zc-row">
                        {[0, 1].map((i) => (
                          <label key={i} className="zc-field"><span>Habilidad {i + 1}</span>
                            <select value={cb.skills[i] || ''} onChange={(e) => { const a = [...cb.skills]; a[i] = e.target.value; setCb({ skills: a }); }}>
                              <option value="">—</option>
                              {SKILLS.map(([n]) => <option key={n} value={n}>{n}</option>)}
                            </select>
                          </label>
                        ))}
                      </div>
                      <div className="zc-row">
                        <label className="zc-field"><span>Herramienta</span>
                          <input value={cb.tool} placeholder="Herramientas de ladrón" onChange={(e) => setCb({ tool: e.target.value })} />
                        </label>
                        <label className="zc-field"><span>Dote de origen</span>
                          <select value={cb.feat} onChange={(e) => {
                            const v = e.target.value;
                            if (v.startsWith('bib:')) { const x = dotesBib.find((y) => `bib:${y.id}` === v); if (x) usarDoteClub(x, (id) => setCb({ feat: id })); return; }
                            setCb({ feat: v });
                          }}>
                            <option value="">Ninguna / otra</option>
                            {ORIGIN_FEATS.map((x) => <option key={x.id} value={x.id}>{nombreConjuro(x)}</option>)}
                            {(otrosLibros || String(cb.feat || '').startsWith('club:')) && dotesClub.length > 0 && (
                              <optgroup label="Dotes de otros libros (tus cartas)">
                                {dotesClub.map((c) => <option key={c.id} value={`club:${c.id}`}>{c.name}{libroDe(c.libro)?.abrev ? ` · ${libroDe(c.libro).abrev}` : ''}</option>)}
                              </optgroup>
                            )}
                            {dotesBib.length > 0 && (
                              <optgroup label="De tus libros (biblioteca del club)">
                                {dotesBib.map((x) => <option key={x.id} value={`bib:${x.id}`}>{x.nombre}{abrevDe(x.libro) ? ` · ${abrevDe(x.libro)}` : ''}</option>)}
                              </optgroup>
                            )}
                          </select>
                        </label>
                      </div>
                      </Plegable>
                    </div>
                  )}

                  <div className="zc-bg-bonus">
                    <h5>Reparte las mejoras del trasfondo</h5>
                    <p className="zc-hint">El trasfondo te da 3 puntos para subir {bi.abilities.length ? <b>{bi.abilities.join(', ')}</b> : 'sus 3 características'}. Elige cómo repartirlos:</p>
                    <div className="zc-bg-modes" role="radiogroup" aria-label="Cómo repartir las mejoras">
                      {[
                        ['2-1', '+2 a una y +1 a otra', 'Lo más común'],
                        ['1-1-1', '+1 a cada una', 'Las tres suben 1'],
                        ['included', 'Ya las sumé', 'Mis puntuaciones ya las incluyen'],
                      ].map(([k, t, sub]) => (
                        <button key={k} role="radio" aria-checked={bb.mode === k} className={bb.mode === k ? 'is-on' : ''} onClick={() => setBb({ mode: k })}>
                          <b>{t}</b><small>{sub}</small>
                        </button>
                      ))}
                    </div>

                    {!bi.abilities.length && bb.mode !== 'included' && <p className="zc-hint">Primero elige arriba las 3 características de tu trasfondo.</p>}

                    {bb.mode === '2-1' && bi.abilities.length > 0 && (
                      <div className="zc-bg-pick">
                        {[['plus2', '+2', 'Sube 2'], ['plus1', '+1', 'Sube 1']].map(([campo, signo, txt]) => (
                          <div key={campo} className="zc-bg-pick-row">
                            <span className="zc-bg-sign">{signo}</span>
                            <span className="zc-bg-label">{txt}:</span>
                            {bi.abilities.map((a) => {
                              const otro = campo === 'plus2' ? bb.plus1 : bb.plus2;
                              return (
                                <button key={a} className={bb[campo] === a ? 'is-on' : ''} disabled={otro === a}
                                  onClick={() => setBb({ [campo]: bb[campo] === a ? '' : a })}>{a}</button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    )}

                    {bb.mode !== 'included' && bi.abilities.length > 0 && ch.scoresAre === 'total' && (
                      <p className="zc-hint">Tus totales del paso 3 ya incluyen esta mejora: la página solo la resta para mostrar tu base.</p>
                    )}
                    {bb.mode !== 'included' && bi.abilities.length > 0 && ch.scoresAre !== 'total' && (() => {
                      const suma = {};
                      if (bb.mode === '2-1') { if (bb.plus2) suma[bb.plus2] = 2; if (bb.plus1) suma[bb.plus1] = 1; }
                      else bi.abilities.forEach((a) => { suma[a] = 1; });
                      const falta = bb.mode === '2-1' && (!bb.plus2 || !bb.plus1);
                      return (
                        <p className={`zc-bg-result ${falta ? 'is-missing' : ''}`}>
                          {Object.keys(suma).length
                            ? Object.entries(suma).map(([a, n]) => `${a} ${d.baseScores[a]} → ${Number(d.baseScores[a]) + n}`).join(' · ')
                            : null}
                          {falta && <span>{Object.keys(suma).length ? ' · ' : ''}Falta elegir {!bb.plus2 ? 'dónde va el +2' : 'dónde va el +1'}</span>}
                        </p>
                      );
                    })()}
                    {bb.mode === 'included' && <p className="zc-hint">No se suma nada: tus puntuaciones del paso 3 ya traen el trasfondo.</p>}
                  </div>

                  {mi && (
                    <div className="zc-row zc-row-stack">
                      <label className="zc-field"><span>Truco 1</span>
                        <select value={ch.bgSpells?.c1 || ''} onChange={(e) => setBs('c1', e.target.value)}><option value="">—</option>{miCantrips.map((x) => <option key={x.id} value={x.id}>{nombreConjuro(x)}</option>)}</select>
                      </label>
                      <label className="zc-field"><span>Truco 2</span>
                        <select value={ch.bgSpells?.c2 || ''} onChange={(e) => setBs('c2', e.target.value)}><option value="">—</option>{miCantrips.map((x) => <option key={x.id} value={x.id}>{nombreConjuro(x)}</option>)}</select>
                      </label>
                      <label className="zc-field"><span>Nivel 1</span>
                        <select value={ch.bgSpells?.s1 || ''} onChange={(e) => setBs('s1', e.target.value)}><option value="">—</option>{miSpells.map((x) => <option key={x.id} value={x.id}>{nombreConjuro(x)}</option>)}</select>
                      </label>
                    </div>
                  )}
                </div>
              );
            })()}

            {step === 0 && (() => {
              // Idiomas (PHB 2024): Común + 2 estándar a elegir (más los que den la clase o los rasgos)
              const elegidos = [...(ch.idiomas || [])];
              const setI = (i, v) => update((c) => { const a = [...(c.idiomas || [])]; a[i] = v; return { idiomas: a }; });
              const fijos = (d.idiomas || []).filter((x) => !d.idiomasElegidos?.includes(x));
              const wow = !!d.libros?.has?.('wow'); // su libro usa sus propias tablas de idiomas
              return (
                <div className="zc-box">
                  <h4>Idiomas <small className="zc-muted">{(d.idiomasElegidos || []).length} de {d.idiomasCuantos}</small></h4>
                  <p className="zc-hint">Sabes <b>{fijos.join(', ')}</b>. Elige {d.idiomasCuantos} más de {wow ? 'las tablas de la Alianza o de la Horda (libro de World of Warcraft)' : 'los estándar'}{d.idiomasCuantos > 2 ? ' (tu clase suma idiomas)' : ''}. Los raros solo si un rasgo te los da o el DM lo permite.</p>
                  {wow && (
                    <label className="zc-field"><span>Idioma de origen (World of Warcraft)</span>
                      <select value={ch.idiomaBase === 'Orco' ? 'Orco' : 'Común'} disabled={bloqueado} onChange={(e) => update({ idiomaBase: e.target.value })}>
                        <option value="Común">Común (Alianza)</option>
                        <option value="Orco">Orco (Horda)</option>
                      </select>
                    </label>
                  )}
                  <div className="zc-row">
                    {Array.from({ length: d.idiomasCuantos }, (_, i) => (
                      <label key={i} className="zc-field"><span>Idioma {i + 1}</span>
                        <select value={elegidos[i] || ''} disabled={bloqueado} onChange={(e) => setI(i, e.target.value)}>
                          <option value="">Elige…</option>
                          {(wow ? [['Alianza', IDIOMAS_WOW.alianza], ['Horda', IDIOMAS_WOW.horda]] : [['Estándar', IDIOMAS_ESTANDAR], ...(d.libros?.has?.('hof') ? [['Regiones de Faerûn (Heroes of Faerûn)', IDIOMAS_FAERUN]] : [])]).map(([g, l]) => (
                            <optgroup key={g} label={g}>
                              {l.map((x) => <option key={g + x} value={x} disabled={elegidos.includes(x) && elegidos[i] !== x || fijos.includes(x)}>{x}</option>)}
                            </optgroup>
                          ))}
                          {/* El Pícaro y el Explorador pueden elegir también raros; el resto, solo si el DM lo permite */}
                          <optgroup label={d.idiomasCuantos > 2 ? 'Raros (con permiso del rasgo o del DM)' : 'Raros (solo con permiso del DM)'}>
                            {(wow ? IDIOMAS_WOW.raros : IDIOMAS_RAROS).map((x) => <option key={x} value={x} disabled={elegidos.includes(x) && elegidos[i] !== x || fijos.includes(x)}>{x === 'Primordial' ? 'Primordial (acuano, aurano, ígneo, terrano)' : x}</option>)}
                          </optgroup>
                        </select>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })()}

            {step === 1 && (
              <>
                <p className="zxo-fila"><button type="button" className="zc-link zxo-abrir" onClick={() => setExplorar('clase')}>ⓘ ¿Qué da cada clase, nivel a nivel?</button></p>
                <div className="zc-choice-grid">
                  {Object.entries(CLASSES).filter(([id]) => id !== 'propia' || otrosLibros || ch.classId === 'propia').map(([id, c]) => {
                    const enlazada = id === 'propia' && ch.clasePropia?.bib && clasesClub.some((x) => x.id === ch.clasePropia.bib.id);
                    if (enlazada) {
                      return (
                        <button key={id} className="zc-choice" onClick={async () => { if (await preguntar(`Tu clase «${c.name}» del club se reemplaza por una en blanco. ¿Seguir?`)) update({ classId: 'propia', spells: [], subclassId: '', clasePropia: { ...CLASE_PROPIA_VACIA } }); }}>
                          <b>Escribir otra clase</b><small className="zc-muted">De un libro que aún no está en la biblioteca</small>
                        </button>
                      );
                    }
                    return (
                    <button key={id} className={`zc-choice ${ch.classId === id && !faltaClase ? 'is-on' : ''}`} onClick={() => update({ classId: id, spells: [], subclassId: '' })}>
                      <b>{c.name}</b>
                      <small>d{c.hitDie} · Salv. {c.saves.join('/')}</small>
                      <small className="zc-muted">{c.propia ? 'La escribes tú (otros libros)' : `${c.castAbility ? `Conjuros (${c.castAbility})` : 'Sin conjuros'} · ${c.armor}`}</small>
                    </button>
                    );
                  })}
                  {clasesClub.map((x) => (
                    <button key={x.id} className={`zc-choice ${ch.classId === 'propia' && ch.clasePropia?.bib?.id === x.id ? 'is-on' : ''}`} onClick={() => usarClaseClub(x)}>
                      <b>{x.nombre}</b>
                      <small>{abrevDe(x.libro) && <span className="zc-sello-mini">{abrevDe(x.libro)}</span>} Biblioteca del club · v{x.version}</small>
                    </button>
                  ))}
                </div>
                {faltaClase ? <p className="zc-hint zc-por-elegir">Elige una clase para ver su subclase, rasgos y elecciones.</p> : (<>
                {(ch.classId === 'propia' || (ch.multiclaseOn && (ch.multiclase || []).some((x) => x.classId === 'propia'))) && <PanelClasePropia ch={ch} update={update} userId={userId} esAdmin={!!esAdmin} />}
                <div className="zc-box">
                  <h4>Subclase {!faltaClase && <button type="button" className="zc-link zxo-abrir" onClick={() => setExplorar('subclase')}>ⓘ ¿Qué da cada una?</button>}</h4>
                  {d.lvl < 3 && !(ch.useCustomSubclass && d.nivelSub <= d.lvl) ? (
                    <p className="zc-hint">
                      El {d.cl.name.toLowerCase()} elige su subclase al llegar a <b>nivel 3</b>. Tu personaje es nivel {d.lvl}: súbelo con el selector de <b>Nivel</b> de arriba y podrás elegirla aquí.
                      {' '}Algunas subclases de otros libros empiezan antes (por ejemplo, las de World of Warcraft): si tu partida usa ese libro, elígela desde «¿Qué da cada una?».
                    </p>
                  ) : (
                    <>
                  {d.cl.subclasses.filter((sc) => !(sc.id === 'propia-sub' && !sc.features.length)).map((sc, i) => (
                    <label key={sc.id} className="zc-radio">
                      <input type="radio" checked={!ch.useCustomSubclass && (ch.subclassId === sc.id || (!ch.subclassId && i === 0))} onChange={() => update({ useCustomSubclass: false, subclassId: sc.id })} />
                      {sc.name} <small className="zc-muted">{sc.features.map((x) => x.name).slice(0, 2).join(', ')}…{sc.caster ? ` · conjuros con ${sc.castAbility}` : ''}</small>
                    </label>
                  ))}
                  {subclasesClub.map((x) => (
                    <label key={x.id} className="zc-radio">
                      <input type="radio" checked={!!ch.useCustomSubclass && ch.customSubclass?.bib?.id === x.id} onChange={() => usarSubclaseClub(x)} />
                      {x.nombre} <small className="zc-muted">{abrevDe(x.libro) && <span className="zc-sello-mini">{abrevDe(x.libro)}</span>} Biblioteca del club · v{x.version}</small>
                    </label>
                  ))}
                  <label className="zc-radio">
                    <input type="radio" checked={!!ch.useCustomSubclass && !subclasesClub.some((x) => x.id === ch.customSubclass?.bib?.id)}
                      onChange={() => update(ch.customSubclass?.bib && subclasesClub.some((x) => x.id === ch.customSubclass.bib.id) ? { useCustomSubclass: true, customSubclass: { name: '', libro: '', caster: '', castAbility: '', rasgos: [] } } : { useCustomSubclass: true })} />
                    Otra subclase (la escribo yo)
                  </label>
                  {ch.useCustomSubclass && <PanelSubclasePropia ch={ch} update={update} userId={userId} nombreClase={d.cl.name} paraClase={paraClaseSub} />}
                    </>
                  )}
                </div>
                {d.clSkills.n > 0 && (() => {
                  // Habilidades de la clase: aquí, junto a la clase (en el paso 3 está la lista completa con los bonos)
                  const bgSk = d.bgInfo.skills;
                  const deClase = ch.skills.filter((x) => d.clSkills.list.includes(x) && !bgSk.includes(x));
                  // Las de la clase más las que suman sus rasgos (Colegio del Conocimiento +3, Bárbaro 3 +1…): todas salen de aquí
                  const n = Math.max(d.clSkills.n, (d.skillBudget?.clase || 0) - (d.skillBudget?.mc || 0));
                  const extraClase = n - d.clSkills.n;
                  // Hábil (humano), el elfo y dotes como Hábil dan habilidades a elegir: pueden salir de esta misma lista
                  const libresHab = (d.skillBudget?.especie || 0) + (d.skillBudget?.dotes || 0);
                  return (
                    <div className="zc-box">
                      <h4>Habilidades de {d.cl.name}</h4>
                      <p className={`zc-hint ${deClase.length < n ? 'zb-aviso' : ''}`}>
                        Elige <b>{n}</b> de su lista{extraClase ? ` (${d.clSkills.n} de la clase y ${extraClase} de ${d.sub?.id === 'conocimiento' ? 'Competencias Adicionales del Colegio del Conocimiento' : 'tus rasgos de clase'})` : ''}: llevas <b className={deClase.length > n + libresHab ? 'zc-warn' : ''}>{Math.min(deClase.length, n)} de {n}</b>.
                        {deClase.length > n && deClase.length <= n + libresHab ? ` ${deClase.length - n === 1 ? 'La otra marcada cuenta' : `Las ${deClase.length - n} de más cuentan`} como la${deClase.length - n === 1 ? '' : 's'} de tu especie o tus dotes.` : ''}
                        {bgSk.length ? ` Las de tu trasfondo (${bgSk.join(' y ')}) ya las tienes: elige otras.` : ''}
                      </p>
                      <div className="zlb-chips" role="group" aria-label={`Habilidades de ${d.cl.name}`}>
                        {d.clSkills.list.map((name) => {
                          const delTrasfondo = bgSk.includes(name);
                          const on = delTrasfondo || ch.skills.includes(name);
                          return (
                            <button key={name} type="button" className={`zlb-chip ${on ? 'is-on' : ''}`} aria-pressed={on} disabled={delTrasfondo}
                              title={delTrasfondo ? 'Ya la tienes por tu trasfondo' : ''}
                              onClick={() => { if (!on && deClase.length >= n + libresHab) return; toggleIn('skills', name); }}>
                              {name}{delTrasfondo ? ' · trasfondo' : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
                <PanelMulticlase ch={ch} d={d} update={update} subPropiaClub={subPropiaMc} usarSubClub={usarSubclaseClubMc} />
                {d.elecciones.map(({ e, elegidas, cuantas, opciones, clase }) => {
                  const actual = ch.choices?.[e.key];
                  const setSel = (v) => update((c) => ({ choices: { ...(c.choices || {}), [e.key]: v } }));
                  const lista = Array.isArray(actual) ? actual : [];
                  return (
                    <div key={e.key} className="zc-box">
                      <h4>{e.titulo}{clase ? ` · ${CLASSES[clase].name}` : ''} {e.unica ? '' : <small className="zc-muted">· {elegidas.length} de {cuantas}</small>}</h4>
                      {e.unica ? (
                        <div className="zc-seg">
                          {opciones.map((op) => <button key={op.id} className={actual === op.id ? 'is-on' : ''} onClick={() => setSel(op.id)}>{op.name}</button>)}
                        </div>
                      ) : (
                        <div className="zc-eleccion-lista">
                          {opciones.map((op) => {
                            const on = lista.includes(op.id);
                            const bloqueo = op.bloqueo; // nivel o pacto que falta
                            const lleno = !on && elegidas.length >= cuantas;
                            return (
                              <label key={op.id} className={`zc-mastery-row ${on ? 'is-on' : ''} ${lleno || bloqueo ? 'is-full' : ''}`}>
                                <input type="checkbox" checked={on} disabled={(lleno || !!bloqueo) && !on}
                                  onChange={() => setSel(on ? lista.filter((x) => x !== op.id) : [...lista, op.id])} />
                                <span><b>{op.name}</b> <i>{op.cost}</i>{bloqueo ? <small className="zc-muted"> · {bloqueo}</small> : null}<br />
                                  <small dangerouslySetInnerHTML={{ __html: fill(op.desc, d) }} /></span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                      {e.unica && actual && <p className="zc-hint" dangerouslySetInnerHTML={{ __html: fill(opciones.find((x) => x.id === actual)?.desc || '', d) }} />}
                    </div>
                  );
                })}
                </>)}
              </>
            )}

            {step === 1 && !faltaClase && fightingStyleLevel(ch.classId) > 0 && (
              <div className="zc-box">
                <h4>Estilo de combate</h4>
                <label className="zc-field">
                  <span>Dote de Estilo de combate {d.lvl < fightingStyleLevel(ch.classId) ? `(desde nivel ${fightingStyleLevel(ch.classId)})` : ''}</span>
                  <select value={ch.fightingStyle || ''} disabled={d.lvl < fightingStyleLevel(ch.classId)} onChange={(e) => update({ fightingStyle: e.target.value })}>
                    <option value="">— Sin elegir —</option>
                    {Object.entries(FIGHTING_STYLES).map(([id, f]) => <option key={id} value={id}>{f.name}: {f.desc}</option>)}
                  </select>
                </label>
                <p className="zc-hint">Puedes cambiarlo por otro cada vez que subes de nivel en esta clase.</p>
              </div>
            )}
            {step === 1 && !faltaEsp && !faltaClase && d.innatas?.size > 0 && (() => {
              // Magia de especie, linaje y dotes: en 2024 eliges con qué característica mental se lanza
              const ab = d.innataAb;
              const mod = (x) => d.m[x];
              const cd = (x) => 8 + d.prof + mod(x) + (d.bonoConj || 0);
              const atq = (x) => fmt(d.prof + mod(x) + (d.bonoConj || 0));
              const usa = ab || d.castAbility || ['INT', 'SAB', 'CAR'].sort((a2, b2) => mod(b2) - mod(a2))[0];
              const distinta = d.caster && ab && ab !== d.castAbility;
              return (
                <div className="zc-box">
                  <h4>Magia de especie y dotes</h4>
                  <p className="zc-hint">De: <b>{[...d.innatas].join(', ')}</b>. Elige si estos conjuros usan Inteligencia, Sabiduría o Carisma (puede ser distinta de la de tu clase).</p>
                  <label className="zc-field">
                    <span>Característica para esa magia</span>
                    <select value={ab || ''} onChange={(e) => update({ lineageAbility: e.target.value })}>
                      <option value="">{d.caster ? `La de tu clase (${d.castAbility})` : 'La más alta (automático)'}</option>
                      {['INT', 'SAB', 'CAR'].map((x) => <option key={x} value={x}>{x} ({fmt(mod(x))})</option>)}
                    </select>
                  </label>
                  <p className={`zc-hint ${distinta ? 'zc-warn' : ''}`}>
                    {distinta
                      ? <>Ojo: tu clase lanza con <b>{d.castAbility}</b>, pero estos conjuros usan <b>{ab}</b>: CD <b>{cd(ab)}</b> · ataque <b>{atq(ab)}</b>. Sus cartas y tiradas ya lo tienen en cuenta.</>
                      : <>Se lanzan con <b>{usa}</b>: CD <b>{cd(usa)}</b> · ataque <b>{atq(usa)}</b>.{d.caster && !ab ? ' Si tu clase usa otra mental más baja, conviene elegirla aquí.' : ''}</>}
                  </p>
                </div>
              );
            })()}
            {step >= 2 && (faltaEsp || faltaClase) && (
              <div className="zc-box zc-por-elegir">
                <h4>Antes, lo básico</h4>
                <p className="zc-hint">Para seguir, elige {faltaEsp && faltaClase ? 'la especie y la clase' : faltaEsp ? 'la especie' : 'la clase'} de tu personaje.</p>
                <div className="zcp-acc">
                  {faltaEsp && <button className="zc-btn zc-btn-gold" onClick={() => setStep(0)}>Elegir especie</button>}
                  {faltaClase && <button className="zc-btn zc-btn-gold" onClick={() => setStep(1)}>Elegir clase</button>}
                </div>
              </div>
            )}
            {step === 2 && !faltaEsp && !faltaClase && (
              <>
                <div className="zc-row">
                  <label className="zc-field"><span>PG manual (opcional)</span>
                    <input value={ch.hpOverride} placeholder={`Calculado: ${sinMano.hp}`} onChange={(e) => update({ hpOverride: e.target.value.replace(/\D/g, '') })} />
                  </label>
                </div>
                <BonosOtrasFuentes ch={ch} d={d} update={update} />
                <h4>Puntuaciones de característica</h4>
                <details className="zc-help zc-help-scores">
                  <summary>¿Cómo funcionan? (para principiantes)</summary>
                  <p className="zc-hint">
                    Cada característica tiene una <b>puntuación</b> (normalmente de 8 a 20) y un <b>modificador</b>, que es lo que de verdad sumas a tus tiradas.
                    El modificador sale de la puntuación: <b>10–11 = +0</b>, y cada 2 puntos más suma 1 (12–13 = +1, 14–15 = +2, 16–17 = +3, 18–19 = +4, 20 = +5); por debajo de 10 resta.
                  </p>
                  <p className="zc-hint">
                    Escribe en <b>Base</b> tus números de nivel 1 sin bonos (array estándar 15, 14, 13, 12, 10, 8; compra de puntos o tiradas). Lo que suman el trasfondo y las dotes aparece en <b>Se suma</b>, con su origen.
                    Si vas a copiar los números finales de tu hoja, ponlos en Base y elige “Ya las sumé” en el trasfondo.
                  </p>
                </details>
                {d.scoresDefault && (
                  <p className="zc-hint zc-warn">Estos son los valores por defecto (15, 14, 13, 12, 10, 8). Copia los de tu hoja: si no, ataques, salvaciones, habilidades y CD salen mal.</p>
                )}
                <div className="zc-score-mode">
                  <span>¿Qué números vas a escribir?</span>
                  <div className="zc-seg">
                    <button className={scoreMode === 'total' ? 'is-on' : ''} onClick={() => setScoreMode('total')}>Los totales de mi hoja</button>
                    <button className={scoreMode === 'base' ? 'is-on' : ''} onClick={() => setScoreMode('base')}>La base de nivel 1</button>
                  </div>
                  <p className="zc-hint">
                    {scoreMode === 'total'
                      ? 'Copia los números grandes de tu hoja (por ejemplo DES 16). Esos son los que usa la página; la base se calcula restando lo que suman el trasfondo y las dotes. Si subes de nivel y mejoras una característica, actualiza aquí el total.'
                      : 'Elige tus números sin bonos. Lo que suman el trasfondo y las dotes se agrega solo.'}
                  </p>
                  {scoreMode === 'base' && (
                    <div className="zc-metodo">
                      <div className="zc-seg zc-seg-3">
                        <button className={metodo === 'array' ? 'is-on' : ''} disabled={ligaOn} onClick={() => elegirMetodo('array')}>Array estándar</button>
                        <button className={metodo === 'compra' ? 'is-on' : ''} onClick={() => elegirMetodo('compra')}>Compra de puntos</button>
                        <button className={metodo === 'libre' ? 'is-on' : ''} disabled={ligaOn} onClick={() => elegirMetodo('libre')}>Tiradas / libre</button>
                      </div>
                      {ligaOn && <p className="zc-metodo-estado">Liga de Aventureros: solo compra de {LIGA.puntos} puntos.</p>}
                      {metodo === 'array' && (
                        <p className={`zc-metodo-estado ${arrayOk ? 'is-ok' : 'is-pend'}`}>
                          {arrayOk ? '✓ Usas 15, 14, 13, 12, 10 y 8, una vez cada uno.' : <>Cada número va una sola vez. Faltan: <b>{arrayFaltan.join(', ')}</b>. Al elegir uno ya usado, se intercambia con esa característica (⇄).</>}
                        </p>
                      )}
                      {metodo === 'compra' && (
                        <p className={`zc-metodo-estado ${puntosUsados === 27 ? 'is-ok' : puntosUsados > 27 ? 'is-over' : 'is-pend'}`}>
                          Puntos gastados: <b>{puntosUsados} de 27</b>{puntosUsados > 27 ? ' · te pasaste' : puntosUsados < 27 ? ` · te quedan ${27 - puntosUsados}` : ' ✓'}. Cada característica va de 8 a 15.
                        </p>
                      )}
                      {metodo === 'libre' && <p className="zc-metodo-estado">Para tiradas de 4d6 (quitando el menor) o lo que acuerde tu mesa: de 3 a 18.</p>}
                    </div>
                  )}
                </div>
                <div className={`zc-score-table is-${scoreMode}`} role="table" aria-label="Características">
                  <div className="zc-score-row zc-score-head" role="row">
                    <span>Caract.</span><span>Base</span><span>Se suma</span><span>Total</span><span>Mod.</span>
                  </div>
                  {ABILITIES.map((a) => {
                    const nombres = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
                    const fuentes = d.scoreSources?.[a] || [];
                    return (
                      <div key={a} className="zc-score-row" role="row">
                        <span className="zc-score-name"><b>{a}</b><small>{nombres[a]}</small></span>
                        {scoreMode === 'base' ? (
                          metodo === 'array' ? (
                            <SelectorPuntos valor={ch.scores[a]} etiqueta={`${nombres[a]} base`} opciones={ARRAY_ESTANDAR}
                              texto={(n) => { const otra = ABILITIES.find((b) => b !== a && Number(ch.scores[b]) === n); return otra ? `${n} ⇄ ${NOMBRE_CORTO[otra]}` : `${n}`; }}
                              onCambio={(v) => update((c) => {
                                // Si otra característica ya tiene ese número, se intercambian: el array nunca se repite
                                const otra = ABILITIES.find((b) => b !== a && Number(c.scores[b]) === v);
                                return { scores: { ...c.scores, [a]: v, ...(otra ? { [otra]: Number(c.scores[a]) } : {}) } };
                              })} />
                          ) : metodo === 'compra' ? (
                            <span className="zc-score-compra">
                              <SelectorPuntos valor={ch.scores[a]} etiqueta={`${nombres[a]} base (${COSTO_PUNTOS[Number(ch.scores[a])] ?? '?'} puntos)`} opciones={[15, 14, 13, 12, 11, 10, 9, 8]}
                                onCambio={(v) => update((c) => ({ scores: { ...c.scores, [a]: v } }))} />
                              <small>{COSTO_PUNTOS[Number(ch.scores[a])] != null ? `${COSTO_PUNTOS[Number(ch.scores[a])]} pt` : '—'}</small>
                            </span>
                          ) : (
                            <SelectorPuntos valor={ch.scores[a]} min={3} max={18} etiqueta={`${nombres[a]} base`}
                              opciones={Array.from({ length: 16 }, (_, i) => 18 - i)}
                              onCambio={(v) => update((c) => ({ scores: { ...c.scores, [a]: v } }))} />
                          )
                        ) : (
                          <span className="zc-score-base">{d.baseScores[a]}</span>
                        )}
                        <span className="zc-score-src">
                          {fuentes.length
                            ? fuentes.map((x) => <span key={x.label}>+{x.n} <small>{x.label}</small></span>)
                            : <small className="zc-muted">—</small>}
                        </span>
                        {scoreMode === 'total' ? (
                          <SelectorPuntos className="zc-score-total-in" valor={ch.scores[a]} max={30} etiqueta={`${nombres[a]} total`}
                            onCambio={(v) => update((c) => ({ scores: { ...c.scores, [a]: v } }))} />
                        ) : (
                          <b className="zc-score-total">{d.scores[a]}</b>
                        )}
                        <b className="zc-score-mod">{fmt(d.m[a])}</b>
                      </div>
                    );
                  })}
                </div>
                {scoreMode === 'base' && metodo !== 'libre' && (
                  <p className="zc-hint">
                    <button className="zc-link" onClick={() => update({ scores: metodo === 'compra' ? { FUE: 8, DES: 8, CON: 8, INT: 8, SAB: 8, CAR: 8 } : { FUE: 15, DES: 14, CON: 13, INT: 12, SAB: 10, CAR: 8 } })}>
                      {metodo === 'compra' ? 'Empezar todo en 8' : 'Reiniciar al array estándar'}
                    </button>
                  </p>
                )}

                <EleccionesEfectos ch={ch} d={d} update={update} />
                {d.feats.length > 0 ? (
                  <div className="zc-box">
                    <h4>Mejoras por nivel <button type="button" className="zc-link zxo-abrir" onClick={() => setExplorar('dote')}>ⓘ ¿Qué hace cada dote?</button></h4>
                    <p className="zc-hint">En cada uno de estos niveles eliges subir características o tomar una dote.</p>
                    {(() => {
                  // Dotes que ya vienen dadas (trasfondo y especie): se ven junto a las mejoras, pero se cambian en el paso 1
                  const origen = cartaOrigen ? `${cartaOrigen.name}${libroDe(cartaOrigen.libro)?.abrev ? ` · ${libroDe(cartaOrigen.libro).abrev}` : ''}` : d.bgInfo.feat?.name;
                  const filas = [origen && ['Origen', origen, 'de tu trasfondo'], d.speciesFeat?.name && ['Especie', d.speciesFeat.name, `de ${d.sp.name}`]].filter(Boolean);
                  return filas.map(([et, nombre, de]) => (
                    <div key={et} className="zc-feat-row zc-feat-dada">
                      <span className="zc-feat-lvl">{et}</span>
                      <span><b>{nombre}</b> <small className="zc-muted">· {de} (se cambia en el paso 1)</small></span>
                    </div>
                  ));
                })()}
                    {d.feats.map(({ level: L, clave: claveMc, etiqueta }) => {
                      const clave = claveMc || L;
                      const entry = (ch.feats || {})[clave] || {};
                      const feat = featById(entry.id);
                      const setEntry = (patch) => update((c) => ({ feats: { ...(c.feats || {}), [clave]: { ...((c.feats || {})[clave] || {}), ...patch } } }));
                      const opciones = FEATS.filter((x) => (L === 19 ? true : x.type !== 'epic'));
                      // Reglas 2024: no se repite una dote salvo las repetibles, y cada una pide sus requisitos
                      // (se miran con el personaje tal como llegó a este nivel). Las que no valen se ven grises con el motivo.
                      const dAntes = antesDe(ch, clave);
                      const tomadas = dotesTomadas(d, clave);
                      const actual = featById(entry.id)?.id || '';
                      const motivo = (x) => motivoDote(x, dAntes, tomadas);
                      const opcion = (x, extra = '') => { const m = motivo(x); return <option key={x.id} value={x.id} disabled={!!m && x.id !== actual}>{x.name}{extra}{m ? ` — ${m}` : ''}</option>; };
                      const origen = ORIGIN_FEATS.filter((x) => ORIGEN_EN_MEJORA(x.id));
                      const motivoActual = feat && !feat.asi ? motivo(feat) || motivoEleccion(feat, entry, d, clave) : '';
                      const motivoClub = (c) => motivoDote({ id: `club:${c.id}`, name: c.name }, dAntes, tomadas, requisitoClub(c) || { repetible: false }, L);
                      const choices = feat?.spellChoice ? SPELLS.filter((sp) => sp.lvl === feat.spellChoice.lvl && feat.spellChoice.schools.includes(sp.school)) : [];
                      return (
                        <div key={clave} className="zc-feat-row">
                          <span className="zc-feat-lvl">{etiqueta || (d.multi ? `${d.cl.name} ${L}` : `Nv ${L}`)}</span>
                          <select value={featById(entry.id)?.id || entry.id || ''} onChange={(e) => {
                            const v = e.target.value;
                            if (v === '__club') { setBuscarDote({ clave, nivel: L }); return; }
                            if (v.startsWith('bib:')) { const x = dotesBib.find((y) => `bib:${y.id}` === v); if (x) usarDoteClub(x, (id) => setEntry({ id, abilities: [], spell: '' })); return; }
                            setEntry({ id: v, abilities: [], spell: '' });
                          }}>
                            <option value="">— Sin elegir —</option>
                            <optgroup label="Subir características (lo más común)">
                              {opciones.filter((x) => x.asi).map((x) => <option key={x.id} value={x.id}>{x.name}: +2 a una o +1 a dos</option>)}
                            </optgroup>
                            <optgroup label="Dotes generales (PHB)">
                              {opciones.filter((x) => !x.asi && x.type === 'general').map((x) => opcion(x, x.abil?.length ? ` (+1 ${x.abil.length > 2 ? 'a elegir' : x.abil.join('/')})` : ''))}
                            </optgroup>
                            <optgroup label="Estilo de combate (con el rasgo Estilo de Combate)">
                              {opciones.filter((x) => x.type === 'estilo').map((x) => opcion(x))}
                            </optgroup>
                            <optgroup label="Dotes de origen">
                              {origen.map((x) => opcion(x))}
                            </optgroup>
                            {L === 19 && (
                              <optgroup label="Dones épicos (nivel 19)">
                                {opciones.filter((x) => x.type === 'epic').map((x) => opcion(x))}
                              </optgroup>
                            )}
                            {(otrosLibros || String(entry.id || '').startsWith('club:')) && dotesClub.length > 0 && (
                              <optgroup label="Dotes de otros libros (tus cartas)">
                                {dotesClub.map((c) => { const m = motivoClub(c); return <option key={c.id} value={`club:${c.id}`} disabled={!!m && `club:${c.id}` !== entry.id}>{c.name}{libroDe(c.libro)?.abrev ? ` · ${libroDe(c.libro).abrev}` : ''}{m ? ` — ${m}` : ''}</option>; })}
                              </optgroup>
                            )}
                            {dotesBib.length > 0 && (
                              <optgroup label="De tus libros (biblioteca del club)">
                                {dotesBib.map((x) => <option key={x.id} value={`bib:${x.id}`}>{x.nombre}{abrevDe(x.libro) ? ` · ${abrevDe(x.libro)}` : ''}</option>)}
                              </optgroup>
                            )}
                            {userId && otrosLibros && <option value="__club">Buscar en la biblioteca del club…</option>}
                          </select>
                          {(() => {
                            // Dote del club: requisito de nivel y libro
                            const cc = String(entry.id || '').startsWith('club:') ? (ch.customCards || []).find((c) => `club:${c.id}` === entry.id) : null;
                            if (!cc) return null;
                            const req = cc.requisito?.nivel || 0;
                            return <small className={`zc-feat-desc ${req > L || (cc.libro && !libroEn(cc.libro, d.libros)) ? 'zc-warn' : 'zc-muted'}`}>{req > L ? `Requiere nivel ${req}+ (esta mejora es de nivel ${L}). ` : ''}{cc.libro && !libroEn(cc.libro, d.libros) ? 'Fuera de tus libros. ' : ''}{(cc.efectos || []).length ? 'Sus beneficios se eligen más arriba si son a elegir.' : ''}</small>;
                          })()}
                          {feat?.asi && [0, 1].map((i) => (
                            <select key={i} value={(entry.abilities || [])[i] || ''} onChange={(e) => { const a = [...(entry.abilities || [])]; a[i] = e.target.value; setEntry({ abilities: a }); }}>
                              <option value="">+1 a…</option>
                              {ABILITIES.map((a) => <option key={a} value={a}>+1 {a}</option>)}
                            </select>
                          ))}
                          {feat && !feat.asi && feat.abil && (
                            <select value={(entry.abilities || [])[0] || ''} onChange={(e) => setEntry({ abilities: [e.target.value] })}>
                              <option value="">+1 a…</option>
                              {feat.abil.map((a) => <option key={a} value={a}>+1 {a}</option>)}
                            </select>
                          )}
                          {motivoActual && <small className="zc-feat-aviso" role="alert">{feat.name} no vale aquí: {motivoActual}.</small>}
                          {(() => { const cc = String(entry.id || '').startsWith('club:') ? (ch.customCards || []).find((c) => `club:${c.id}` === entry.id) : null; const m = cc && motivoClub(cc); return m ? <small className="zc-feat-aviso" role="alert">{cc.name} no vale aquí: {m}.</small> : null; })()}
                          {feat?.id === 'adepto-elemental' && (
                            <select value={entry.tipo || ''} onChange={(e) => setEntry({ tipo: e.target.value })} aria-label="Tipo de daño">
                              <option value="">Tipo de daño…</option>
                              {TIPOS_ADEPTO.map((t) => { const usado = d.feats.some((x) => String(x.clave || x.level) !== String(clave) && x.feat?.id === 'adepto-elemental' && x.entry?.tipo === t); return <option key={t} value={t} disabled={usado && entry.tipo !== t}>{t}{usado ? ' — ya lo tienes' : ''}</option>; })}
                            </select>
                          )}
                          {feat?.id === 'estilo-combate' && (
                            <select value={entry.estilo || ''} onChange={(e) => setEntry({ estilo: e.target.value })} aria-label="Estilo de combate">
                              <option value="">Estilo…</option>
                              {Object.entries(FIGHTING_STYLES).map(([id, f]) => { const usado = id === d.fightingStyle || d.feats.some((x) => String(x.clave || x.level) !== String(clave) && x.feat?.id === 'estilo-combate' && x.entry?.estilo === id); return <option key={id} value={id} disabled={usado && entry.estilo !== id}>{f.name}{usado ? ' — ya lo tienes' : ''}</option>; })}
                            </select>
                          )}
                          {feat?.magicInitiate && (() => {
                            // Iniciado en la Magia en una mejora: 2 trucos y 1 conjuro de nivel 1 de su lista
                            const mi = entry.mi || {};
                            const setMi = (k, v) => setEntry({ mi: { ...mi, [k]: v } });
                            const trucos = SPELLS.filter((x) => enLibros(x) && x.lvl === 0 && x.cls.includes(feat.magicInitiate));
                            const nivel1 = SPELLS.filter((x) => enLibros(x) && x.lvl === 1 && x.cls.includes(feat.magicInitiate));
                            return (
                              <>
                                {['c1', 'c2'].map((k, i) => (
                                  <select key={k} value={mi[k] || ''} onChange={(e) => setMi(k, e.target.value)} aria-label={`Truco ${i + 1}`}>
                                    <option value="">Truco {i + 1}…</option>
                                    {trucos.map((x) => <option key={x.id} value={x.id} disabled={x.id === (k === 'c1' ? mi.c2 : mi.c1)}>{nombreConjuro(x)}</option>)}
                                  </select>
                                ))}
                                <select value={mi.s1 || ''} onChange={(e) => setMi('s1', e.target.value)} aria-label="Conjuro de nivel 1">
                                  <option value="">Nivel 1…</option>
                                  {nivel1.map((x) => <option key={x.id} value={x.id}>{nombreConjuro(x)}</option>)}
                                </select>
                              </>
                            );
                          })()}
                          {feat?.spellChoice && (
                            <select value={entry.spell || ''} onChange={(e) => setEntry({ spell: e.target.value })}>
                              <option value="">Conjuro…</option>
                              {choices.map((sp) => <option key={sp.id} value={sp.id}>{nombreConjuro(sp)}</option>)}
                            </select>
                          )}
                          {feat && !feat.asi && <small className="zc-muted zc-feat-desc">{(feat.card?.desc || '').replace(/<[^>]+>/g, '').replace(/\{abil\}/g, (entry.abilities || [])[0] || 'la característica elegida').replace(/\{prof\}/g, d.prof).replace(/\{level\}/g, d.lvl)}</small>}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <>
                  <p className="zc-hint">Las mejoras por nivel (subir características o tomar una dote) llegan en el nivel 4.</p>
                  {(() => {
                  // Dotes que ya vienen dadas (trasfondo y especie): se ven junto a las mejoras, pero se cambian en el paso 1
                  const origen = cartaOrigen ? `${cartaOrigen.name}${libroDe(cartaOrigen.libro)?.abrev ? ` · ${libroDe(cartaOrigen.libro).abrev}` : ''}` : d.bgInfo.feat?.name;
                  const filas = [origen && ['Origen', origen, 'de tu trasfondo'], d.speciesFeat?.name && ['Especie', d.speciesFeat.name, `de ${d.sp.name}`]].filter(Boolean);
                  return filas.map(([et, nombre, de]) => (
                    <div key={et} className="zc-feat-row zc-feat-dada">
                      <span className="zc-feat-lvl">{et}</span>
                      <span><b>{nombre}</b> <small className="zc-muted">· {de} (se cambia en el paso 1)</small></span>
                    </div>
                  ));
                })()}
                  </>
                )}
                {(() => {
                  const bgSk = d.bgInfo.skills;
                  const propias = ch.skills.filter((x) => !bgSk.includes(x));
                  const de = (n) => `${n} habilidad${n === 1 ? '' : 'es'}`;
                  const piden = [
                    d.skillBudget.clase ? `${de(d.skillBudget.clase)} de ${d.multi ? d.clasesMc.map((x) => x.cl.name).join(' y ') + ' (multiclase: +1 de Bardo, Explorador o Pícaro)' : d.cl.name}${ch.classId === 'barbaro' && d.lvl >= 3 ? ' (2 + 1 de Conocimiento Primigenio)' : ''}${d.bonoGlamur('CAR') ? ' (+1 de Glamur de Otro Mundo: Engaño, Interpretación o Persuasión)' : ''}` : '',
                    d.skillBudget.especie ? `1 de tu especie (${d.sp.name})` : '',
                    d.skillBudget.dotes ? `${d.skillBudget.dotes} de tus dotes` : '',
                  ].filter(Boolean);
                  // La ★ solo aparece si la clase (o una dote) da Pericia, o si ya hay alguna marcada
                  const verEstrella = d.expertiseBudget > 0 || (ch.expertise || []).length > 0;
                  const faltan = d.skillBudget.total - propias.length;
                  const estrellas = [...d.expertSkills].length;
                  return (
                    <>
                      <h4>Habilidades</h4>
                      <p className="zc-hint">
                        {bgSk.length ? `Las de tu trasfondo (${bgSk.join(' y ')}) ya vienen marcadas en gris.` : 'Las de tu trasfondo se marcan solas al elegirlo en el paso 1.'} Además eliges {piden.join(', ') || 'las que indique tu hoja'}.
                        {' '}Tienes <b>{d.profSkills.size}</b> en total: {bgSk.length ? `${bgSk.length} del trasfondo + ` : ''}<b className={propias.length > d.skillBudget.total ? 'zc-warn' : ''}>{propias.length} de {d.skillBudget.total}</b> elegidas por ti
                        {propias.length < d.skillBudget.total ? ` (te ${d.skillBudget.total - propias.length === 1 ? 'queda 1' : `quedan ${d.skillBudget.total - propias.length}`})` : ''}.
                        {' '}Las que ofrece tu clase llevan <span className="zc-skill-mark">◆</span>; si una ya te la dio el trasfondo, elige otra.
                      </p>
                      {verEstrella && (
                        <p className="zc-hint">
                          <b>★ Pericia</b> duplica tu competencia; solo vale en habilidades marcadas.
                          {d.expertiseBudget > 0
                            ? <> Te corresponden <b className={estrellas > d.expertiseBudget ? 'zc-warn' : ''}>{estrellas} de {d.expertiseBudget}</b>.</>
                            : <> Tu clase no da Pericia: quita las ★ que marcaste (<b className="zc-warn">{estrellas}</b>).</>}
                        </p>
                      )}
                      {d.jack > 0 && <p className="zc-hint"><b>Aprendiz de Todo:</b> en las habilidades sin marcar sumas +{d.jack} (media competencia).</p>}
                      <div className={`zc-skill-estado ${faltan > 0 ? 'is-pend' : faltan < 0 ? 'is-over' : 'is-ok'}`}>
                        {faltan > 0
                          ? <>Te {faltan === 1 ? 'falta marcar 1 habilidad' : `faltan marcar ${faltan} habilidades`}{d.especieSkills?.length && propias.filter((x) => d.especieSkills.includes(x)).length === 0 ? <> · la de {d.sp.name} sale de: <b>{d.especieSkills.join(', ')}</b></> : null}</>
                          : faltan < 0 ? <>Marcaste {-faltan} de más: revisa tu hoja</> : <>✔ Habilidades completas</>}
                      </div>
                      <div className={`zc-skills ${faltan > 0 ? 'is-pend' : ''}`}>
                        {SKILLS.map(([name, ab]) => {
                          const deRasgo = d.efSkills.has(name) && !bgSk.includes(name) && !ch.skills.includes(name);
                          const deTrasfondo = bgSk.includes(name) || deRasgo;
                          const comp = d.profSkills.has(name);
                          const deClase = d.clSkills.list.includes(name);
                          return (
                            <div key={name} className={`zc-skill ${deClase ? 'is-class' : ''}`}>
                              <label>
                                <input type="checkbox" checked={comp} disabled={deTrasfondo} title={deRasgo ? 'Por un rasgo o carta con efectos' : deTrasfondo ? 'Por tu trasfondo' : ''} onChange={() => toggleIn('skills', name)} />
                                <span className="zc-skill-txt">{name} <small className="zc-muted">{ab}</small>{deClase && <span className="zc-skill-mark" title={`Opción de ${d.cl.name}`}>◆</span>}</span>
                              </label>
                              {verEstrella ? (
                                <button className={`zc-star ${d.expertSkills.has(name) ? 'is-on' : ''} ${ch.expertise.includes(name) && !comp ? 'is-bad' : ''}`} title={comp ? 'Pericia' : 'Primero marca la habilidad'} disabled={!comp && !ch.expertise.includes(name)} onClick={() => toggleIn('expertise', name)}>★</button>
                              ) : <span />}
                              <b>{fmt(d.skillBonus(name))}</b>
                            </div>
                          );
                        })}
                      </div>
                      <p className="zc-hint">Pasivas: Percepción <b>{10 + d.skillBonus('Percepción')}</b> · Perspicacia <b>{10 + d.skillBonus('Perspicacia')}</b> · Investigación <b>{10 + d.skillBonus('Investigación')}</b></p>
                    </>
                  );
                })()}
                <div className="zc-row">
                  {d.armorProf.size === 0 && ch.armorId === 'ninguna' && !verSinComp ? (
                    <div className="zc-field"><span>Armadura</span><p className="zc-noarmor">No disponible para {d.cl.name}</p></div>
                  ) : (
                  <label className="zc-field"><span>Armadura</span>
                    <select value={ch.armorId} onChange={(e) => update({ armorId: e.target.value })}>
                      {Object.entries(ARMORS)
                        .filter(([id, a]) => verSinComp || !a.type || d.armorProf.has(a.type) || id === ch.armorId)
                        .map(([id, a]) => <option key={id} value={id}>{a.name}{a.type ? ` (${a.type})` : ''}{a.type && !d.armorProf.has(a.type) ? ' ⚠ sin competencia' : ''} · {ARMORS_EN[id]}</option>)}
                      <option value="custom">Otra armadura (la escribo yo)</option>
                    </select>
                  </label>
                  )}
                  {d.armorProf.has('escudo') || ch.shield
                    ? (
                      <div className="zc-escudo">
                        <label className="zc-check"><input type="checkbox" checked={ch.shield} onChange={(e) => update({ shield: e.target.checked })} /> Escudo (+{2 + (ch.shield ? Number(ch.shieldBonus) || 0 : 0)}){!d.armorProf.has('escudo') ? ' ⚠ sin competencia' : ''}</label>
                        {ch.shield && (
                          <select value={ch.shieldBonus || 0} aria-label="Tipo de escudo" onChange={(e) => update({ shieldBonus: Number(e.target.value) })}>
                            <option value={0}>Escudo normal (+2)</option>
                            <option value={1}>Escudo +1 mágico (+3) · con permiso del DM</option>
                            <option value={2}>Escudo +2 mágico (+4) · con permiso del DM</option>
                            <option value={3}>Escudo +3 mágico (+5) · con permiso del DM</option>
                          </select>
                        )}
                        {ch.shield && Number(ch.shieldBonus) > 0 && (
                          <p className="zc-hint zb-aviso" style={{ flexBasis: '100%', margin: 0 }}>
                            ✦ Objeto mágico: márcalo solo si tu DM te lo dio en la partida. El equipo mágico no se elige al crear el personaje.
                          </p>
                        )}
                      </div>
                    )
                    : <div className="zc-field"><span>Escudo</span><p className="zc-noarmor">No disponible para {d.cl.name}</p></div>}
                  {(() => {
                    // Lo que necesita escudo o armadura y no lo llevas
                    const avisos = [];
                    if (d.armaduraLenta) avisos.push(`${d.armor.name} pide Fuerza ${d.armor.fuerza}: con FUE ${d.scores.FUE} tu velocidad baja 10 pies (ya restado).`);
                    if (d.armor.sigilo) avisos.push(`${d.armor.name} te da Desventaja en Sigilo (ya marcada en la tirada).`);
                    if (!ch.shield && d.estilos?.has('proteccion')) avisos.push('El estilo Protección solo funciona si llevas escudo.');
                    if (!ch.shield && d.feats.some((x) => x.feat?.id === 'maestro-escudo')) avisos.push('Maestro del Escudo necesita que lleves escudo (el empujón y la protección contra salvaciones de DES).');
                    if (ch.armorId === 'ninguna' && d.estilos?.has('defensa')) avisos.push('El estilo Defensa solo da +1 CA si llevas armadura.');
                    if (!ch.shield) cards.filter((c) => !c.hidden && c.kind !== 'spell' && /escudo|shield/i.test(`${c.req || ''} ${c.left || ''}`)).forEach((c) => avisos.push(`«${c.name}» pide escudo${c.req ? `: ${String(c.req).replace(/<[^>]+>/g, '')}` : ''}.`));
                    return avisos.length ? <div className="zc-hint zc-warn">{avisos.map((t) => <p key={t} style={{ margin: 0 }}><IconoAviso />{t}</p>)}</div> : null;
                  })()}
                </div>
                {d.armorProf.size > 0 && (
                  <p className="zc-hint">Armaduras de {d.cl.name}: <b>{[...d.armorProf].filter((x) => x !== 'escudo').map((x) => x.toLowerCase()).join(', ')}</b>{d.armorProf.has('escudo') ? ' y escudo' : ''}. Las que no domina no aparecen.</p>
                )}
                {ch.armorId === 'custom' && (
                  <div className="zc-row">
                    <label className="zc-field"><span>Nombre</span>
                      <input value={ch.customArmor?.name || ''} placeholder="Ej: Cota élfica" onChange={(e) => update((c) => ({ customArmor: { ...c.customArmor, name: e.target.value } }))} />
                    </label>
                    <label className="zc-field zc-narrow"><span>CA base</span>
                      <input type="number" value={ch.customArmor?.base ?? 12} onChange={(e) => update((c) => ({ customArmor: { ...c.customArmor, base: e.target.value } }))} />
                    </label>
                    <label className="zc-field zc-narrow"><span>Tope DES</span>
                      <input value={ch.customArmor?.dexMax ?? ''} placeholder="sin tope" onChange={(e) => update((c) => ({ customArmor: { ...c.customArmor, dexMax: e.target.value.replace(/[^0-9]/g, '') } }))} />
                    </label>
                  </div>
                )}
                <div className="zc-row">
                  <label className="zc-field"><span>CA final manual (opcional)</span>
                    <input value={ch.acOverride ?? ''} placeholder={`Calculada: ${sinMano.ac}`} onChange={(e) => update({ acOverride: e.target.value.replace(/\D/g, '') })} />
                  </label>
                </div>
                {(() => {
                  const dexAc = Math.min(d.m.DES, d.armor.dexMax ?? 99);
                  const caManual = ch.acOverride !== '' && ch.acOverride != null;
                  const caCalc = caManual
                    ? 'escrita a mano'
                    : [`${d.armor.name} ${d.armor.base}`, d.armor.dexMax !== 0 ? `DES ${fmt(dexAc)}` : '', ch.shield ? `escudo +${2 + (Number(ch.shieldBonus) || 0)}` : '', ...d.efDesglose.ca.map(([l, n]) => `${l} ${fmt(n)}`)].filter(Boolean).join(' + ');
                  const tiles = [
                    { v: d.ac, t: 'Clase de Armadura (CA)', q: 'Lo que un enemigo debe sacar (o más) en su ataque para golpearte.', c: caCalc },
                    { v: d.hp, t: 'Puntos de Golpe (PG)', q: 'Tu vida. Si llegas a 0 caes inconsciente.', c: ch.hpOverride ? 'escritos a mano' : `d${d.cl.hitDie} por nivel + CON ${fmt(d.m.CON)} por nivel${d.efDesglose.pg.map(([l, n]) => ` + ${l} ${fmt(n)}`).join('')}` },
                    { v: fmt(d.initiative), t: 'Iniciativa', q: 'Se suma al d20 al empezar un combate para ver quién actúa primero.', c: d.initDesglose.map(([l, n], i) => (i === 0 ? `DES ${fmt(n)}` : `${l} ${fmt(n)}`)).join(' + ') },
                    { v: `+${d.prof}`, t: 'Bonificador de competencia', q: 'Se suma a todo lo que dominas: ataques, habilidades, salvaciones y conjuros. Sube con el nivel.', c: `nivel ${d.lvl}` },
                  ];
                  if (d.caster) {
                    tiles.push(
                      { v: d.spellDC, t: 'CD de conjuros', q: 'El número que un enemigo debe igualar o superar en su salvación para resistir tus conjuros.', c: `8 + competencia ${d.prof} + ${d.castAbility} ${fmt(d.castMod)}` },
                      { v: fmt(d.spellAtk), t: 'Ataque de conjuro', q: 'Lo que sumas al d20 cuando atacas con un conjuro (por ejemplo, Descarga de Fuego).', c: `competencia ${d.prof} + ${d.castAbility} ${fmt(d.castMod)}` },
                    );
                  }
                  return (
                    <div className="zc-summary-tiles">
                      <h4>Así queda tu personaje</h4>
                      <div className="zc-tiles">
                        {tiles.map((x) => (
                          <div key={x.t} className="zc-tile">
                            <b className="zc-tile-v">{x.v}</b>
                            <div>
                              <strong>{x.t}</strong>
                              <p>{x.q}</p>
                              <small>Cálculo: {x.c}</small>
                            </div>
                          </div>
                        ))}
                      </div>
                      {d.efectos.length > 0 && (
                        <div className="zef-activos">
                          <strong>Efectos de rasgos y cartas</strong>
                          <ul>{d.efectos.map((x, i) => <li key={i}>{textoEfecto(x.e)} <small className="zc-muted">· {x.label}</small></li>)}</ul>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </>
            )}

            {step === 3 && !faltaEsp && !faltaClase && (
              <>
                <div className="zc-box">
                  <h4>Conjuros</h4>
                  {d.caster ? (
                    <p className="zc-hint">
                      Lista de {d.spellList} · hasta nivel {d.maxSpellLevel}
                      {d.caster === 'pact' ? ` · Pacto: ${d.pactSlots}` : d.slots.length ? ` · Espacios: ${d.slots.map((n, i) => `${n}×Nv${i + 1}`).join(', ')}` : ''}
                    </p>
                  ) : (
                    <p className="zc-hint">Tu clase no lanza conjuros a este nivel. Los que te dan tu especie, tu trasfondo o tus dotes ya salen solos (aparecen marcados). «Todos» es solo para casos que el sistema no cubre: lo que marques ahí no tiene límite.</p>
                  )}
                  <div className="zc-seg">
                    <button className={spellScope === 'mine' ? 'is-on' : ''} onClick={() => setSpellScope('mine')}>Mi lista</button>
                    <button className={spellScope === 'all' ? 'is-on' : ''} onClick={() => setSpellScope('all')}>Todos (dotes, rasgos)</button>
                  </div>
                  {!d.caster && !d.lanzadores.length && sinFuente.length > 0 && (
                    <p className="zc-hint zc-warn">Tienes {sinFuente.length === 1 ? '1 conjuro marcado' : `${sinFuente.length} conjuros marcados`} que ni tu clase, ni tu especie, ni tus dotes te dan: {sinFuente.map((s) => s.name).join(', ')}. Quítalos si no corresponden.</p>
                  )}
                  {ch.liga?.activa && ch.cloudId && cambiosConjurosLiga(ch, d) && <p className="zc-warn" role="alert"><IconoAviso />{cambiosConjurosLiga(ch, d)}</p>}
                  {d.conjurosDormidos?.length > 0 && (
                    <p className="zc-hint">Guardados de un nivel que todavía no lanzas (no cuentan ni salen en el mazo; vuelven solos al subir): {d.conjurosDormidos.join(', ')}.</p>
                  )}
                  <input className="zc-spell-search" type="search" value={spellQ} onChange={(e) => setSpellQ(e.target.value)} placeholder="Buscar en español o inglés: fuego, Fire Bolt, curar…" aria-label="Buscar conjuro" />
                  {d.conjurosCuenta && d.preparaEnDL && ch.classId !== 'mago' && (
                    <p className="zc-hint zc-aviso-lista">
                      Según tu clase ({d.cl.name}) tienes a mano <b>todos los conjuros de su lista</b> hasta nivel {d.maxSpellLevel}: no hace falta marcarlos todos.
                      Lo que cuenta es cuántos llevas <b>preparados: {d.conjurosCuenta.preparados}</b>{d.conjurosCuenta.trucos ? <> y cuántos <b>trucos</b> eliges: {d.conjurosCuenta.trucos}</> : null}.
                      Marca abajo los que sueles usar y en «Preparados hoy» elige los de hoy.
                    </p>
                  )}
                  {d.conjurosCuenta && (
                    <p className="zc-hint">
                      {d.conjurosCuenta.trucos > 0 && <>Trucos: <b className={d.conjurosCuenta.trucosElegidos > d.conjurosCuenta.trucos ? 'zc-warn' : ''}>{d.conjurosCuenta.trucosElegidos} de {d.conjurosCuenta.trucos}</b> · </>}
                      {d.conjurosCuenta.libro
                        ? <>Libro de conjuros: <b className={d.conjurosCuenta.enLista > d.conjurosCuenta.libro ? 'zc-warn' : ''}>{d.conjurosCuenta.enLista} de {d.conjurosCuenta.libro}</b>{d.conjurosCuenta.sabio ? <small className="zc-muted"> (incluye {d.conjurosCuenta.sabio.usados} de {d.conjurosCuenta.sabio.cupo} gratis de {d.conjurosCuenta.sabio.escuela}{d.conjurosCuenta.sabio.usados ? `: ${d.conjurosCuenta.sabio.nombres.join(', ')}, marcados «gratis»` : ', elige conjuros de esa escuela'})</small> : null} · </>
                        : d.preparaEnDL ? <>En tu lista: <b>{d.conjurosCuenta.enLista}</b> <small className="zc-muted">(sin tope: {d.cl.name} prepara de toda su lista; son los que tienes a mano para cambiar)</small> · </> : null}
                      Preparados: <b className={d.conjurosCuenta.preparadosElegidos > d.conjurosCuenta.preparados ? 'zc-warn' : ''}>{d.conjurosCuenta.preparadosElegidos} de {d.conjurosCuenta.preparados}</b>
                      {d.granted.size ? ` · además ${d.granted.size} de dotes o especie (✦, no cuentan)` : ''}
                      {d.siempre.size ? ` · ${d.siempre.size} siempre preparados por tu clase o subclase (✦, no cuentan)` : ''}
                    </p>
                  )}
                  {!d.conjurosCuenta && ch.spells.length > 0 && <p className="zc-hint">Elegidos: <b>{ch.spells.length}</b></p>}
                  {d.elegida('explosion-agonica') && (() => {
                    // Explosión Agónica: a qué truco de Brujo con daño se suma el CAR (uno solo)
                    const trucos = SPELLS.filter((x) => enLibros(x) && x.lvl === 0 && (x.cls || []).includes('brujo') && ch.spells.includes(x.id) && /d\d/.test(x.right || x.desc || ''));
                    if (!trucos.length) return null;
                    const actualId = ch.choices?.agonicaTruco || 'estallido';
                    return (
                      <label className="zc-field zc-agonica">
                        <span>Explosión Agónica: ¿a qué truco le sumas el CAR?</span>
                        <select value={trucos.some((x) => x.id === actualId) ? actualId : ''} onChange={(e) => update((c) => ({ choices: { ...(c.choices || {}), agonicaTruco: e.target.value } }))}>
                          {!trucos.some((x) => x.id === actualId) && <option value="">— elige —</option>}
                          {trucos.map((x) => <option key={x.id} value={x.id}>{nombreConjuro(x)}</option>)}
                        </select>
                      </label>
                    );
                  })()}
                  {spellsByLevel.length === 0 && <p className="zc-hint">No hay conjuros que coincidan.</p>}
                  <SelectorConjuros grupos={spellsByLevel} buscando={!!spellQ.trim()} abiertos={spellAbiertos} setAbiertos={setSpellAbiertos}
                    contador={(L, group) => {
                      // Trucos: los que te tocan elegir (sin contar los ✦ que dan dotes, especie o subclase) sobre tu tope
                      if (L === 0 && d.conjurosCuenta?.trucos) return { texto: `${d.conjurosCuenta.trucosElegidos}/${d.conjurosCuenta.trucos}`, pasado: d.conjurosCuenta.trucosElegidos > d.conjurosCuenta.trucos };
                      const n = group.filter((x) => ch.spells.includes(x.id) && !grantedIds.has(x.id)).length;
                      // Cada nivel: lo elegido en él sobre lo que te queda (tu tope menos lo elegido en los otros niveles).
                      // Mago: el tope es el libro. Quien tiene a mano toda su lista no marca contra un tope: solo se cuenta.
                      const cc = d.conjurosCuenta;
                      if (L > 0 && cc && !(cc.preparaEnDL && ch.classId !== 'mago')) {
                        const cap = cc.libro != null ? cc.libro : cc.preparados;
                        const tot = cc.libro != null ? cc.enLista : cc.preparadosElegidos;
                        return { texto: `${n}/${Math.max(0, cap - (tot - n))}`, pasado: tot > cap };
                      }
                      return { texto: n ? `${n} marcado${n > 1 ? 's' : ''}` : '0 marcados' };
                    }}
                    renderItem={(s) => (
                          grantedIds.has(s.id) ? (
                            <ConQueHace key={s.id} conjuro={s} d={d} bloqueado={`Te lo da ${grantedIds.get(s.id)}: ya está en tu mazo.`}>
                            <span className="zc-tag zc-tag-spell is-on is-locked" title={`Otorgado por ${grantedIds.get(s.id)}`}>{s.name} ✦<small className="zc-en">{s.en}</small></span>
                            </ConQueHace>
                          ) : (
                            <ConQueHace key={s.id} conjuro={s} d={d} elegido={ch.spells.includes(s.id)} onElegir={() => toggleIn('spells', s.id)}>
                            <button className={`zc-tag zc-tag-spell ${ch.spells.includes(s.id) ? 'is-on' : ''} ${ch.spells.includes(s.id) && s.lvl > 0 && d.preparaEnDL && !d.preparados.has(s.id) ? 'is-unprep' : ''}`} onClick={() => toggleIn('spells', s.id)} title={`${s.school}${s.en ? ' · ' + s.en : ''}`}>
                              {s.name}{s.ritual ? ' ®' : ''}{d.conjurosCuenta?.sabio?.ids?.includes(s.id) && <b className="zc-sabio" title={`Gratis por el Sabio de la ${d.conjurosCuenta.sabio.escuela}: no cuenta en el límite del libro`}>gratis</b>}<small className="zc-en">{s.en}</small>
                            </button>
                            </ConQueHace>
                          )
                        )} />
                </div>

                {d.elegida('pacto-tomo') && (() => {
                  // Libro de las Sombras: trucos de cualquier clase y rituales de nivel 1 de cualquier clase
                  const tomo = ch.tomo || {};
                  const trucos = SPELLS.filter((x) => enLibros(x) && x.lvl === 0).sort((a, b) => a.name.localeCompare(b.name, 'es'));
                  const rituales = SPELLS.filter((x) => enLibros(x) && x.lvl === 1 && x.ritual).sort((a, b) => a.name.localeCompare(b.name, 'es'));
                  const poner = (campo, i, v) => update((c) => { const l = [...((c.tomo || {})[campo] || [])]; l[i] = v; return { tomo: { ...(c.tomo || {}), [campo]: l } }; });
                  const fila = (campo, i, lista) => (
                    <select key={`${campo}${i}`} value={(tomo[campo] || [])[i] || ''} onChange={(e) => poner(campo, i, e.target.value)} aria-label={`${campo === 'trucos' ? 'Truco' : 'Ritual'} ${i + 1} del Libro de las Sombras`}>
                      <option value="">— elige —</option>
                      {lista.filter((x) => x.id === (tomo[campo] || [])[i] || !(tomo[campo] || []).includes(x.id)).map((x) => <option key={x.id} value={x.id}>{nombreConjuro(x)}</option>)}
                    </select>
                  );
                  return (
                    <div className="zc-box zc-tomo">
                      <h4>Libro de las Sombras · Pacto del Tomo</h4>
                      <p className="zc-hint">3 trucos y 2 rituales de nivel 1 de <b>cualquier clase</b>. No cuentan en tu límite; los rituales los lanzas como ritual.</p>
                      <div className="zc-tomo-grid">
                        <span>Trucos</span>{[0, 1, 2].map((i) => fila('trucos', i, trucos))}
                        <span>Rituales</span>{[0, 1].map((i) => fila('rituales', i, rituales))}
                      </div>
                    </div>
                  );
                })()}
                <ConjurosPropios ch={ch} d={d} update={update} ligaOn={ligaOn} userId={userId} setMsg={setNotice} />

                {d.nv('mago') >= 18 && (() => {
                  // Mago 18 y 20: conjuros del libro que quedan siempre preparados (no ocupan preparados)
                  const alto = ch.magoAlto || {};
                  const delLibro = (L, soloAccion) => (ch.spells || []).map((id) => SPELLS.find((x) => x.id === id))
                    .filter((x) => x && x.lvl === L && (!soloAccion || x.t === '1A')).sort((a, b) => a.name.localeCompare(b.name, 'es'));
                  const poner = (campo, v) => update((c) => ({ magoAlto: { ...(c.magoAlto || {}), [campo]: v } }));
                  const ponerDist = (i, v) => update((c) => { const l = [...((c.magoAlto || {}).distintivos || [])]; l[i] = v; return { magoAlto: { ...(c.magoAlto || {}), distintivos: l } }; });
                  const selector = (valor, lista, onChange, etiqueta, otros = []) => (
                    <select value={valor || ''} onChange={(e) => onChange(e.target.value)} aria-label={etiqueta}>
                      <option value="">— elige de tu libro —</option>
                      {lista.filter((x) => x.id === valor || !otros.includes(x.id)).map((x) => <option key={x.id} value={x.id}>{nombreConjuro(x)}</option>)}
                    </select>
                  );
                  const dist = alto.distintivos || [];
                  return (
                    <div className="zc-box zc-tomo zc-alto">
                      <h4>Conjuros dominados · Mago</h4>
                      <p className="zc-hint">Salen de tu libro y quedan <b>siempre preparados</b>: no ocupan tus preparados ni aparecen como «sin preparar» en la ficha.</p>
                      <div className="zc-alto-grid">
                        <b>Maestría · nv 18</b>
                        <span>{selector(alto.maestria1, delLibro(1, true), (v) => poner('maestria1', v), 'Maestría en Conjuros: nivel 1')}</span>
                        <span>{selector(alto.maestria2, delLibro(2, true), (v) => poner('maestria2', v), 'Maestría en Conjuros: nivel 2')}</span>
                        {d.nv('mago') >= 20 && <b>Distintivos · nv 20</b>}
                        {d.nv('mago') >= 20 && [0, 1].map((i) => <span key={i}>{selector(dist[i], delLibro(3), (v) => ponerDist(i, v), `Conjuro Distintivo ${i + 1}`, dist)}</span>)}
                      </div>
                      <p className="zc-hint">Maestría: uno de nivel 1 y otro de nivel 2 que se lancen con una acción; los lanzas a su nivel más bajo sin gastar espacio.{d.nv('mago') >= 20 ? ' Distintivos: dos de nivel 3; cada uno, 1 vez gratis por Descanso Corto o Largo.' : ''}</p>
                    </div>
                  );
                })()}

                {d.preparaEnDL && (
                  <div className="zc-box">
                    <h4>Preparados hoy</h4>
                    <p className="zc-hint">
                      {ch.classId === 'mago'
                        ? 'Arriba eliges los conjuros de tu libro (6 en nivel 1 y 2 más por nivel). Aquí marcas cuáles llevas preparados: solo esos van al mazo, y los rituales del libro siempre se pueden lanzar como ritual.'
                        : `Arriba eliges los conjuros de ${d.cl.name} que sueles usar. Aquí marcas cuáles llevas preparados: solo esos van al mazo.`}
                      {' '}Puedes cambiarlos tras cada Descanso Largo, también desde el modo mazo. Los tachados arriba están en tu lista pero no preparados.
                    </p>
                    <PrepararConjuros
                      pool={d.poolPreparar}
                      preparados={[...d.preparados]}
                      max={d.conjurosCuenta.preparados}
                      esMago={ch.classId === 'mago'}
                      onCambio={(ids) => update({ prepared: ids })}
                    />
                  </div>
                )}

              </>
            )}

            {step === 4 && !faltaEsp && !faltaClase && (
              <>
                <div className="zc-box">
                  <h4>Armas</h4>
                  <p className="zc-hint">{d.cl.name}: competente con armas <b>{WEAPON_PROF[ch.classId] || 'simples'}</b>. Las que no domina están ocultas; si las muestras, llevan ⚠ y no suman competencia al ataque.</p>
                  {ch.shield && (() => {
                    // Con escudo: las armas a dos manos no se pueden usar mientras lo lleves; las versátiles, solo a una mano
                    const dosManos = WEAPONS.filter((w) => w.two && ch.weapons.includes(w.id)).map((w) => w.name);
                    return (
                      <p className={`zc-hint ${dosManos.length ? 'zc-warn' : ''}`}>
                        <IconoAviso />Llevas escudo: las armas marcadas <DosManos /> son a dos manos y no puedes usarlas mientras lo lleves (las versátiles, solo a una mano).
                        {dosManos.length ? ` Tienes elegidas: ${dosManos.join(', ')}. Para usarlas tendrías que quitarte el escudo (una acción).` : ''}
                      </p>
                    );
                  })()}
                  {(() => {
                    // Las armas sin competencia se ocultan (salvo las que ya llevas)
                    const competente = (w) => weaponProficient(ch.classId, w) || d.armasMarciales;
                    const ocultas = WEAPONS.filter((w) => !competente(w) && !ch.weapons.includes(w.id)).length;
                    return ocultas > 0 ? (
                      <button className="zc-link" onClick={() => setVerSinComp(!verSinComp)}>
                        {verSinComp ? 'Ocultar armas sin competencia' : `Mostrar ${ocultas} armas sin competencia`}
                      </button>
                    ) : null;
                  })()}
                  {[['simple', 'Simples'], ['marcial', 'Marciales']].map(([cat, titulo]) => {
                    const lista = WEAPONS.filter((w) => w.cat === cat && (verSinComp || weaponProficient(ch.classId, w) || d.armasMarciales || ch.weapons.includes(w.id)));
                    if (!lista.length) return null;
                    return (
                    <div key={cat}>
                      <small className="eyebrow">{titulo}</small>
                      <div className="zc-tags">
                        {lista.map((w) => (
                          <button key={w.id} className={`zc-tag ${ch.weapons.includes(w.id) ? 'is-on' : ''} ${ch.shield && w.two ? 'is-dosmanos' : ''}`} onClick={() => toggleIn('weapons', w.id)}
                            title={ch.shield && w.two ? `${w.props} · a dos manos: no puedes usarla con escudo` : w.props}>
                            {weaponProficient(ch.classId, w) || d.armasMarciales ? '' : '⚠ '}{ch.shield && w.two ? <DosManos /> : null}{w.name} <small>{w.dmg}{w.vers ? (ch.shield ? '' : `/${w.vers.replace('1', '')}`) : ''}</small>
                          </button>
                        ))}
                      </div>
                    </div>
                    );
                  })}
                  {fightingStyleLevel(ch.classId) > 0 && d.lvl >= fightingStyleLevel(ch.classId) && (
                    <p className="zc-hint">Estilo de combate: <b>{FIGHTING_STYLES[ch.fightingStyle]?.name || 'sin elegir'}</b> · se elige en el paso 2, Clase y subclase.</p>
                  )}
                  {ch.shield && ['gran-arma', 'dos-armas'].includes(ch.fightingStyle) && (
                    // Con escudo tienes una mano ocupada: estos dos estilos no se aplican
                    <p className="zc-hint zc-warn">
                      <IconoAviso />{FIGHTING_STYLES[ch.fightingStyle]?.name} no se aplica mientras lleves escudo: {ch.fightingStyle === 'gran-arma'
                        ? 'necesita el arma empuñada a dos manos'
                        : 'necesita un arma ligera en cada mano'}. Con escudo te conviene <b>Duelo</b> (+2 al daño a una mano) o <b>Defensa</b> (+1 CA).
                    </p>
                  )}
                  {(ch.customWeapons || []).map((x) => (
                    <div key={x.id} className="zc-custom-row">
                      <span>{x.name}{Number(x.bonus) ? ` +${x.bonus}` : ''} <small className="zc-muted">{x.dmg}</small>
                        {WEAPONS.some((w) => w.name.toLowerCase() === String(x.name).trim().toLowerCase()) && !Number(x.bonus) && <small className="zc-warn"> · ya está en la lista: márcala ahí y quita esta</small>}
                      </span>
                      <button className="zc-link" onClick={() => setWDraft({ ...x })}>Editar</button>
                      <button className="zc-link zc-danger" onClick={() => removeListItem('customWeapons', x.id)}>Quitar</button>
                    </div>
                  ))}
                  {(() => {
                    const n = masteryCount(ch.classId, d.lvl, ch);
                    if (!n) {
                      return <p className="zc-hint">Tu clase no usa Maestría con armas (la tienen Guerrero, Bárbaro, Pícaro, Paladín y Explorador).</p>;
                    }
                    const opciones = masteryOptions(ch);
                    const elegidas = masteredIds(ch, d.lvl);
                    const buscar = (id) => opciones.find((w) => w.id === id) || WEAPONS.find((w) => w.id === id) || (ch.customWeapons || []).find((w) => w.id === id);
                    const llevo = (id) => ch.weapons.includes(id) || (ch.customWeapons || []).some((w) => w.id === id);
                    const poner = (lista) => update({ masteries: lista });
                    const libres = opciones.filter((w) => !elegidas.includes(w.id));
                    return (
                      <div className="zc-mastery">
                        <h5>Maestría con armas · {elegidas.length} de {n}</h5>
                        <p className="zc-hint">
                          Eliges <b>tipos de arma</b>, no hace falta llevarlas (como en tu hoja). La maestría se usa al atacar con esa arma; puedes cambiar una tras un Descanso Largo.
                          {ch.classId === 'barbaro' ? ' El Bárbaro solo puede elegir armas cuerpo a cuerpo (las arrojadizas sirven).' : ''}
                        </p>
                        {elegidas.map((id) => {
                          const w = buscar(id);
                          if (!w) return null;
                          return (
                            <div key={id} className="zc-mastery-row is-on">
                              <span><b>{w.name}</b> — <i>{w.mastery}</i>: {MASTERY_TEXT[w.mastery] || ''}
                                {!llevo(id) && <small className="zc-warn"> · no la llevas, no tendrá carta</small>}
                              </span>
                              <span className="zc-mastery-acc">
                                {!llevo(id) && <button className="zc-link" onClick={() => update((c) => ({ weapons: [...c.weapons, id] }))}>Agregar arma</button>}
                                <button className="zc-link zc-danger" onClick={() => poner(elegidas.filter((x) => x !== id))}>Quitar</button>
                              </span>
                            </div>
                          );
                        })}
                        {elegidas.length < n && (
                          <label className="zc-field">
                            <span>Agregar maestría</span>
                            <select value="" onChange={(e) => e.target.value && poner([...elegidas, e.target.value])}>
                              <option value="">— Elige un arma —</option>
                              {[['Las que llevas', libres.filter((w) => llevo(w.id))], ['Simples', libres.filter((w) => !llevo(w.id) && w.cat === 'simple')], ['Marciales', libres.filter((w) => !llevo(w.id) && w.cat === 'marcial')], ['Propias', libres.filter((w) => !llevo(w.id) && w.custom)]]
                                .filter(([, l]) => l.length)
                                .map(([g, l]) => (
                                  <optgroup key={g} label={g}>
                                    {l.map((w) => <option key={w.id} value={w.id}>{w.name} — {w.mastery}</option>)}
                                  </optgroup>
                                ))}
                            </select>
                          </label>
                        )}
                      </div>
                    );
                  })()}
                  {wDraft ? (
                    <div className="zc-draft">
                      <div className="zc-row">
                        <label className="zc-field"><span>Nombre</span><input value={wDraft.name} placeholder="Ej: Daga de plata +1" onChange={(e) => setWDraft({ ...wDraft, name: e.target.value })} /></label>
                        <label className="zc-field zc-narrow"><span>Bono mágico</span><input type="number" value={wDraft.bonus} onChange={(e) => setWDraft({ ...wDraft, bonus: e.target.value })} /></label>
                      </div>
                      <div className="zc-row">
                        <label className="zc-field zc-narrow"><span>Daño</span><input value={wDraft.dmg} placeholder="1d8" onChange={(e) => setWDraft({ ...wDraft, dmg: e.target.value })} /></label>
                        <label className="zc-field"><span>Tipo de daño</span><input value={wDraft.type} placeholder="cortante" onChange={(e) => setWDraft({ ...wDraft, type: e.target.value })} /></label>
                        <label className="zc-field"><span>Maestría</span>
                          <select value={wDraft.mastery} onChange={(e) => setWDraft({ ...wDraft, mastery: e.target.value })}>
                            <option value="">Ninguna</option>
                            {Object.keys(MASTERY_TEXT).map((k) => <option key={k} value={k}>{k}</option>)}
                          </select>
                        </label>
                      </div>
                      <div className="zc-row">
                        <label className="zc-check"><input type="checkbox" checked={!!wDraft.finesse} onChange={(e) => setWDraft({ ...wDraft, finesse: e.target.checked })} /> Sutil</label>
                        <label className="zc-field"><span>Cómo se usa</span>
                          <select value={wDraft.thrown ? 'arrojadiza' : wDraft.ranged ? 'distancia' : 'cuerpo'} onChange={(e) => setWDraft({ ...wDraft, thrown: e.target.value === 'arrojadiza', ranged: e.target.value !== 'cuerpo' })}>
                            <option value="cuerpo">Cuerpo a cuerpo (FUE)</option>
                            <option value="arrojadiza">Arrojadiza: se lanza con FUE (jabalina, hacha de mano)</option>
                            <option value="distancia">A distancia con munición (DES): arco, ballesta</option>
                          </select>
                        </label>
                        <label className="zc-field zc-narrow"><span>Categoría</span>
                          <select value={wDraft.cat || ''} onChange={(e) => setWDraft({ ...wDraft, cat: e.target.value })}>
                            <option value="">—</option><option value="simple">Simple</option><option value="marcial">Marcial</option>
                          </select>
                        </label>
                      </div>
                      <label className="zc-field"><span>Propiedades</span><input value={wDraft.props} placeholder="Ligera, arrojadiza 20/60" onChange={(e) => setWDraft({ ...wDraft, props: e.target.value })} /></label>
                      <label className="zc-field"><span>Efecto extra (opcional)</span><input value={wDraft.notes} placeholder="+1d6 de fuego al impactar" onChange={(e) => setWDraft({ ...wDraft, notes: e.target.value })} /></label>
                      <div className="zc-row-end">
                        <button className="zc-btn zc-btn-ghost" onClick={() => setWDraft(null)}>Cancelar</button>
                        <button className="zc-btn zc-btn-gold" onClick={() => saveListItem('customWeapons', wDraft, setWDraft)}>Guardar arma</button>
                      </div>
                    </div>
                  ) : (
                    <button className="zc-btn" onClick={() => setWDraft({ id: 'cw' + Date.now(), name: '', bonus: 0, dmg: '1d6', type: '', mastery: '', finesse: false, ranged: false, props: '', notes: '' })}>+ Arma propia</button>
                  )}
                </div>

                <Mochila ch={ch} d={d} onCambio={update} enEditor />

              </>
            )}

            {step === 5 && !faltaEsp && !faltaClase && (() => {
              // Resumen: qué está completo y qué falta, con un enlace al paso donde se arregla
              const bgSk = d.bgInfo?.skills || [];
              const propias = (ch.skills || []).filter((x) => !bgSk.includes(x));
              const cc = d.conjurosCuenta;
              const filas = [
                ['Especie', faltaEsp ? 'pend' : d.sp.lineages && !d.lineage ? 'pend' : 'ok', faltaEsp ? 'Sin elegir' : `${d.sp.name}${d.lineage ? ` · ${d.lineage.name || ''}` : d.sp.lineages ? ' · falta el linaje' : ''}`, 0],
                ['Trasfondo', ch.backgroundId || ch.customBg?.name || ch.customBackground ? 'ok' : 'pend', ch.backgroundId ? BACKGROUNDS[ch.backgroundId]?.name : ch.customBg?.name || ch.customBackground || 'Sin elegir', 0],
                ['Clase', 'ok', `${d.multi ? d.clasesMc.map((x) => `${x.cl.name} ${x.level}`).join(' / ') : `${d.cl.name} ${d.lvl}`}`, 1],
                ['Subclase', d.lvl < d.nivelSub ? 'nada' : d.sub ? 'ok' : 'pend', d.lvl < d.nivelSub ? `llega en nivel ${d.nivelSub}` : d.sub ? d.sub.name : 'Sin elegir', 1],
                ['Elecciones de clase', d.elecciones.some((x) => x.elegidas.length < x.cuantas) ? 'pend' : d.elecciones.length ? 'ok' : 'nada',
                  d.elecciones.filter((x) => x.elegidas.length < x.cuantas).map((x) => `${x.e.titulo}: ${x.elegidas.length} de ${x.cuantas}`).join(' · ') || (d.elecciones.length ? 'Todo elegido' : 'Ninguna'), 1],
                ['Lo que dan tus rasgos y dotes', (d.eleccionesEf || []).some((x) => !x.valor) ? 'pend' : (d.eleccionesEf || []).length ? 'ok' : 'nada',
                  (d.eleccionesEf || []).length ? `${(d.eleccionesEf || []).filter((x) => x.valor).length} de ${(d.eleccionesEf || []).length} elegidas` : 'Nada que elegir', 1],
                ['Idiomas', (d.idiomasElegidos || []).length < d.idiomasCuantos ? 'pend' : 'ok', `${(d.idiomas || []).join(', ')}${(d.idiomasElegidos || []).length < d.idiomasCuantos ? ` · faltan ${d.idiomasCuantos - (d.idiomasElegidos || []).length}` : ''}`, 0],
                ...(d.feats?.length ? [(() => { const fd = faltasDotes(d, ch); return ['Mejoras y dotes', fd.length ? 'pend' : 'ok', fd.length ? fd.join(' · ') : d.feats.map((x) => `${x.etiqueta || `Nv ${x.level}`}: ${x.feat?.name || (x.entry?.id ? 'dote del club' : '—')}`).join(' · '), 2]; })()] : []),
                ['Características', d.scoresDefault ? 'aviso' : metodo === 'compra' && puntosUsados !== 27 ? 'aviso' : 'ok',
                  d.scoresDefault ? 'Siguen los valores por defecto' : metodo === 'compra' ? `Compra de puntos: ${puntosUsados} de 27` : ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'].map((a) => `${a} ${d.scores?.[a] ?? ''}`).join(' · '), 2],
                ['Habilidades', propias.length < d.skillBudget.total ? 'pend' : propias.length > d.skillBudget.total ? 'aviso' : 'ok', `${propias.length} de ${d.skillBudget.total} elegidas${d.expertiseBudget ? ` · pericias ${[...d.expertSkills].length} de ${d.expertiseBudget}` : ''}`, 2],
                ...(cc ? [
                  ['Trucos', cc.trucosElegidos < cc.trucos ? 'pend' : cc.trucosElegidos > cc.trucos ? 'aviso' : 'ok', `${cc.trucosElegidos} de ${cc.trucos}`, 3],
                  ['Conjuros preparados', cc.preparadosElegidos < cc.preparados ? 'pend' : cc.preparadosElegidos > cc.preparados ? 'aviso' : 'ok', `${cc.preparadosElegidos} de ${cc.preparados}${cc.libro ? ` · libro ${cc.enLista} de ${cc.libro}` : ''}`, 3],
                ] : []),
                ['Armadura y armas', ch.weapons?.length || ch.armorId !== 'ninguna' ? 'ok' : 'aviso', `${ch.armorId && ch.armorId !== 'ninguna' ? ARMORS[ch.armorId]?.name || 'Armadura' : 'Sin armadura'}${ch.shield ? ' + escudo' : ''} · ${(ch.weapons || []).length} arma${(ch.weapons || []).length === 1 ? '' : 's'}`, 4],
                ['Mochila', ch.mochila?.inicial || ch.mochila?.items?.length ? 'ok' : 'aviso', ch.mochila?.inicial ? 'Equipo inicial recibido' : ch.mochila?.items?.length ? `${ch.mochila.items.length} cosas` : 'Sin equipo inicial', 4],
                ...(ligaOn ? [['Liga', ch.liga?.faccion && ch.liga?.alineamiento ? 'ok' : 'pend', [ch.liga?.faccion ? 'facción ✓' : 'falta la facción', ch.liga?.alineamiento ? 'alineamiento ✓' : 'falta el alineamiento'].join(' · '), 0]] : []),
              ];
              const pend = filas.filter((f) => f[1] === 'pend').length;
              const avisos = filas.filter((f) => f[1] === 'aviso').length;
              const ICONO = { ok: '✓', pend: '!', aviso: '?', nada: '·' };
              return (
                <div className="zc-box zrs">
                  <h4>Resumen de {ch.name || 'tu personaje'}</h4>
                  <p className={`zc-hint ${pend ? 'zb-aviso' : ''}`}>{pend ? `Te falta completar ${pend} cosa${pend > 1 ? 's' : ''}.` : avisos ? 'Está completo; revisa lo marcado con «?».' : 'Todo completo: tu personaje está listo para jugar.'}</p>
                  <ul className="zrs-lista">
                    {filas.map(([que, est, txt, paso]) => (
                      <li key={que} className={`is-${est}`}>
                        <i aria-hidden="true">{ICONO[est]}</i>
                        <div><b>{que}</b><span>{txt}</span></div>
                        {est !== 'ok' && est !== 'nada' && <button className="zc-link" onClick={() => { setStep(paso); }}>Ir a «{STEPS[paso]}»</button>}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })()}

            {step === 5 && !faltaEsp && !faltaClase && <HistoriaPersonaje historia={ch.historia} nombre={ch.name} onCambiar={(h) => update({ historia: h })} />}
            {step === 6 && !faltaEsp && !faltaClase && (
              <>
                <div className="zc-box">
                  <h4>Cartas personalizadas</h4>
                  <p className="zc-hint">Para dotes, objetos mágicos, rasgos de una subclase propia o contenido de otros libros. Si la dote cambia números (características, CA, velocidad…), anótalo también en «Bonos de otras fuentes» (paso 3).</p>
                  {ch.customCards.map((c) => (
                    <div key={c.id} className={`zc-custom-row ${repetidas[c.id] ? 'is-dup' : ''}`}>
                      <span>{c.name}{libroDe(c.libro)?.abrev ? <small className="zc-muted"> · {libroDe(c.libro).abrev}</small> : null}{repetidas[c.id] && <small className="zc-dup"> · repite «{repetidas[c.id]}», que ya se genera sola</small>}{ligaOn && prohibidoLiga(c, 'carta') ? <small className="zc-warn"> · prohibida en la Liga</small> : null}{c.libro && !d.libros.has(c.libro) ? <small className="zc-fuera"> · fuera de tus libros</small> : null}{Object.entries(ch.feats || {}).some(([, v]) => v?.id === `club:${c.id}`) ? <small className="zc-muted"> · en Mejoras por nivel{d.cartasInactivas.has(c.id) ? ' (aún no llegas)' : ''}</small> : null}</span>
                      <ClubDeItem tipo={TIPO_DOTE} def={c} userId={userId} aplicar={guardarCartaClub} setMsg={setNotice} />
                      <button className="zc-link" onClick={() => setDraft({ ...c })}>Editar</button>
                      <button className="zc-link zc-danger" onClick={() => update((x) => ({ customCards: x.customCards.filter((y) => y.id !== c.id) }))}>Quitar</button>
                    </div>
                  ))}
                  {draft ? (
                    <div className="zc-draft">
                      <div className="zc-row">
                        <label className="zc-field"><span>Nombre</span><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
                        <label className="zc-field zc-narrow"><span>Coste</span><input value={draft.cost} placeholder="1A, BA, Pasiva" onChange={(e) => setDraft({ ...draft, cost: e.target.value })} /></label>
                      </div>
                      <div className="zc-row">
                        <label className="zc-field"><span>Etiqueta</span><input value={draft.tag} placeholder="Dote, Rasgo de subclase, Objeto…" onChange={(e) => setDraft({ ...draft, tag: e.target.value })} /></label>
                        <label className="zc-field"><span>Libro</span>
                          <select value={draft.libro || ''} onChange={(e) => setDraft({ ...draft, libro: e.target.value })}>
                            <option value="">—</option>
                            {opcionesLibro(draft.libro).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                          </select>
                        </label>
                      </div>
                      {ligaOn && prohibidoLiga(draft, 'carta') && <p className="zc-warn">{prohibidoLiga(draft, 'carta')}</p>}
                      <label className="zc-field"><span>Descripción (admite &lt;b&gt;negrita&lt;/b&gt;)</span><textarea rows="4" value={draft.desc} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} /></label>
                      <label className="zc-field"><span>Requisitos para usarla (opcional)</span><input value={draft.req || ''} placeholder="Ej: Usa tu Reacción; ver al atacante" onChange={(e) => setDraft({ ...draft, req: e.target.value })} /></label>
                      <div className="zc-row">
                        <SelectorUsos value={draft.usesN ? { n: draft.usesN, rest: draft.usesRest || 'DL' } : null} onChange={(u) => setDraft({ ...draft, usesN: u?.n ?? '', usesRest: u?.rest || 'DL' })} />
                        <label className="zc-field zc-narrow"><span>Nivel mínimo</span>
                          <input type="number" min="0" max="20" value={draft.requisito?.nivel || ''} placeholder="—" onChange={(e) => setReq({ nivel: Number(e.target.value) || 0 })} />
                        </label>
                      </div>
                      {/* Requisitos de dote (reglas 2024): la mejora de nivel los valida al elegirla */}
                      <div className="zc-req-dote">
                        <span className="zc-req-t">Requisitos si es una dote</span>
                        <span className="zc-req-cars">{ABILITIES.map((a) => (
                          <label key={a} className="zc-check"><input type="checkbox" checked={(draft.requisito?.car || []).includes(a)} onChange={(e) => { const c = new Set(draft.requisito?.car || []); if (e.target.checked) c.add(a); else c.delete(a); setReq({ car: [...c] }); }} /> {a} 13+</label>
                        ))}</span>
                        <label className="zc-check"><input type="checkbox" checked={!!draft.requisito?.magia} onChange={(e) => setReq({ magia: e.target.checked })} /> Lanzar conjuros</label>
                        <label className="zc-field zc-narrow"><span>Armadura</span>
                          <select value={draft.requisito?.armadura || ''} onChange={(e) => setReq({ armadura: e.target.value })}>
                            <option value="">—</option><option value="Ligera">Ligera</option><option value="Media">Media</option><option value="Pesada">Pesada</option><option value="escudo">Escudo</option>
                          </select>
                        </label>
                        <label className="zc-check"><input type="checkbox" checked={!!draft.requisito?.repetible} onChange={(e) => setReq({ repetible: e.target.checked })} /> Repetible</label>
                        <small className="zc-muted">Varias características marcadas = basta una de ellas en 13 o más.</small>
                      </div>
                      <div className="zc-row">
                        <label className="zc-field"><span>Pie izquierdo</span><input value={draft.left} onChange={(e) => setDraft({ ...draft, left: e.target.value })} /></label>
                        <label className="zc-field"><span>Pie derecho</span><input value={draft.right} onChange={(e) => setDraft({ ...draft, right: e.target.value })} /></label>
                      </div>
                      <EditorEfectos value={draft.efectos} onChange={(efectos) => setDraft({ ...draft, efectos })} ayuda="Para dotes, especies u objetos de otros libros: lo que marques aquí se suma a tu hoja mientras tengas la carta." />
                      <div className="zc-row-end">
                        <button className="zc-btn zc-btn-ghost" onClick={() => setDraft(null)}>Cancelar</button>
                        <button className="zc-btn zc-btn-gold" onClick={saveCustom}>Guardar carta</button>
                      </div>
                    </div>
                  ) : (
                    <div className="zcp-acc">
                      <button className="zc-btn" onClick={() => setDraft({ id: 'cc' + Date.now(), name: '', cost: 'Pasiva', tag: 'Dote', desc: '', left: '', right: '' })}>+ Carta personalizada</button>
                      <BuscarEnClub tipo={TIPO_DOTE} userId={userId} agregar={guardarCartaClub} setMsg={setNotice} texto="Buscar dotes y cartas del club" />
                    </div>
                  )}
                </div>
              </>
            )}

            {step === 6 && !faltaEsp && !faltaClase && (
              <>
                <div className="zc-box">
                  <h4>Arte de las cartas sin imagen</h4>
                  <div className="zc-seg">
                    <button className={ch.artDefault !== 'retrato' ? 'is-on' : ''} onClick={() => update({ artDefault: 'vector' })}>Dibujo vectorial</button>
                    <button className={ch.artDefault === 'retrato' ? 'is-on' : ''} onClick={() => update({ artDefault: 'retrato' })}>Mi retrato</button>
                  </div>
                  <p className="zc-hint">
                    {ch.artDefault === 'retrato'
                      ? 'Las cartas sin imagen propia muestran el retrato del héroe.'
                      : 'Cada carta lleva un dibujo según su tipo o escuela de magia; con «Elegir dibujo» puedes cambiarlo por otro del catálogo. No ocupa espacio y se imprime nítido.'}
                  </p>
                </div>
                <div className="zc-box zc-reverso-box">
                  <h4>Reverso de las cartas</h4>
                  <div className="zc-reverso-fila">
                    <div className="zc-reverso-mini">
                      <Carta card={{ key: 'muestra', theme: 'spell', name: 'Muestra' }} reverso fondoReverso={fondoReverso} modoReverso="arte" />
                    </div>
                    <div className="zc-reverso-ops">
                      {permiteArte('reverso') ? (<>
                        <label className="zc-btn zc-btn-gold zc-file">
                          {fondoReverso ? 'Cambiar imagen del reverso' : 'Cargar imagen para el reverso'}
                          <input type="file" hidden accept={FORMATOS.join(',')} onChange={(e) => { uploadArt('reverso', e.target.files?.[0]); e.target.value = ''; }} />
                        </label>
                        <button className="zc-link" style={{ justifySelf: 'start' }} onClick={() => setMisImg(misImg === 'reverso' ? null : 'reverso')}>Usar una de mis imágenes</button>
                      </>) : (
                        <p className="zc-candado">Tu propio dorso va con el pase de extras de este personaje o el pase del mes. Mientras, se usa el reverso de Zazu. <button className="zc-link" onClick={() => avisoPase('El arte propio del reverso')}>Ver cómo</button></p>
                      )}
                      {misImg === 'reverso' && <Suspense fallback={null}><MisImagenes clave="reverso" actual={fondoReverso} onElegir={(src) => usarImagen('reverso', src)} onCerrar={() => setMisImg(null)} /></Suspense>}
                      {fondoReverso && (
                        <div className="zc-row-end">
                          <button className="zc-link" onClick={() => setEncuadre({ key: 'reverso', src: fondoReverso, titulo: 'Reverso de las cartas', alto: 896 })}>Ajustar</button>
                          <button className="zc-link zc-danger" onClick={() => update((c) => { const { reverso, ...resto } = c.art || {}; return { art: resto }; })}>Quitar (usar el de Zazu)</button>
                        </div>
                      )}
                      <label className="zc-field"><span>Qué muestra el reverso</span>
                        <select value={ch.reversoModo || 'mixto'} onChange={(e) => update({ reversoModo: e.target.value })}>
                          <option value="mixto">Arte, y cuadrícula en las cartas con distancias</option>
                          <option value="arte">Solo el arte</option>
                          <option value="cuadricula">Solo la cuadrícula (arte en las demás)</option>
                        </select>
                      </label>
                      <p className="zc-hint">La imagen ocupa la carta entera (63 × 89 mm). Haz tu propio dorso con tu generador de imágenes, en vertical. Al imprimir puedes elegir otra opción sin cambiar esta.</p>
                    </div>
                  </div>
                </div>
                <div className="zc-box">
                  <h4>Subir imágenes</h4>
                  <p className="zc-hint">
                    Formatos: <b>JPG, PNG, WebP, GIF o AVIF</b>, hasta <b>{MAX_MB} MB</b>. La página la recorta a 640 × 320 (el tamaño del arte en la carta) y la guarda en WebP: cada imagen queda en unos <b>20–60 KB</b>.
                  </p>
                  <p className="zc-hint">
                    Se guarda <b>en este navegador</b> hasta que uses <b>Guardar personaje</b>; ahí se sube a tu cuenta. Si cambias o quitas una imagen, la anterior se borra del servidor al guardar.
                  </p>
                  <p className="zc-hint">Cada carta trae una descripción lista para pegar en tu generador de imágenes. Con <b>Mis imágenes</b> reusas una que ya subiste en otro personaje o banda (la de «Mano de Mago» de tu pícaro sirve para tu mago) sin volver a cargarla.</p>
                </div>
                {!permiteArte('arte') && (
                  <p className="zc-candado zc-candado-box">
                    <b>Arte propio en las cartas: con pase.</b> Gratis, tus cartas llevan los dibujos del Taller (puedes elegir otro con «Elegir dibujo») y el retrato del héroe es tuyo.
                    {' '}Para subir tu propia imagen en cada carta, la carta legendaria del héroe y el reverso: pase de extras de este personaje (S/ 10) o pase del mes.
                    {userId && !ch.cloudId ? ' Primero guarda el personaje en tu cuenta: el pase es para ese personaje.' : ''}
                    {!userId ? ' Necesitas una cuenta.' : ''}
                    {' '}<Link to="/taller/planes">Ver planes</Link>
                  </p>
                )}
                <div className="zc-art-list">
                  {cards.map((c) => (
                    <div key={c.key} className="zc-art-row">
                      <div className="zc-thumb">{ch.art[c.key] && !esVectorial(ch.art[c.key]) ? <img src={ch.art[c.key]} alt="" /> : <div className="zc-art-svg" dangerouslySetInnerHTML={{ __html: esVectorial(ch.art[c.key]) ? dibujo(ch.art[c.key].slice(4)) : vectorArt(c) }} />}</div>
                      <div className="zc-art-info">
                        <b>{c.kind === 'hero' ? `Retrato · ${c.name}` : c.name}{esVectorial(ch.art[c.key]) ? <small className="zc-muted"> · dibujo elegido, 0 KB</small> : ch.art[c.key]?.startsWith('data:') ? <small className="zc-muted"> · {pesoKB(ch.art[c.key])} KB, sin subir</small> : ch.art[c.key] ? <small className="zc-muted"> · en tu cuenta</small> : null}</b>
                        <div className="zc-art-actions">
                          {permiteArte(c.key) ? (
                            <label className="zc-link">
                              Subir imagen
                              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => { uploadArt(c.key, e.target.files[0]); e.target.value = ''; }} />
                            </label>
                          ) : <span className="zc-muted zc-con-pase" title="Arte propio en esta carta: con el pase de extras o el pase del mes">Imagen propia: con pase</span>}
                          <button className="zc-link" onClick={() => setGaleria(galeria === c.key ? null : c.key)}>{galeria === c.key ? 'Cerrar dibujos' : 'Elegir dibujo'}</button>
                          {permiteArte(c.key) && <button className="zc-link" onClick={() => setMisImg(misImg === c.key ? null : c.key)}>Mis imágenes</button>}
                          <button className="zc-link" onClick={() => copyPrompt(c.prompt)}>Copiar descripción</button>
                          {ch.art[c.key] && !esVectorial(ch.art[c.key]) && (
                            <button className="zc-link" onClick={() => setEncuadre({ key: c.key, src: ch.art[c.key], titulo: c.kind === 'hero' ? 'Retrato' : c.name })}>Ajustar</button>
                          )}
                          {ch.art[c.key] && (
                            <button className="zc-link zc-danger" onClick={() => update((x) => { const art = { ...x.art }; delete art[c.key]; return { art }; })}>Quitar</button>
                          )}
                        </div>
                        {c.kind === 'hero' && (
                          <div className="zc-especial">
                            <b>Carta especial · arte en toda la carta{ch.art[`full_${c.key}`] ? ' ✓' : ''}</b>
                            <p className="zc-hint">Una imagen vertical que cubre toda la carta del personaje, con brillo holográfico y destellos. Reemplaza al retrato en esta carta.</p>
                            {!permiteArte(`full_${c.key}`) ? (
                              <p className="zc-candado">La carta legendaria va con el pase de extras de este personaje o el pase del mes. <button className="zc-link" onClick={() => avisoPase('La carta especial')}>Ver cómo</button></p>
                            ) : (
                            <div className="zc-art-actions">
                              <label className="zc-link">{ch.art[`full_${c.key}`] ? 'Cambiar imagen' : 'Subir imagen'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => { uploadArt(`full_${c.key}`, e.target.files[0]); e.target.value = ''; }} /></label>
                              <button className="zc-link" onClick={() => setMisImg(misImg === `full_${c.key}` ? null : `full_${c.key}`)}>Mis imágenes</button>
                              {ch.art[`full_${c.key}`] && <button className="zc-link" onClick={() => setEncuadre({ key: `full_${c.key}`, src: ch.art[`full_${c.key}`], titulo: 'Carta especial (arte completo)', alto: 896 })}>Ajustar</button>}
                              {ch.art[`full_${c.key}`] && <button className="zc-link zc-danger" onClick={() => update((x) => { const art = { ...x.art }; delete art[`full_${c.key}`]; return { art }; })}>Quitar</button>}
                            </div>
                            )}
                          </div>
                        )}
                      </div>
                      {misImg === c.key && <Suspense fallback={null}><MisImagenes clave={c.key} actual={ch.art[c.key]} onElegir={(src) => usarImagen(c.key, src)} onCerrar={() => setMisImg(null)} /></Suspense>}
                      {misImg === `full_${c.key}` && <Suspense fallback={null}><MisImagenes clave={`full_${c.key}`} actual={ch.art[`full_${c.key}`]} onElegir={(src) => usarImagen(`full_${c.key}`, src)} onCerrar={() => setMisImg(null)} /></Suspense>}
                      {galeria === c.key && (
                        <div className="zc-galeria">
                          {CATALOGO.map((g) => (
                            <div key={g.grupo}>
                              <small className="eyebrow">{g.grupo}</small>
                              <div className="zc-galeria-grid">
                                {g.items.map(([id, nombre]) => (
                                  <button
                                    key={id}
                                    title={nombre}
                                    className={ch.art[c.key] === valorVectorial(id) ? 'is-on' : ''}
                                    onClick={() => { update((x) => ({ art: { ...x.art, [c.key]: valorVectorial(id) } })); setGaleria(null); }}
                                  >
                                    <span className="zc-art-svg" dangerouslySetInnerHTML={{ __html: dibujo(id) }} />
                                    <small>{nombre}</small>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="zc-nav">
              <button className="zc-btn zc-btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>← Anterior</button>
              {step < STEPS.length - 1
                ? <button className="zc-btn zc-btn-gold" onClick={() => setStep(step + 1)}>Siguiente →</button>
                : <button className="zc-btn zc-btn-gold" onClick={irAImprimir}>Imprimir mazo…</button>}
            </div>
          </div>
          </>)}
        </aside>

        {/* ---------------- Mazo en vivo ---------------- */}
        {esCelular && !verMazoCel ? (
          // En celular las cartas no se dibujan mientras configuras (rinde mucho mejor); se muestran a pedido
          <div className="zc-deck-cel no-print">
            <span><b>{cards.length - hiddenCount}</b> cartas listas{hiddenCount ? ` · ${hiddenCount} ocultas` : ''}</span>
            <button className="zc-btn" onClick={() => setVerMazoCel(true)}>Ver cartas</button>
            <button className="zc-btn zc-btn-deck" onClick={() => openMazo()}>Modo mazo</button>
          </div>
        ) : (
        <main className={`zc-deck-wrap ${imprimirReverso || imprimirPixel ? 'zc-print-on' : ''} ${imprimirPixel ? 'zc-print-pixel' : ''}`}>
          <div className="zc-print-bloqueo" aria-hidden="true">
            <b>Este mazo no se puede imprimir así.</b>
            <p>Usa el botón «Imprimir mazo» del Taller: ahí ves qué incluye tu cuenta. Los frentes en estilo normal son gratis; los reversos y el pixel art van con el pase de extras o el pase del mes.</p>
          </div>
          {esCelular && <button className="zc-link no-print zc-deck-ocultar" onClick={() => setVerMazoCel(false)}>Ocultar cartas</button>}
          <div className="zc-deck-head no-print">
            <h2>{ch.name}</h2>
            <span>{faltaEsp ? 'Especie por elegir' : d.sp.name} · {faltaClase ? 'clase por elegir' : `${d.cl.name} ${d.lvl}`} · {faltaEsp || faltaClase ? 0 : cards.length - hiddenCount} cartas{hiddenCount ? ` · ${hiddenCount} ocultas` : ''}{d.scoresDefault ? <b className="zc-warn"> · características por defecto: cópialas en el paso 3</b> : null}</span>
            {hiddenCount > 0 && (
              <button className="zc-link" onClick={() => setShowHidden((v) => !v)}>{showHidden ? 'Esconder ocultas' : 'Ver ocultas'}</button>
            )}
            <button className={`zc-btn zc-btn-ghost zc-flip-toggle ${verReversos ? 'is-on' : ''}`} onClick={() => setVerReversos((v) => !v)}>
              {verReversos ? 'Ver frentes' : 'Ver reversos'}
            </button>
          </div>
          <section ref={panelImpresion} className={`zc-print-panel no-print${resaltarImpresion ? ' is-resaltado' : ''}`} aria-label="Imprimir el mazo">
            <div className="zc-print-ops">
              <label className="zc-print-sel" title="Con reverso: una hoja de frentes y otra de reversos, en espejo, para imprimir a doble cara (volteo por el borde largo)">
                <span>Imprimir</span>
                <select value={imprimirReverso} onChange={(e) => setImprimirReverso(e.target.value)}>
                  <option value="">Solo frentes</option>
                  <option value="mixto">Con reverso: arte y cuadrícula{reglasTaller && !reglasTaller.reversos ? ' · con pase' : ''}</option>
                  <option value="arte">Con reverso: solo arte{reglasTaller && !reglasTaller.reversos ? ' · con pase' : ''}</option>
                  <option value="cuadricula">Con reverso: solo cuadrícula{reglasTaller && !reglasTaller.reversos ? ' · con pase' : ''}</option>
                </select>
              </label>
              <label className="zc-print-sel" title="Pixel art: esquinas rectas, marco negro y el arte en bloques, como las cartas del juego. Al elegirlo, el mazo se ve así.">
                <span>Estilo</span>
                <select value={imprimirPixel ? 'pixel' : 'normal'} onChange={(e) => setImprimirPixel(e.target.value === 'pixel')}>
                  <option value="normal">Normal</option>
                  <option value="pixel">Pixel art{reglasTaller && !reglasTaller.pixel ? ' · con pase' : ''}</option>
                </select>
              </label>
              <button type="button" className="zc-btn zc-btn-gold" onClick={imprimir}>Imprimir mazo</button>
            </div>
            {limitesImpresion && (
              <ul className="zc-print-limites">
                {limitesImpresion.visitante ? (
                  <li>Sin cuenta: frentes en estilo normal. Reversos y pixel art van con el pase de extras.</li>
                ) : limitesImpresion.todo ? (
                  <li className="is-ok">{limitesImpresion.todo}: mazos sin límite, reversos y pixel art.</li>
                ) : (<>
                  <li className="is-ok">Mazos: <b>gratis, todos los que quieras</b> (frentes en estilo normal)</li>
                  <li className="is-no">Reversos: con pase</li>
                  <li className="is-no">Pixel art: con pase</li>
                  <li className="zc-print-planes"><Link to="/taller/planes">Pase de extras S/ 10 · ver planes</Link></li>
                </>)}
              </ul>
            )}
          </section>
          {nRepetidas > 0 && (
            <div className="zc-dup-banner no-print">
              <span>
                {nRepetidas === 1 ? 'Una carta personalizada repite' : `${nRepetidas} cartas personalizadas repiten`} cartas que la página ya genera:{' '}
                <b>{(ch.customCards || []).filter((x) => repetidas[x.id]).map((x) => x.name).join(', ')}</b>.
              </span>
              <button className="zc-btn zc-btn-ghost" onClick={quitarRepetidas} onBlur={() => setConfirmRep(false)}>
                {confirmRep ? 'Clic otra vez para quitarlas' : 'Quitar repetidas'}
              </button>
            </div>
          )}
          <p className="zc-hint no-print zc-deck-tip">Toca una carta para verla en grande. Las cartas ocultas no aparecen en el modo mazo ni se imprimen.</p>
          {(faltaEsp || faltaClase) && <p className="zc-hint no-print zc-por-elegir">Tu mazo aparece cuando elijas {faltaEsp && faltaClase ? 'especie y clase' : faltaEsp ? 'la especie' : 'la clase'}.</p>}
          <div className="zc-deck">
            {(faltaEsp || faltaClase ? [] : shownCards).map((c) => (
              <div key={c.key} className={`zc-cut ${c.hidden ? 'is-hidden no-print' : ''}`}>
                <Carta card={c} art={artFor(c)} completa={completaFor(c)} pixel={imprimirPixel} reverso={verReversos} fondoReverso={fondoReverso} modoReverso={ch.reversoModo || 'mixto'} onClick={() => !c.hidden && openMazo(c.key)} />
                <button className="zc-edit no-print" onClick={() => openEdit(c)} aria-label={`Editar ${c.name}`} title="Editar texto de la carta">{c.edited ? 'Editada' : 'Editar'}</button>
                <button
                  className="zc-hide no-print"
                  onClick={() => toggleHidden(c.key)}
                  aria-label={c.hidden ? `Mostrar ${c.name}` : `Ocultar ${c.name}`}
                  title={c.hidden ? 'Mostrar en el mazo' : 'Ocultar del mazo'}
                >{c.hidden ? 'Mostrar' : 'Ocultar'}</button>
              </div>
            ))}
          </div>
          {(imprimirReverso || imprimirPixel) && (() => {
            // Hojas de 9: frentes y luego reversos con las columnas invertidas (así coinciden al voltear la hoja)
            const visibles = cards.filter((c) => !c.hidden);
            const hojas = [];
            for (let i = 0; i < visibles.length; i += 9) hojas.push(visibles.slice(i, i + 9));
            const espejo = (hoja) => [0, 1, 2].flatMap((f) => [2, 1, 0].map((col) => hoja[f * 3 + col] || null));
            const llenar = (hoja) => Array.from({ length: 9 }, (_, i) => hoja[i] || null);
            return (
              <div className="zc-print-dual" aria-hidden="true">
                {hojas.map((hoja, h) => (
                  <div key={h}>
                    <div className="zc-print-page">
                      {llenar(hoja).map((c, i) => <div key={i} className={`zc-cut ${c ? '' : 'zc-print-vacia'}`}>{c && <Carta card={c} art={artFor(c)} completa={completaFor(c)} pixel={imprimirPixel} />}</div>)}
                    </div>
                    {imprimirReverso && (
                      <div className="zc-print-page">
                        {espejo(hoja).map((c, i) => <div key={i} className={`zc-cut ${c ? '' : 'zc-print-vacia'}`}>{c && <Carta card={c} reverso fondoReverso={fondoReverso} modoReverso={imprimirReverso} />}</div>)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
          })()}
          <p className="zc-legal no-print">
            Reglas basadas en el SRD 5.2 de Wizards of the Coast, bajo licencia CC-BY-4.0. Textos resumidos para las cartas.
          </p>
        </main>
        )}
          {encuadre && (
            <Suspense fallback={null}><EditorArte
              src={encuadre.src}
              titulo={encuadre.titulo}
              alto={encuadre.alto || 320}
              onCancelar={() => setEncuadre(null)}
              onGuardar={(url) => { update((c) => ({ art: { ...c.art, [encuadre.key]: url } })); setEncuadre(null); }}
            /></Suspense>
          )}
        {/* Editor de carta y modo mazo: fuera del mazo en vivo, para que funcionen aunque en celular esté oculto */}
          {editing && (
            <div className="zc-modal no-print" role="dialog" aria-modal="true" aria-label="Editar carta" onClick={(e) => e.target === e.currentTarget && setEditing(null)}>
              <div className="zc-modal-box">
                <h4>Editar «{editing.original.name}»</h4>
                <div className="zc-modal-grid">
                  <div className="zc-modal-form">
                    <div className="zc-row">
                      <label className="zc-field"><span>Nombre</span><input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label>
                      <label className="zc-field zc-narrow"><span>Coste</span><input value={editing.cost} onChange={(e) => setEditing({ ...editing, cost: e.target.value })} /></label>
                    </div>
                    <label className="zc-field"><span>Etiqueta</span><input value={editing.tag} onChange={(e) => setEditing({ ...editing, tag: e.target.value })} /></label>
                    <label className="zc-field"><span>Texto (admite &lt;b&gt;negrita&lt;/b&gt;)</span><textarea rows="6" value={editing.desc} placeholder={editing.original.sinTexto ? 'Escribe el texto con tu libro. Mientras esté vacío, la carta muestra lo que sale de sus datos.' : ''} onChange={(e) => setEditing({ ...editing, desc: e.target.value })} /></label>
                    {editing.original.sugerencia && (
                      <div className="zc-sugerencia">
                        <p className="zc-hint"><b>Sugerencia con los datos de la carta</b> (efectos, números calculados y página). El resto de la regla está en tu libro: escríbelo con tus palabras.</p>
                        <p className="zc-sugerencia-txt" dangerouslySetInnerHTML={{ __html: editing.original.sugerenciaVista }} />
                        <button type="button" className="zc-btn" onClick={() => setEditing({ ...editing, desc: [editing.original.sugerencia, editing.desc].filter((x) => String(x || '').trim()).join('<br>') })}>Usar sugerencia</button>
                      </div>
                    )}
                    <label className="zc-field"><span>Requisitos para usarla</span><textarea rows="2" value={editing.req} onChange={(e) => setEditing({ ...editing, req: e.target.value })} /></label>
                    <div className="zc-row">
                      <label className="zc-field zc-narrow"><span>Usos limitados</span><input type="number" min="0" value={editing.usesN} placeholder="—" onChange={(e) => setEditing({ ...editing, usesN: e.target.value })} /></label>
                      <label className="zc-field"><span>Se recuperan en</span>
                        <select value={editing.usesRest} onChange={(e) => setEditing({ ...editing, usesRest: e.target.value })}>
                          <option value="DL">Descanso largo</option>
                          <option value="DC">Descanso corto</option>
                        </select>
                      </label>
                    </div>
                    <div className="zc-row">
                      <label className="zc-field"><span>Pie izquierdo</span><input value={editing.left} onChange={(e) => setEditing({ ...editing, left: e.target.value })} /></label>
                      <label className="zc-field"><span>Pie derecho</span><input value={editing.right} onChange={(e) => setEditing({ ...editing, right: e.target.value })} /></label>
                    </div>
                    <details className="zc-help">
                      <summary>Números que se recalculan solos</summary>
                      <p className="zc-hint">Los números que escribas quedan fijos. Si usas estos marcadores, cambian cuando subes de nivel o de característica:</p>
                      <ul>{PLACEHOLDERS.map(([k, v]) => <li key={k}><code>{k}</code> {v}</li>)}</ul>
                    </details>
                  </div>
                  <div className="zc-modal-preview">
                    <Carta card={{ ...editing.original, ...buildDeck({ ...ch, overrides: { ...(ch.overrides || {}), [editing.key]: { name: editing.name, cost: editing.cost, tag: editing.tag, desc: editing.desc, req: editing.req, usesN: editing.usesN, usesRest: editing.usesRest, left: editing.left, right: editing.right } } }).cards.find((x) => x.key === editing.key) }} art={artFor(editing.original)} />
                  </div>
                </div>
                <div className="zc-nav">
                  {(ch.overrides || {})[editing.key]
                    ? <button className="zc-btn zc-btn-ghost" onClick={restoreEdit}>Restaurar original</button>
                    : <span />}
                  <div className="zc-row-end">
                    <button className="zc-btn zc-btn-ghost" onClick={() => setEditing(null)}>Cancelar</button>
                    {fuenteClub(editing.original) && (
                      <button className="zc-btn" disabled={guardandoClub} title="Cambia la entrada de la biblioteca para todo el club (queda en su historial)" onClick={guardarEnClub}>
                        {guardandoClub ? 'Guardando…' : 'Guardar también en el club'}
                      </button>
                    )}
                    <button className="zc-btn zc-btn-gold" onClick={saveEdit}>Guardar solo aquí</button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {(mesaId ? !!slotMesa : mazoOpen) && (
            <Suspense fallback={mesaId ? null : <div className="zm-overlay"><CargandoCartas texto="Barajando el mazo…" /></div>}>
            <ModoMazo
              liga={ligaOn ? { faccion: faccionLiga(ch.liga?.faccion) || null } : null}
              cards={cards}
              artFor={artFor}
              completaFor={completaFor}
              startKey={mesaId ? null : mazoStart}
              onClose={mesaId ? () => {} : closeMazo}
              contenedor={mesaId ? slotMesa : null}
              cartasAparte={!!mesaId}
              contenedorCartas={mesaId ? slotCartas : null}
              contenedorGrande={mesaId ? slotGrande : null}
              enMesa={!!mesaId}
              title={ch.name}
              charId={ch.id}
              preparar={unoDL ? {
                pool: poolUno, preparados: ch.classId === 'paladin' ? [...d.preparados] : d.poolPreparar.filter((x) => !x.custom).map((x) => x.id),
                max: d.conjurosCuenta.preparados, esMago: false, soloUno: true,
              } : d.preparaEnDL ? {
                pool: d.poolPreparar,
                preparados: [...d.preparados], max: d.conjurosCuenta.preparados, esMago: ch.classId === 'mago',
                memorizar: ch.classId === 'mago' && d.lvl >= 5,
              } : null}
              onPreparar={unoDL ? prepararUno : prepararEnMesa}
              // Maestría de armas: tras un descanso largo se cambia una (bárbaro, guerrero, paladín, explorador, pícaro)
              maestrias={masteredIds(ch, d.lvl).length ? {
                elegidas: masteredIds(ch, d.lvl).map((id) => ({ id, nombre: armaNombre(id) })),
                opciones: masteryOptions(ch).map((w) => ({ id: w.id, nombre: `${w.name} (${w.mastery})` })),
              } : null}
              onMaestria={(fuera, entra) => cambiarEnMesa({ masteries: masteredIds(ch, d.lvl).map((id) => (id === fuera ? entra : id)) })}
              // Alto elfo y elfo de Lorwyn: cambian su truco del linaje tras cada descanso largo
              trucoLinaje={d.lineage?.cantripSwap ? {
                nombre: d.lineage.name,
                actual: ch.lineageCantrip || d.lineage.spells?.[0]?.[0] || 'prestidigitacion',
                opciones: SPELLS.filter((x) => enLibros(x) && x.lvl === 0 && x.cls.includes(d.lineage.cantripSwap)).map((x) => ({ id: x.id, nombre: nombreConjuro(x) })),
              } : null}
              onTrucoLinaje={(id) => cambiarEnMesa({ lineageCantrip: id })}
              baul={ch.baul || null}
              onBaul={baulEnMesa}
              diario={ch.diario || []}
              onDiario={diarioEnMesa}
              onVenderEquipo={venderEquipo}
              mochila={<Mochila ch={ch} d={d} onCambio={equipoEnMesa} />}
              aMochila={(o) => {
                // Del baúl a la mochila: con el peso anotado al guardarlo, o el del objeto del catálogo con ese nombre
                const it = itemDelBaul(o);
                const err = noCabe(cargaDe(ch, d), it.peso * it.cant);
                if (err) return err;
                const baul = ch.baul || {};
                equipoEnMesa({ baul: { ...baul, objetos: (baul.objetos || []).filter((x) => x.id !== o.id) }, mochila: { ...(ch.mochila || {}), items: [...(ch.mochila?.items || []), it] } });
                return '';
              }}
              onSubirNivel={subirNivelEnMesa}
              nube={userId && ch.cloudId && !ch.isExample ? { leer: () => leerPartida(ch.cloudId), guardar: (estado) => guardarPartida(ch.cloudId, estado) } : null}
              stats={{
                senses: [...d.senses, ...Object.entries(d.velocidades || {}).map(([m, p]) => `${m[0].toUpperCase()}${m.slice(1)} ${p} pies`), ...(d.resist.length ? [`Resistencia: ${d.resist.join(', ')}`] : []), ...(d.inmunidades?.length ? [`Inmunidad: ${d.inmunidades.join(', ')}`] : [])],
                ventajaIni: d.efObj?.ventIni || [],
                nivel: d.lvlTotal, puedeSubir: !d.multi, claseId: ch.classId, nivelesClase: d.multi ? Object.fromEntries(d.clasesMc.map((x) => [x.classId, x.level])) : { [ch.classId]: d.lvl },
                hpMax: d.hp, ac: d.ac, acMagoDelta: d.acMagoDelta, slots: d.slots, pact: d.pact,
                // Para los estados del modo mazo (Furia, Arma Sagrada, Forma Salvaje…)
                // Dados de golpe por tamaño (multiclase: se juntan los del mismo dado)
                dadosGolpe: Object.values((d.multi ? d.clasesMc.map((x) => ({ caras: x.cl.hitDie, n: x.level })) : [{ caras: d.cl.hitDie, n: d.lvl }]).reduce((m, g) => { m[g.caras] = { caras: g.caras, n: (m[g.caras]?.n || 0) + g.n }; return m; }, {})).sort((a, b) => b.caras - a.caras),
                mods: d.m, rageDmg: d.nv('barbaro') ? d.valsDe(d.nv('barbaro'), 'barbaro').rageDmg : 0, nivelDruida: d.nv('druida') || 0,
                historia: ch.historia || null,
                subclasesIds: Object.fromEntries(d.clasesMc.map((x) => [x.classId, x.sub?.id || ''])),
                // Abjurador (Salvaguarda Arcana): PG máximos de la guarda = 2 × nivel de Mago + INT
                salvaguarda: d.clasesMc.some((x) => x.classId === 'mago' && x.sub?.id === 'abjurador') ? Math.max(1, 2 * d.nv('mago') + d.m.INT) : 0,
                subtitle: `${d.sp.name} · ${d.multi ? d.clasesMc.map((x) => `${x.cl.name} ${x.level}`).join(' / ') : `${d.cl.name}${d.sub ? ' (' + d.sub.name + ')' : ''}`} · Nivel ${d.lvlTotal}${ligaOn && faccionLiga(ch.liga.faccion) ? ` · ${faccionLiga(ch.liga.faccion).name}` : ''}`,
                portrait: ch.art?.hero || null,
                especial: ch.art?.full_hero || null, // carta especial del personaje (arte completo)
                especie: d.sp.name, clase: d.multi ? d.clasesMc.map((x) => `${x.cl.name} ${x.level}`).join(' / ') : d.cl.name, subclase: d.multi ? d.clasesMc.map((x) => x.sub?.name).filter(Boolean).join(' · ') : d.sub?.name || '',
                init: d.initiative, speed: d.speed, armaduraSinComp: d.armaduraSinComp || [], objetosSinComp: (d.objetosSinComp || []).map((o) => o.id), resist: d.resist, prof: d.prof, passive: 10 + d.skillBonus('Percepción'),
                caster: !!d.caster, spellDC: d.spellDC, spellAtk: d.spellAtk, rolls, initDesglose: d.initDesglose,
                // CD de conjuros por característica (un multiclase con dos características tiene dos CD)
                cds: [...new Map((d.lanzadores || []).filter((x) => x.ab).map((x) => [x.ab, 8 + d.prof + (d.m?.[x.ab] || 0) + (d.bonoConj || 0)])).entries()].map(([ab, cd]) => ({ ab, cd })),
                reacciones: cards.filter((c) => c.reaccion && !c.hidden).map((c) => ({ key: c.key, name: c.name, cuando: c.reaccion.cuando, uses: c.uses, gratis: /gratis/i.test(c.costSub || '') })),
                // Salvaciones, habilidades y pruebas de característica para tirar d20 desde el modo mazo
                pruebas: {
                  ventajasGenerales: ventajas.general,
                  salvaciones: ABILITIES.map((a) => ({ ab: a, mod: d.m[a] + (d.saves.has(a) ? d.prof : 0) + d.bonoSalv.n, comp: d.saves.has(a),
                    ventaja: ventajas.porCar[a].auto, ventajaSi: ventajas.porCar[a].cond, desventaja: ['FUE', 'DES'].includes(a) && d.armaduraSinComp?.length ? [`${d.armaduraSinComp.join(' y ')} sin entrenamiento`] : [],
                    desglose: [[NOMBRE_CAR[a], d.m[a]], ...(d.saves.has(a) ? [['Competencia', d.prof]] : []), ...d.bonoSalv.fuentes] })),
                  // Aprendiz de Todo (bardo) también suma a las pruebas de característica pura
                  caracteristicas: ABILITIES.map((a) => ({ ab: a, mod: d.m[a] + d.jack + d.bonoGlamur(a) + (d.efObj?.prueba || []).reduce((t, x) => t + x[1], 0), desglose: [[NOMBRE_CAR[a], d.m[a]], ...(d.jack ? [['Aprendiz de Todo', d.jack]] : []), ...(d.efObj?.prueba || []), ...(d.bonoGlamur(a) ? [['Glamur de Otro Mundo (Sabiduría)', d.bonoGlamur(a)]] : [])] })),
                  habilidades: SKILLS.map(([n, ab]) => ({ name: n, ab, mod: d.skillBonus(n), desglose: d.skillDesglose(n), nivel: d.expertSkills.has(n) ? 'pericia' : d.profSkills.has(n) ? 'comp' : '',
                    // Objetos mágicos: Ventaja (Botas élficas: Sigilo), Ventaja con condición y bonos con condición (Guantes de nadar y trepar)
                    ventaja: d.efObj?.vent?.[n] || [], ventajaSi: [...(d.efObj?.ventSi?.[n] || []), ...(d.efObj?.habSi?.[n] || []).map((x) => ({ fuente: x.fuente, cuando: `+${x.n} ${x.cuando}` }))], desventaja: [...(d.desvHab?.[n] || []), ...(['FUE', 'DES'].includes(ab) && d.armaduraSinComp?.length ? [`${d.armaduraSinComp.join(' y ')} sin entrenamiento`] : [])] }))
                    .sort((x, y) => x.name.localeCompare(y.name, 'es')),
                },
              }}
            />
            </Suspense>
          )}
      </div>
      {entrarMesa !== null && (
        <Suspense fallback={null}>
          <EntrarMesa publico={publicoMesa} personaje={hayPersonajes([ch]) ? ch.name : ''} conCuenta={!!userId} codigoInicial={entrarMesa}
            personajes={store.characters.filter((c) => !c.isExample && !vacio(c) && (!c.oculto || c.id === ch.id)).map((c) => ({ id: c.id, nombre: c.name, arte: arteReal(c) }))}
            actualId={ch.id} onElegir={(id) => cambiarA(id)} onPregenerados={() => { setEntrarMesa(null); setPregenAbierta(true); }}
            onEntrar={(id) => { setEntrarMesa(null); abrirMesa(id); }} onCerrar={() => setEntrarMesa(null)} />
        </Suspense>
      )}
      {mesaId && (
        <Suspense fallback={<div className="zm-overlay"><CargandoCartas texto="Abriendo la mesa…" /></div>}>
          <MesaJuego key={mesaId} mesaId={mesaId} publico={publicoMesa} arteLocal={arteReal(ch)} onSalir={salirMesa} onMesaIa={copiaParaCampana} copiaIa={ch.campana?.mesaId || ''} onSlot={setSlotMesa} onSlotCartas={setSlotCartas} onSlotGrande={setSlotGrande} />
        </Suspense>
      )}
      {definitivo && <Suspense fallback={null}><MazoDefinitivo onCerrar={() => setDefinitivo(false)} /></Suspense>}
      {explorar && (
        <Suspense fallback={null}>
          <ExplorarOpciones tipo={explorar} ch={ch} onCerrar={() => setExplorar('')}
            club={({ especie: especiesClub, clase: clasesClub, subclase: subclasesClub, trasfondo: trasfondosClub, dote: dotesClubTodas }[explorar] || []).map((x) => ({ id: x.id, nombre: x.nombre, libro: abrevDe(x.libro) }))}
            actualClub={{ especie: ch.speciesId === 'propia' ? ch.especiePropia?.bib?.id : '', clase: ch.classId === 'propia' ? ch.clasePropia?.bib?.id : '', subclase: ch.useCustomSubclass ? ch.customSubclass?.bib?.id : '', trasfondo: !ch.backgroundId ? ch.customBg?.bib?.id : '' }[explorar] || ''}
            armarClub={(tipo, item) => {
              if (tipo === 'especie') return { speciesId: 'propia', lineage: '', especiePropia: TIPO_ESPECIE.importar(item) };
              if (tipo === 'clase') return { classId: 'propia', subclassId: '', multiclase: [], clasePropia: TIPO_CLASE.importar(item) };
              if (tipo === 'subclase') return { useCustomSubclass: true, subclassId: '', customSubclass: tipoSubclase(paraClaseSub, d.cl.name).importar(item) };
              if (tipo === 'trasfondo') {
                const n = TIPO_TRASFONDO.importar(item);
                return { backgroundId: '', customBackground: n.name || 'Trasfondo', customBg: { abilities: [0, 1, 2].map((i) => n.abilities?.[i] || ''), skills: [0, 1].map((i) => n.skills?.[i] || ''), tool: n.tool || '', feat: String(n.feat || '').startsWith('club:') ? '' : n.feat || '' } };
              }
              return { customCards: [{ ...TIPO_DOTE.importar(item), id: 'ccprueba' }] };
            }}
            onElegirClub={bloqueado || explorar === 'dote' ? null : (x) => {
              if (!x) return;
              if (explorar === 'especie') usarEspecieClub(x);
              else if (explorar === 'clase') usarClaseClub(x);
              else if (explorar === 'subclase') usarSubclaseClub(x);
              else if (explorar === 'trasfondo') { chooseBackground(''); traerDelClub(x.id, (item) => aplicarTrasfondo(TIPO_TRASFONDO.importar(item))); }
            }}
            onElegir={bloqueado || explorar === 'dote' ? null : (id, lin) => {
              if (explorar === 'especie') update({ speciesId: id, ...(lin ? { lineage: lin } : {}) });
              else if (explorar === 'clase') update({ classId: id, spells: [], subclassId: '' });
              else if (explorar === 'subclase') update({ subclassId: id, useCustomSubclass: false });
              else if (explorar === 'trasfondo') update({ backgroundId: id });
            }} />
        </Suspense>
      )}
      {subida && (!mazoOpen || subidaEnMazo) && (
        <Suspense fallback={null}><SubirNivel ch={ch} hasta={subida} update={update} sobreMazo={mazoOpen && subidaEnMazo}
          onCerrar={() => {
            setSubida(null);
            if (subidaEnMazo) {
              setSubidaEnMazo(false);
              // Ya guardado en la cuenta: se guarda solo; si no, queda en este navegador como siempre
              if (userId && ch.cloudId) saveToAccount();
            }
          }}
          onIr={(paso) => {
            setSubida(null);
            if (subidaEnMazo) { setSubidaEnMazo(false); if (userId && ch.cloudId) setEditando(true); closeMazo(); }
            setInicio(false); setStep(paso); setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50);
          }} /></Suspense>
      )}
      {pregunta && (
        <div className="zmp-dialogo" role="alertdialog" aria-modal="true" aria-label={pregunta.texto}
          onClick={(e) => { if (e.target === e.currentTarget) responder(false); }} onKeyDown={(e) => { if (e.key === 'Escape') responder(false); }}>
          <div className="zmp-dialogo-caja">
            <p>{pregunta.texto}</p>
            <div className="zmp-dialogo-pie">
              <button type="button" className="zc-btn zc-btn-ghost" onClick={() => responder(false)} autoFocus>Cancelar</button>
              <button type="button" className="zc-btn" onClick={() => responder(true)}>{pregunta.si}</button>
            </div>
          </div>
        </div>
      )}
      {armarAbierto && armarLibre && (
        <ArmarAuto ligaOn={ligaOn} quedan={armado.quedan} onCerrar={() => setArmarAbierto(false)}
          onUsar={async (nuevo) => {
            if (!armado.ilimitado) { try { await usarArmado(); } catch (e) { return e.message; } }
            editarAlCambiar.current = true;
            setStore((s) => ({ ...s, characters: [...s.characters.filter((c) => !(c.isExample && !c.dirty) && !vacio(c)), nuevo], currentId: nuevo.id }));
            setArmarAbierto(false); setStep(0); setInicio(false); setForzarEditor(true);
            setNotice(`${nuevo.name} quedó armado: revísalo paso a paso, cámbialo a tu gusto y guárdalo en tu cuenta.`);
          }}
          onPrestar={esAdmin && userId ? async (nuevo) => {
            // Admin: se guarda en la cuenta y se abre el préstamo de 7 días
            try {
              const g = await guardarMazo({ ...nuevo, isExample: false }, userId);
              const conId = { ...g, id: g.cloudId };
              setStore((s) => ({ ...s, characters: [...s.characters.filter((c) => !(c.isExample && !c.dirty) && !vacio(c)), conId], currentId: conId.id }));
              setArmarAbierto(false); setInicio(true); setPrestarDe(conId);
            } catch (e) { return 'No se pudo guardar en tu cuenta: ' + e.message; }
          } : null} />
      )}
      {prestarDe && <DialogoPrestar pj={prestarDe} onCerrar={() => setPrestarDe(null)} />}
      {pregenAbierta && (
        <Suspense fallback={null}>
          <GaleriaPregenerados ligaOn={ligaOn} mesaRookie={ligaOn && ch.liga?.mesa === 'rookies'} esAdmin={!!esAdmin}
            onCerrar={() => setPregenAbierta(false)}
            onElegir={(nuevo, nombre) => {
              setStore((s) => ({ ...s, characters: [...s.characters.filter((c) => !(c.isExample && !c.dirty) && !vacio(c)), { ...nuevo, dirty: true }], currentId: nuevo.id }));
              setPregenAbierta(false); setEditando(false); setStep(0); setInicio(false);
              setNotice(`Copiaste a ${nombre}: ya es tu personaje. Cámbialo a tu gusto y guárdalo; sus cartas están listas.`);
            }} />
        </Suspense>
      )}
      {buscarDote && (
        <Biblioteca tipo={TIPO_DOTE} modo="buscar" def={null}
          aplicar={(n) => {
            const id = `cc${Date.now()}`;
            guardarCartaClub({ ...n, id });
            update((c) => ({ feats: { ...(c.feats || {}), [buscarDote.clave]: { id: `club:${id}`, abilities: [], spell: '' } } }));
          }}
          onClose={(t) => { setBuscarDote(null); if (t) setNotice(t); }} />
      )}
    </div>
    </LibrosCtx.Provider>
  );
}
