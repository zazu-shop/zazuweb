# Resumen del proyecto — Zazu (Taller de Objetos Arcanos)

Sitio de e-commerce con temática de fantasía/esoterismo medieval.

**Stack:** React + Vite (frontend), Node/Express (backend), Supabase Postgres (DB), deploy en Vercel.

## Cuenta / repo

- Cuenta de trabajo (Claude): hquinto@tls.edu.pe
- Remoto GitHub: organización `zazu-shop` (no cuenta personal)
- Branch: `main`, working tree limpio al momento de este resumen
- Último commit: `31f9c72 Update: MP_v3` (integración de pagos con MercadoPago)

## Estructura

- `frontend/` — SPA en React. Rutas principales: Home, Bazar (tienda), Grimorio (about), Carrito, Cuenta (login/perfil), Baúl, Favoritos, Seguimiento de pedidos, FAQ, Políticas.
- `backend/` — API Express con rutas `products`, `orders`, `contact`.
- `frontend/api/` — funciones serverless de Vercel para MercadoPago (`mp-crear-pago.js`, `mp-webhook.js`).
- `supabase/` — schema.sql + migraciones (`categorias`, `pedidos`, `admin`).

## Features notables

- **Admin panel** completo: productos, pedidos, cupones, editores, visitas, festines (`frontend/src/pages/admin/`)
- **Bitácora**: sistema tipo ficha de personaje/crónica (RPG-style), con export a PDF/imagen (`frontend/src/pages/bitacora/`, `fichaExport.js`, `dndRules.js`)
- **Festín**: sistema de pedidos/eventos con export a Excel (`Festin.jsx`, `festinService.js`, `festinExcel.js`)
- **Sorteos**: ruleta medieval, slots tipo bingo (`RuletaMedieval.jsx`, `BingoSlot.jsx`)
- Carrito, wishlist, sistema de fidelización (loyalty/stamp card), minijuegos (gato saltarín, atrapa sigilo), recibos/boletas, PWA (manifest + service worker)

## Identidad visual

- **Colores:** negro/vacío (`#0B0710`), pergamino (`#ECE3CE`), dorado (`#C9A227` / `#E8C468`), púrpura (`#4B2170` / `#7C4DBE`)
- **Tipografía:** Cinzel (títulos), Cormorant Garamond (subtítulos/citas), EB Garamond (cuerpo), JetBrains Mono (etiquetas)
- **Firma:** sigilo circular (`Sigil.jsx`) con filtro SVG de "temblor de tinta" (`SvgDefs.jsx`)
