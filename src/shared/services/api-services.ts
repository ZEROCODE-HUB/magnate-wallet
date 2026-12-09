import { z } from 'zod';
import type { MobileServices } from './contract';
import { rpcValidated } from './rpc-client';
import { API_UNAVAILABLE_MESSAGE, ServiceError } from './service-error';
import { devicePreferences } from './device-preferences';
import { isLocalApiDemo } from '../config/env';
import {
  clienteSchema,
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
} from './api-schemas';
import type { Seguridad } from '../types/domain';
const noApi = async (): Promise<never> => {
  throw new ServiceError(API_UNAVAILABLE_MESSAGE, 'no_disponible');
};
async function apiSecurity(): Promise<Seguridad> {
  const value = await rpcValidated('seguridad', 'configuracion', seguridadSchema);
  return { ...value, biometriaActiva: await devicePreferences.biometricEnabled() };
}
const nullSchema = z.null();
const contactsSchema = z.array(contactoSchema);
const requestsSchema = z.array(pedidoSchema);
const claimsSchema = z.array(reclamoSchema);
const qrAccountSchema = z.object({ qr: z.string() });
const numberSchema = pedidoNumeroSchema;

export const apiServices: MobileServices = {
  sesion: {
    iniciar: (email, password) =>
      rpcValidated('sesion', 'iniciar', resultadoIniciarSchema, email, password),
    verificar: (code) => rpcValidated('sesion', 'verificar', sesionSchema, code),
    yo: () => rpcValidated('sesion', 'yo', z.union([sesionSchema, z.null()])),
    cerrar: () => rpcValidated('sesion', 'cerrar', nullSchema),
    recuperar: () => noApi(),
  },
  cliente: {
    yo: async () => {
      const session = await rpcValidated('sesion', 'yo', z.union([sesionSchema, z.null()]));
      if (!session) throw new ServiceError('No hay una sesión activa.', 'sin_sesion');
      return clienteSchema.parse(session.cliente);
    },
  },
  cuenta: { activa: () => rpcValidated('cuenta', 'activa', cuentaSchema) },
  inicio: { resumen: () => rpcValidated('inicio', 'resumen', resumenSchema) },
  movimientos: {
    listar: (filters, cursor) =>
      rpcValidated(
        'movimientos',
        'listar',
        paginaSchema(movimientoSchema),
        filters,
        cursor ?? null,
      ),
    detalle: (id) => rpcValidated('movimientos', 'detalle', movimientoSchema, id),
  },
  transferencias: {
    contactos: () => rpcValidated('transferencias', 'contactos', contactsSchema),
    consultarDestino: (value) =>
      rpcValidated('transferencias', 'consultarDestino', destinoSchema, value),
    agregarContacto: (data) =>
      rpcValidated('transferencias', 'agregarContacto', contactoSchema, data),
    enviar: (data) => rpcValidated('transferencias', 'enviar', movimientoSchema, data),
  },
  cobros: {
    qrDeLaCuenta: () => rpcValidated('cobros', 'qrDeLaCuenta', qrAccountSchema),
    pedidos: () => rpcValidated('cobros', 'pedidos', requestsSchema),
    crearPedido: (data) => rpcValidated('cobros', 'crearPedido', pedidoSchema, data),
    anularPedido: (id) => rpcValidated('cobros', 'anularPedido', nullSchema, id),
    recibidos: (cursor) =>
      rpcValidated('cobros', 'recibidos', paginaSchema(movimientoSchema), cursor ?? null),
    simularPago: (id) =>
      isLocalApiDemo ? rpcValidated('cobros', 'simularPago', movimientoSchema, id) : noApi(),
  },
  seguridad: {
    configuracion: apiSecurity,
    cambiarAvisos: async (active) => {
      await rpcValidated('seguridad', 'cambiarAvisos', seguridadSchema, active);
      return apiSecurity();
    },
    cambiarBiometria: async (active) => {
      await devicePreferences.setBiometricEnabled(active);
      return apiSecurity();
    },
    cerrarSesionDeDispositivo: async (id) => {
      const value = await rpcValidated(
        'seguridad',
        'cerrarSesionDeDispositivo',
        seguridadSchema,
        id,
      );
      return { ...value, biometriaActiva: await devicePreferences.biometricEnabled() };
    },
    pedirAumentoDeLimites: (data) =>
      rpcValidated('seguridad', 'pedirAumentoDeLimites', numberSchema, data),
    solicitudesDeLimite: () => noApi(),
    resolverSolicitudDeLimite: () => noApi(),
    bloquearCuenta: () => rpcValidated('seguridad', 'bloquearCuenta', cuentaSchema),
  },
  ayuda: {
    reclamos: () => rpcValidated('ayuda', 'reclamos', claimsSchema),
    reclamo: (id) => rpcValidated('ayuda', 'reclamo', reclamoSchema, id),
    crearReclamo: (data) =>
      rpcValidated('ayuda', 'crearReclamo', reclamoSchema, {
        categoria: data.categoria,
        movimientoId: data.movimientoId,
        mensaje: data.mensaje,
      }),
  },
  qr: { resolver: () => noApi(), pagar: () => noApi() },
};
