import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import {
  contactoSchema,
  cuentaSchema,
  destinoSchema,
  movimientoSchema,
  paginaSchema,
  pedidoNumeroSchema,
  pedidoSchema,
  reclamoSchema,
  resultadoIniciarSchema,
  resumenSchema,
  seguridadSchema,
  sesionSchema,
} from '../src/shared/services/api-schemas.ts';

const [email, aliasDestino] = process.argv.slice(2);
assert(
  /^[^@\s]+@correo\.example$/.test(email ?? '') && aliasDestino,
  'Uso: npm run check:api-local -- <cuenta sintética secundaria> <alias de la cuenta principal>',
);
const password = process.env.DEMO_CONTRASENA || 'solo-desarrollo-demo-2026';

function createClient(agent) {
  const cookies = new Map();
  const send = async (operation, args) => {
    const response = await fetch(`http://127.0.0.1:3100/api/cliente/rpc/${operation}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: [...cookies.values()].join('; '),
        'User-Agent': `Magnate-Local-Smoke/${agent}`,
        'x-transaccion-id': randomUUID(),
      },
      body: JSON.stringify({ args }),
      signal: AbortSignal.timeout(15_000),
    });
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(';')[0];
      const name = pair.split('=')[0];
      if (/;\s*Max-Age=0(;|$)/i.test(cookie)) cookies.delete(name);
      else cookies.set(name, pair);
    }
    return response.json();
  };
  return {
    async call(operation, schema, ...args) {
      const payload = await send(operation, args);
      assert.equal(payload.ok, true, `${operation}: ${JSON.stringify(payload.error)}`);
      return schema.parse(payload.valor);
    },
    async reject(operation, code, ...args) {
      const payload = await send(operation, args);
      assert.equal(payload.ok, false, operation);
      assert.equal(payload.error.codigo, code, operation);
    },
  };
}

const client = createClient(randomUUID());
const second = createClient(randomUUID());
const nullableSession = sesionSchema.nullable();
assert.equal(await client.call('sesion/yo', nullableSession), null);
await client.reject('cuenta/activa', 'sin_sesion');

async function signIn(client) {
  const result = await client.call('sesion/iniciar', resultadoIniciarSchema, email, password);
  assert.equal(result.paso, 'listo', 'Usá la segunda cuenta demo, sin segundo factor.');
  assert.equal((await client.call('sesion/yo', sesionSchema)).cliente.id, result.cliente.id);
}

await signIn(client);
await signIn(second);
const account = await client.call('cuenta/activa', cuentaSchema);
assert.equal((await client.call('inicio/resumen', resumenSchema)).cuenta.id, account.id);
assert.equal(
  (await client.call('cobros/qrDeLaCuenta', z.object({ qr: z.string() }))).qr.includes(account.cvu),
  true,
);
const filters = {};
await client.call('movimientos/listar', paginaSchema(movimientoSchema), filters, null);
console.log('Acceso, cuenta, Inicio, movimientos y QR propio verificados.');

const destination = await client.call(
  'transferencias/consultarDestino',
  destinoSchema,
  aliasDestino,
);
assert.notEqual(destination.cvu, account.cvu);
const contacts = await client.call('transferencias/contactos', z.array(contactoSchema));
const contact =
  contacts.find((entry) => entry.cvu === destination.cvu) ??
  (await client.call('transferencias/agregarContacto', contactoSchema, {
    aliasOCvu: aliasDestino,
  }));
const transfer = { contactoId: contact.id, montoCentavos: 100, idempotencia: randomUUID() };
await client.reject('transferencias/enviar', 'saldo_insuficiente', {
  ...transfer,
  idempotencia: randomUUID(),
  montoCentavos: account.disponibleCentavos + 100,
});
const movement = await client.call('transferencias/enviar', movimientoSchema, transfer);
assert.equal(movement.estado, 'ejecutada');
assert.equal(
  (await client.call('transferencias/enviar', movimientoSchema, transfer)).id,
  movement.id,
);
assert.equal(
  (await client.call('movimientos/detalle', movimientoSchema, movement.id)).id,
  movement.id,
);
assert.equal(
  (await client.call('cuenta/activa', cuentaSchema)).disponibleCentavos,
  account.disponibleCentavos - transfer.montoCentavos - movement.comisionCentavos,
);
console.log('Transferencia, comprobante, rechazo e idempotencia verificados.');

const request = {
  montoCentavos: 250,
  motivo: 'Cobro sintético de prueba',
  idempotencia: randomUUID(),
};
const payable = await client.call('cobros/crearPedido', pedidoSchema, request);
assert.equal((await client.call('cobros/crearPedido', pedidoSchema, request)).id, payable.id);
const canceled = await client.call('cobros/crearPedido', pedidoSchema, {
  ...request,
  idempotencia: randomUUID(),
});
await client.call('cobros/anularPedido', z.null(), canceled.id);
const received = await client.call('cobros/simularPago', movimientoSchema, payable.id);
assert.equal(received.estado, 'ejecutada');
assert.equal(received.montoCentavos, request.montoCentavos);
const requests = await client.call('cobros/pedidos', z.array(pedidoSchema));
assert.equal(requests.find(({ id }) => id === payable.id)?.estado, 'pagado');
assert.equal(requests.find(({ id }) => id === canceled.id)?.estado, 'anulado');
const receipts = await client.call('cobros/recibidos', paginaSchema(movimientoSchema), null);
assert(receipts.items.some(({ id }) => id === received.id));
console.log('Pedidos, anulación y acreditación con el banco simulado verificados.');

const claim = await client.call('ayuda/crearReclamo', reclamoSchema, {
  categoria: 'Transferencia no acreditada',
  movimientoId: movement.id,
  mensaje: 'Prueba sintética de un reclamo vinculado a una transferencia.',
});
assert.equal(
  (await client.call('ayuda/reclamo', reclamoSchema, claim.id)).movimientoId,
  movement.id,
);
assert(
  (await client.call('ayuda/reclamos', z.array(reclamoSchema))).some(({ id }) => id === claim.id),
);

const security = await client.call('seguridad/configuracion', seguridadSchema);
const device = (await second.call('seguridad/configuracion', seguridadSchema)).dispositivos.find(
  (entry) => entry.actual,
);
assert(device);
assert.equal(
  (await client.call('seguridad/cambiarAvisos', seguridadSchema, !security.avisosActivos))
    .avisosActivos,
  !security.avisosActivos,
);
await client.call('seguridad/cambiarAvisos', seguridadSchema, security.avisosActivos);
await client.call('seguridad/pedirAumentoDeLimites', pedidoNumeroSchema, {
  ingresoMensualCentavos: 150_000_000,
});
await client.call('seguridad/cerrarSesionDeDispositivo', seguridadSchema, device.id);
assert.equal(await second.call('sesion/yo', nullableSession), null);
await second.reject('cuenta/activa', 'sin_sesion');
if (process.argv.includes('--bloquear')) {
  assert.equal(
    (await client.call('seguridad/bloquearCuenta', cuentaSchema)).estado,
    'restringida_debitos',
  );
  await client.reject('transferencias/enviar', 'cuenta_restringida', {
    ...transfer,
    idempotencia: randomUUID(),
  });
}
await client.call('sesion/cerrar', z.null());
assert.equal(await client.call('sesion/yo', nullableSession), null);
await client.reject('cuenta/activa', 'sin_sesion');
console.log('Reclamos, avisos, límites, revocación y cierre de sesión verificados.');
