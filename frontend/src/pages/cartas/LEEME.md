<!-- Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\LEEME.md -->
# Generador de cartas (D&D 2024 y Trench Crusade)

Esta carpeta se reemplaza entera. `App.jsx` solo importa las dos **entradas**, que se mantienen en su lugar:

| Ruta | Página |
|---|---|
| `CartasDnd.jsx` | `/bitacora/cartas` |
| `trench/CartasTrench.jsx` | `/bitacora/cartas/trench` |

Las entradas son livianas: descargan la página real (y sus datos y estilos) solo cuando alguien entra a las cartas, no con la tienda.

## Estructura

```
cartas/
├── CartasDnd.jsx              entrada D&D (carga diferida de dnd/PaginaDnd.jsx)
├── comun/                     compartido por D&D y Trench
│   ├── componentes/           Carta, Dados, EditorArte, MisImagenes, EstadoGuardado,
│   │                          ClubCartas, CargandoCartas, Iconos
│   ├── arte/                  ilustraciones vectoriales de las cartas
│   ├── estilos/               cartas.css (índice) + 10 partes en orden
│   ├── cargaSegura.js         fuente sin bloqueo y recarga si cambió la versión publicada
│   ├── imagenes.js            subir arte: formatos, peso y reducción
│   ├── etiquetas.js           nombre en el selector de personajes / bandas
│   └── useCelular.js
├── dnd/
│   ├── PaginaDnd.jsx          la página del generador (pasos, cartas, guardado)
│   ├── datos/                 lo que casi no cambia: clases, subclases, conjuros, dotes,
│   │                          elecciones, nombres en inglés, alcance, Liga (liga.js → temporada activa)
│   ├── reglas/                cálculos: dndCalc (mazo), efectos, estados del mazo,
│   │                          ventajas en salvaciones, clase/especie propia, biblioteca
│   ├── editor/                paneles del asistente: contenido propio, efectos, rasgos,
│   │                          clase/especie/subclase propia, multiclase, Liga, libros,
│   │                          selector de puntuación, cabecera fija
│   ├── biblioteca/            biblioteca del club e importador .json
│   ├── mazo/                  modo mazo (se descarga aparte): pruebas, Concentración,
│   │                          íconos de estado, preparar conjuros, estado de la partida
│   └── exportar/              ficha PDF (se descarga al pedirla) y resumen .txt
└── trench/
    ├── CartasTrench.jsx       entrada Trench (carga diferida de PaginaTrench.jsx)
    ├── PaginaTrench.jsx, CartaTrench.jsx, ModoMazoTrench.jsx, DadosTrench.jsx
    ├── trenchCalc.js, trenchArte.js, trench.css
    └── datos/                 facciones, glosario, variantes
```

## Dónde tocar qué

- **Un texto de clase, conjuro o dote del PHB** → `dnd/datos/`.
- **Una regla o cálculo** (CA, conteo de conjuros, tiradas) → `dnd/reglas/dndCalc.js`.
- **Un estado del modo mazo** (Furia, Esquivar…) → `dnd/reglas/estadosMazo.js`.
- **El baúl** (experiencia, monedas, objetos) → datos y cuentas en `dnd/reglas/baul.js`, panel en `dnd/mazo/Baul.jsx`. Se guarda en el personaje como `baul`.
- **Reservas de clase** (puntos de hechicería y del monje, Canalizar Divinidad, Inspiración Bárdica, Forma Salvaje, dados de superioridad, Imposición de Manos) → `dnd/reglas/recursos.js`: qué carta es la reserva, qué cartas la gastan, recargan o convierten. Los espacios recuperados van en `dnd/reglas/recuperarEspacios.js`.
- **Pregenerados** → datos en `dnd/datos/pregenerados.js` (cada uno con rol, estilos para los filtros y su personaje; `ajustarANivel` lo baja a Rookie). Galería en `dnd/editor/GaleriaPregenerados.jsx`. El arte lo suben los administradores: tabla `pregenerados_arte` y carpeta `cartas/pregenerados/` (SQL en `supabase/migrations_pregenerados.sql`).
- **Libros por reglas** → `dnd/datos/libros.js` (`librosActivos`, `librosDelModo`): D&D 2024 libre trae todo marcado; la Liga solo lo permitido.
- **Estilos** → la parte que corresponda en `comun/estilos/`. No cambiar el orden de `cartas.css`.
- **Algo que comparten D&D y Trench** → `comun/`.

## Rendimiento

- La tienda ya no descarga las cartas: el archivo principal del sitio bajó de 394 KB a 124 KB (comprimido).
- El modo mazo se precarga cuando el navegador está libre; la ficha PDF se descarga al exportar.
- El estado de la partida se guarda agrupando toques seguidos, y se escribe al salir de la página.
- Las animaciones cambian solo la opacidad, y no hay ninguna si el dispositivo pide movimiento reducido.

## Temporadas de la Liga

- Todo importa de `dnd/datos/liga.js`, nunca de `ligaT3.js` directo. Ese archivo dice cuál es la temporada activa y de dónde salen sus imágenes.
- Temporada nueva: copiar `ligaT3.js` como `ligaT4.js` y cambiar sus datos; poner los retratos en `dnd/liga/imagenesT4/` con su `imagenesT4.js`; cambiar las dos líneas de `liga.js`; agregar la temporada en `temporadas.js`.
- La página de la temporada (`dnd/liga/TemporadaLiga.jsx`) y el panel del editor no se tocan: leen los datos.
- Los personajes guardan `liga.temporada`. Los de una temporada anterior muestran un aviso y un botón para pasarlos a la actual.

