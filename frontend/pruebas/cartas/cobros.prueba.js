// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\cobros.prueba.js
// Cobros del Taller: crear el pago, el webhook de Mercado Pago (tienda, Taller, reembolsos, suscripción) y el
// descuento de horas del modo narrativo. Todo simulado: no llama a Mercado Pago ni a Supabase.
import { crearHandlerTallerPago } from '../../api/taller-pago';
import { crearHandlerWebhook } from '../../api/mp-webhook';
import { crearHandlerDmIa } from '../../api/dm-ia';
import { sitioDe } from '../../api/_lib/mp';
import { precioTexto, horasTexto, quePuede } from '../../src/lib/tallerReglas';

const USUARIO = 'aaaaaaaa-0000-0000-0000-00000000000a';
const MESA = '11111111-1111-1111-1111-111111111111';
const MAZO = '22222222-2222-2222-2222-222222222222';

function respuestaFalsa() {
  const r = { statusCode: 200, headers: {}, cuerpo: '', json: null };
  r.status = (c) => { r.statusCode = c; return r; };
  r.json = (d) => { r.json = d; return r; };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  r.write = (t) => { r.cuerpo += t; };
  r.end = () => {};
  return r;
}

export default async function probar() {
  let total = 0;
  const problemas = [];
  const ok = (n, c) => { total += 1; if (!c) problemas.push(n); };
  const igual = (n, a, b) => { total += 1; if (JSON.stringify(a) !== JSON.stringify(b)) problemas.push(`${n}: da ${JSON.stringify(a)}, se esperaba ${JSON.stringify(b)}`); };

  // ---------- Reglas del cliente (qué está libre)
  igual('Precio en soles', [precioTexto(20), precioTexto(12.5)], ['S/ 20', 'S/ 12,50']);
  igual('Horas en texto', [horasTexto(125), horasTexto(45), horasTexto(0), horasTexto(-5)], ['2 h 05 min', '45 min', '0 min', '-5 min']);
  const libre = quePuede({ admin: false, pase_activo: false, pases: ['x'], impresos: ['a', 'b'], cupos_extra: 0, personajes_nube: 2 }, 'x');
  igual('Con pase de extras: todo para ese personaje', [libre.arte, libre.especial, libre.reversos, libre.pixel, libre.imprimir], [true, true, true, true, true]);
  const nada = quePuede({ admin: false, pase_activo: false, pases: [], impresos: ['a', 'b', 'd', 'e'], cupos_extra: 0, personajes_nube: 7 }, 'c');
  igual('Sin pase: sin extras ni cupo (7 personajes gratis), pero el mazo se imprime', [nada.arte, nada.reversos, nada.imprimir, nada.nuevoEnNube], [false, false, true, false]);
  const casi = quePuede({ admin: false, pase_activo: false, pases: [], impresos: [], cupos_extra: 0, personajes_nube: 6 }, 'c');
  igual('Sin pase: el séptimo personaje es gratis', casi.nuevoEnNube, true);
  igual('Con cupos comprados y la base del servidor', [quePuede({ personajes_nube: 9, cupos_extra: 3 }).nuevoEnNube, quePuede({ personajes_nube: 5, cupos_base: 5 }).nuevoEnNube], [true, false]);
  ok('Mazos impresos sin límite', [...'abcdefghij'].every((k) => quePuede({ pases: [], impresos: [...'abcdefghij'] }, k + 'z').imprimir));
  ok('Admin y pase del mes: todo libre', Object.values(quePuede({ admin: true }, 'z')).every(Boolean) && Object.values(quePuede({ pase_activo: true }, 'z')).every(Boolean));

  // ---------- Mundo simulado
  const env = { MP_ACCESS_TOKEN: 'mp', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_x', SITE_URL: 'zazu.test' };
  const mundo = { compras: [], pagos: {}, rpc: [], patch: [], productos: { horas2: { id: 'horas2', nombre: 'Aventura corta', tipo: 'horas', precio: 20 }, extras: { id: 'extras', nombre: 'Pase de extras', tipo: 'extras', precio: 10 }, pase_mes: { id: 'pase_mes', nombre: 'Pase del mes', tipo: 'pase', precio: 95 } }, saldo: { minutos: 30, cupos: 0 }, mazos: [{ id: MAZO, nombre: 'Zebastion' }], pases: [], prefs: [], sus: null };
  const res = (j, s = 200) => ({ ok: s < 300, status: s, text: async () => (j === undefined ? '' : JSON.stringify(j)), json: async () => j });
  const fetchFn = async (url, op = {}) => {
    const cuerpo = op.body ? JSON.parse(op.body) : {};
    if (url.endsWith('/auth/v1/user')) return op.headers.Authorization === 'Bearer bueno' ? res({ id: USUARIO, email: 'ana@x.pe' }) : res({}, 401);
    if (url.includes('/rest/v1/taller_productos')) { const id = (url.match(/id=eq\.([a-z0-9_]+)/) || [])[1]; return res(mundo.productos[id] ? [mundo.productos[id]] : []); }
    if (url.includes('/rest/v1/mazos_dnd')) return res(mundo.mazos.filter((m) => url.includes(m.id) && url.includes(USUARIO)));
    if (url.includes('/rest/v1/taller_pases')) return res(mundo.pases);
    if (url.includes('/rest/v1/taller_saldos') && op.method === 'PATCH') { mundo.patch.push({ ...cuerpo, _url: url }); return res(undefined, 204); }
    if (url.includes('/rest/v1/taller_saldos')) return res([mundo.saldo]);
    if (url.endsWith('/rest/v1/taller_compras')) { mundo.compras.push(cuerpo); return res(undefined, 201); }
    if (url.includes('/rest/v1/taller_compras?mp_payment_id=')) return res(mundo.compraRevertida ? [mundo.compraRevertida] : []);
    if (url.includes('/rest/v1/taller_compras?') && op.method === 'DELETE') { mundo.borradas = (mundo.borradas || 0) + 1; return res(undefined, 204); }
    if (url.includes('/rest/v1/taller_compras?')) return res(Array.from({ length: mundo.abiertas || 0 }, (_, i) => ({ id: i })));
    if (url.includes('/rest/v1/rpc/')) {
      const fn = url.split('/rpc/')[1];
      mundo.rpc.push([fn, cuerpo]);
      if (fn === 'marcar_pedido_pagado_mp') return res('pagado');
      if (fn === 'taller_acreditar_pago') return res('pagado');
      if (fn === 'taller_revertir_pago') return res('revertido');
      if (fn === 'taller_renovar_pase') return res('pagado');
      if (fn === 'taller_codigo_pedido') return res('ZZ-AAAA-BBBB');
      if (fn === 'taller_puede_narrar') return res(mundo.puede || { puede: false, admin: false, minutos: 0 });
      if (fn === 'taller_descontar') return res({ via: 'saldo' });
      if (fn === 'dm_ia_gasto') return res([{ hoy: 9, mes: 99, respuestas_hoy: 0 }]); // sobre los topes en dólares
      if (fn === 'dm_ia_gasto_sitio') return res(mundo.sitio ?? 1);
      if (fn === 'dm_ia_candado') return res(true);
      if (fn === 'is_admin') return res(mundo.esAdmin ?? false);
      return res(null);
    }
    if (url.startsWith('https://api.mercadopago.com/checkout/preferences')) { mundo.prefs.push(cuerpo); return res({ init_point: 'https://mp.test/pagar' }); }
    if (url.startsWith('https://api.mercadopago.com/preapproval/') && op.method === 'PUT') { mundo.sus = cuerpo; return res({ id: 'pre1', status: cuerpo.status }); }
    if (url.startsWith('https://api.mercadopago.com/preapproval/')) { const id = decodeURIComponent(url.split('/').pop()); return res({ id, status: mundo.estadoSus?.[id] || 'authorized', external_reference: `TS-${USUARIO}` }); }
    if (url.startsWith('https://api.mercadopago.com/preapproval')) { mundo.sus = cuerpo; return res({ id: 'pre1', init_point: 'https://mp.test/suscribir' }); }
    if (url.startsWith('https://api.mercadopago.com/authorized_payments/')) return res({ id: 77, preapproval_id: 'pre1', status: 'processed', transaction_amount: 95, currency_id: 'PEN', payment: { id: 4040, status: mundo.estadoPagoCobro || 'approved' } });
    if (url.startsWith('https://api.mercadopago.com/v1/payments/')) { const id = url.split('/').pop(); return res(mundo.pagos[id]); }
    if (url === 'https://ollama.com/api/usage?range=30d') return res({ range: '30d', totals: { request_count: 3, usage_usd: 0.004, input_tokens: 5000, output_tokens: 637 }, buckets: [] });
    if (url === 'https://ollama.com/api/balance') return op.headers.Authorization === 'Bearer k' ? res(mundo.balance) : res({ error: 'unauthorized' }, 401);
    // Supabase del DM IA
    if (url.includes('/rest/v1/mesas')) return res([{ id: MESA, dm_id: USUARIO, activa: true, dmIa: { activo: true } }]);
    if (url.includes('/rest/v1/dm_ia_duenos')) return res([]); // no invitado: paga con horas
    if (url.includes('/rest/v1/mesa_participantes')) return res([{ id: 'p' }]);
    if (url.includes('/rest/v1/dm_ia_uso?') && url.includes('order=created_at.desc')) return res(mundo.ultima ? [{ created_at: mundo.ultima }] : []);
    if (url.includes('/rest/v1/dm_ia_uso?')) return res([]);
    if (url.endsWith('/rest/v1/dm_ia_uso')) return res(undefined, 201);
    if (url.includes('/rest/v1/mesa_eventos')) return res({ message: 'no' }, 404);
    if (url.includes('/rest/v1/dm_ia_tramas')) return res([]);
    if (url.endsWith('/api/chat')) return { ok: true, status: 200, body: new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('{"message":{"content":"Hola."}}\n{"done":true,"prompt_eval_count":3000,"eval_count":300}\n')); c.close(); } }) };
    return res({}, 404);
  };

  // ---------- Crear el pago
  const pagar = crearHandlerTallerPago({ fetchFn, env });
  const pedir = async (body, auth = 'Bearer bueno') => { const r = respuestaFalsa(); await pagar({ method: 'POST', headers: { authorization: auth, host: 'zazu.test' }, body }, r); return r; };
  let r = await pedir({ accion: 'comprar', producto: 'horas2' }, '');
  igual('Sin sesión no se compra', r.statusCode, 401);
  r = await pedir({ accion: 'comprar', producto: 'horas2', precio: 1 });
  const compra = mundo.compras.at(-1); const pref = mundo.prefs.at(-1);
  igual('Compra: abre Mercado Pago con el precio de la base (no el del navegador)', [r.statusCode, r.json.init_point, pref.items[0].unit_price, pref.items[0].currency_id, compra.monto], [200, 'https://mp.test/pagar', 20, 'PEN', 20]);
  mundo.abiertas = 8;
  r = await pedir({ accion: 'comprar', producto: 'horas2' });
  igual('Compra: freno a muchos pagos abiertos sin terminar', r.statusCode, 429);
  mundo.abiertas = 0;
  ok('Compra: referencia TL y vuelta a la página de planes', /^TL-[A-Z0-9]{10}$/.test(pref.external_reference) && pref.external_reference === compra.referencia && pref.back_urls.success.includes(`/taller/planes?compra=${compra.referencia}`) && pref.notification_url === 'https://zazu.test/api/mp-webhook');
  r = await pedir({ accion: 'comprar', producto: 'nada' });
  igual('Producto que no existe', r.statusCode, 404);
  r = await pedir({ accion: 'comprar', producto: 'extras' });
  igual('Pase de extras sin personaje guardado', r.statusCode, 400);
  r = await pedir({ accion: 'comprar', producto: 'extras', personaje_id: '33333333-3333-3333-3333-333333333333' });
  igual('Pase de extras de un personaje ajeno', r.statusCode, 404);
  r = await pedir({ accion: 'comprar', producto: 'extras', personaje_id: MAZO });
  igual('Pase de extras: guarda el personaje', [r.statusCode, mundo.compras.at(-1).personaje_id, mundo.compras.at(-1).personaje], [200, MAZO, 'Zebastion']);
  mundo.pases = [{ personaje_id: MAZO }];
  r = await pedir({ accion: 'comprar', producto: 'extras', personaje_id: MAZO });
  igual('Pase de extras repetido', r.statusCode, 409);
  mundo.pases = [];
  mundo.saldo = { minutos: -20, cupos: 0 };
  r = await pedir({ accion: 'comprar', producto: 'pase_mes' });
  igual('Con deuda por reembolso solo se compran horas', r.statusCode, 409);
  r = await pedir({ accion: 'comprar', producto: 'horas2' });
  igual('…y las horas sí', r.statusCode, 200);
  mundo.saldo = { minutos: 30, cupos: 0 };
  r = await pedir({ accion: 'renovar', activar: true });
  igual('Renovación automática: suscripción mensual en soles', [r.statusCode, r.json.init_point, mundo.sus.auto_recurring.frequency_type, mundo.sus.auto_recurring.transaction_amount, mundo.sus.auto_recurring.currency_id, mundo.sus.external_reference], [200, 'https://mp.test/suscribir', 'months', 95, 'PEN', `TS-${USUARIO}`]);
  mundo.saldo = { preapproval_id: 'pre1', renovar: true };
  r = await pedir({ accion: 'renovar', activar: true });
  igual('Renovación: si ya se renueva sola no se crea otra suscripción', r.statusCode, 409);
  r = await pedir({ accion: 'renovar', activar: false });
  igual('Cancelar la renovación', [r.statusCode, mundo.sus.status, mundo.patch.at(-1).renovar], [200, 'cancelled', false]);

  // ---------- Webhook
  const hook = crearHandlerWebhook({ fetchFn, env });
  const aviso = async (tipo, id, extraEnv = null) => { const r2 = respuestaFalsa(); await (extraEnv ? crearHandlerWebhook({ fetchFn, env: { ...env, ...extraEnv } }) : hook)({ method: 'POST', headers: {}, query: { type: tipo, 'data.id': id }, body: {} }, r2); return r2; };
  mundo.pagos.t1 = { id: 't1', status: 'approved', external_reference: 'TL-ABC', transaction_amount: 20, currency_id: 'PEN' };
  mundo.rpc = [];
  r = await aviso('payment', 't1');
  igual('Webhook: compra del Taller aprobada', [r.json.resultado, mundo.rpc.map((x) => x[0])], ['pagado', ['taller_acreditar_pago']]);
  igual('Webhook: con la referencia y el monto de Mercado Pago', mundo.rpc[0][1], { p_referencia: 'TL-ABC', p_payment_id: 't1', p_monto: 20, p_moneda: 'PEN' });
  mundo.pagos.t2 = { id: 't2', status: 'refunded', external_reference: 'TL-ABC', transaction_amount: 20, currency_id: 'PEN' };
  mundo.rpc = [];
  r = await aviso('payment', 't2');
  igual('Webhook: reembolso del Taller se revierte', [r.json.resultado, mundo.rpc[0]], ['revertido', ['taller_revertir_pago', { p_payment_id: 't2', p_motivo: 'reembolso' }]]);
  mundo.pagos.t3 = { id: 't3', status: 'charged_back', external_reference: 'TL-ABC' };
  mundo.rpc = [];
  await aviso('payment', 't3');
  igual('Webhook: contracargo', mundo.rpc[0][1].p_motivo, 'contracargo');
  mundo.pagos.t4 = { id: 't4', status: 'pending', external_reference: 'TL-ABC' };
  mundo.rpc = [];
  r = await aviso('payment', 't4');
  igual('Webhook: pendiente no acredita', [r.json.estado, mundo.rpc.length], ['pending', 0]);
  mundo.pagos.z1 = { id: 'z1', status: 'approved', external_reference: 'ZZ-00012', transaction_amount: 120, currency_id: 'PEN' };
  mundo.rpc = [];
  r = await aviso('payment', 'z1');
  igual('Webhook: pedido de la tienda y su código de regalo', mundo.rpc.map((x) => x[0]), ['marcar_pedido_pagado_mp', 'taller_codigo_pedido']);
  mundo.pagos.z2 = { id: 'z2', status: 'refunded', external_reference: 'ZZ-00012', transaction_amount: 120, currency_id: 'PEN' };
  mundo.rpc = [];
  await aviso('payment', 'z2');
  igual('Webhook: pedido reembolsado anula su código de regalo', mundo.rpc[0], ['taller_anular_codigo_pedido', { p_order_number: 'ZZ-00012' }]);
  mundo.pagos.s1 = { id: 's1', status: 'approved', external_reference: `TS-${USUARIO}`, transaction_amount: 95 };
  mundo.rpc = [];
  r = await aviso('payment', 's1');
  igual('Webhook: el pago de la suscripción no se aplica dos veces', [r.json.ignorado, mundo.rpc.length], ['suscripción', 0]);
  mundo.rpc = [];
  r = await aviso('subscription_authorized_payment', '77');
  igual('Webhook: cobro mensual aprobado renueva el pase', mundo.rpc[0], ['taller_renovar_pase', { p_user: USUARIO, p_cobro_id: '77', p_monto: 95, p_moneda: 'PEN', p_payment_id: '4040' }]);
  mundo.patch = [];
  r = await aviso('subscription_preapproval', 'pre1');
  igual('Webhook: suscripción autorizada', [r.json.suscripcion, mundo.patch.at(-1).renovar], ['authorized', true]);
  mundo.saldo = { ...mundo.saldo, preapproval_id: 'viejo' }; mundo.sus = null;
  await aviso('subscription_preapproval', 'pre1');
  igual('Webhook: al autorizar una suscripción nueva se cancela la anterior', mundo.sus, { status: 'cancelled' });
  mundo.estadoSus = { pre9: 'cancelled' }; mundo.patch = [];
  await aviso('subscription_preapproval', 'pre9');
  ok('Webhook: el aviso de una suscripción vieja no apaga la vigente', mundo.patch.at(-1)._url.includes('preapproval_id=eq.pre9') && mundo.patch.at(-1).renovar === false);
  mundo.estadoSus = null; mundo.saldo = { ...mundo.saldo, preapproval_id: null };
  mundo.estadoPagoCobro = 'rejected'; mundo.rpc = [];
  r = await aviso('subscription_authorized_payment', '78');
  ok('Webhook: un cobro mensual con el pago rechazado no renueva', !mundo.rpc.some((x) => x[0] === 'taller_renovar_pase'));
  mundo.estadoPagoCobro = null;
  mundo.pagos.t9 = { id: 't9', status: 'refunded', external_reference: 'TL-PASE', transaction_amount: 95, currency_id: 'PEN' };
  mundo.compraRevertida = { user_id: USUARIO, producto_id: 'pase_mes' };
  mundo.saldo = { ...mundo.saldo, renovar: false, preapproval_id: 'pre5' }; mundo.sus = null;
  mundo.rpcRespuesta = 'revertido';
  await aviso('payment', 't9');
  igual('Webhook: al reembolsar un pase se cancela su suscripción en Mercado Pago', mundo.sus, { status: 'cancelled' });
  mundo.compraRevertida = null; mundo.saldo = { ...mundo.saldo, preapproval_id: null };
  mundo.pagos.s2 = { id: 's2', status: 'refunded', external_reference: `TS-${USUARIO}`, transaction_amount: 95 };
  mundo.rpc = [];
  r = await aviso('payment', 's2');
  igual('Webhook: reembolso de un cobro mensual se revierte', mundo.rpc[0], ['taller_revertir_pago', { p_payment_id: 's2', p_motivo: 'reembolso' }]);
  r = await aviso('merchant_order', '9');
  ok('Webhook: otros avisos se ignoran', r.json.ignorado === true);
  r = await aviso('payment', 't1', { VERCEL_ENV: 'production' });
  igual('Webhook: en producción sin clave de firma no acepta avisos', r.statusCode, 500);
  r = await aviso('payment', 't1', { MP_WEBHOOK_SECRET: 'secreto' });
  igual('Webhook: con clave, un aviso sin firma se rechaza', r.statusCode, 401);

  // ---------- Modo narrativo pagado con horas
  const envDm = { OLLAMA_API_KEY: 'k', SUPABASE_URL: 'https://sb.test', SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_x', DM_IA_POR_MINUTO: '9' };
  const ahora = new Date('2026-12-28T20:00:00Z');
  const dm = crearHandlerDmIa({ fetchFn, env: envDm, ahora: () => ahora });
  const pedirDm = async () => { const r3 = respuestaFalsa(); await dm({ method: 'POST', headers: { authorization: 'Bearer bueno' }, body: { mesa_id: MESA, historial: [{ role: 'user', content: 'Hola' }] } }, r3); return r3; };
  mundo.puede = { puede: false, admin: false, minutos: 0 };
  r = await pedirDm();
  igual('Sin horas: avisa que se acabó el saldo', [r.statusCode, r.json.tope], [402, 'saldo']);
  mundo.puede = { puede: true, admin: false, minutos: 100 };
  mundo.ultima = new Date(ahora.getTime() - 3 * 60000).toISOString(); mundo.rpc = [];
  r = await pedirDm();
  const desc = mundo.rpc.find((x) => x[0] === 'taller_descontar');
  igual('Con horas: responde aunque el dueño pase los topes en dólares, y descuenta 3 min', [r.statusCode, desc?.[1].p_minutos, desc?.[1].p_user], [200, 3, USUARIO]);
  mundo.ultima = new Date(ahora.getTime() - 90 * 60000).toISOString(); mundo.rpc = [];
  await pedirDm();
  igual('Tras una pausa larga, el reloj se cuenta solo hasta 10 min', mundo.rpc.find((x) => x[0] === 'taller_descontar')?.[1].p_minutos, 10);
  mundo.ultima = new Date(ahora.getTime() - 5000).toISOString(); mundo.rpc = [];
  await pedirDm();
  igual('Respuestas muy seguidas: mínimo medio minuto', mundo.rpc.find((x) => x[0] === 'taller_descontar')?.[1].p_minutos, 0.5);
  const caro = crearHandlerDmIa({ fetchFn, env: { ...envDm, DM_IA_USD_POR_HORA: '0.01' }, ahora: () => ahora });
  mundo.ultima = new Date(ahora.getTime() - 60000).toISOString(); mundo.rpc = [];
  r = respuestaFalsa(); await caro({ method: 'POST', headers: { authorization: 'Bearer bueno' }, body: { mesa_id: MESA, historial: [{ role: 'user', content: 'Hola' }] } }, r);
  ok('Uso justo: una respuesta cara descuenta más tiempo', (mundo.rpc.find((x) => x[0] === 'taller_descontar')?.[1].p_minutos || 0) > 1);
  mundo.puede = { puede: true, admin: true, minutos: 0 }; mundo.rpc = [];
  await pedirDm();
  ok('Al admin no se le descuenta nada', !mundo.rpc.some((x) => x[0] === 'taller_descontar'));
  mundo.puede = { puede: true, admin: false, minutos: 100 }; mundo.sitio = 99;
  r = await pedirDm();
  igual('Tope general del sitio', r.statusCode, 503);
  mundo.sitio = 1;

  // ---------- Saldo de Ollama en el panel de admin (forma real de GET /api/balance)
  const verSaldo = async () => { const r4 = respuestaFalsa(); await dm({ method: 'GET', headers: { authorization: 'Bearer bueno' }, query: { ollama: '1' } }, r4); return r4; };
  mundo.esAdmin = false;
  r = await verSaldo();
  igual('Saldo de Ollama: solo el admin', r.statusCode, 403);
  mundo.esAdmin = true;
  mundo.balance = { included: { balance_usd: 72.5, allowance_usd: 100, period: { from: '2026-12-01T00:00:00Z', until: '2027-01-01T00:00:00Z' } }, purchased: { balance_usd: 25 } };
  r = await verSaldo();
  igual('Saldo de Ollama: incluido + comprado', [r.json.ollama.total, r.json.ollama.incluido, r.json.ollama.tope, r.json.ollama.comprado], [97.5, 72.5, 100, 25]);
  igual('Gasto real de Ollama en 30 días', [r.json.ollama.gasto.usd, r.json.ollama.gasto.solicitudes], [0.004, 3]);
  mundo.balance = { included: { session: { remaining_percent: 80, resets_at: 'x' }, weekly: { remaining_percent: 40, resets_at: 'y' } }, purchased: { balance_usd: 0 } };
  r = await verSaldo();
  igual('Saldo de Ollama: plan anterior en porcentajes', [r.json.ollama.legado.semana, r.json.ollama.legado.sesion], [40, 80]);
  mundo.esAdmin = false;

  // ---------- Dirección del sitio para Mercado Pago
  igual('Sitio: SITE_URL manda', sitioDe({ siteUrl: 'https://zazu.pe' }, {}, { headers: { host: 'malo.com' } }), 'https://zazu.pe');
  igual('Sitio: en producción sin SITE_URL usa el dominio de Vercel, no la cabecera', sitioDe({}, { VERCEL_ENV: 'production', VERCEL_PROJECT_PRODUCTION_URL: 'zazu.vercel.app' }, { headers: { host: 'malo.com' } }), 'https://zazu.vercel.app');
  igual('Sitio: una cabecera rara no se usa', sitioDe({}, {}, { headers: { host: 'malo.com/x?y' } }), '');
  igual('Sitio: en local va con http', sitioDe({}, {}, { headers: { host: 'localhost:5173' } }), 'http://localhost:5173');

  return { nombre: 'Cobros del Taller', total, problemas };
}
