import { uuid } from 'expo-modules-core';
import { fetch } from 'expo/fetch';
import { File as FileSystemFile } from 'expo-file-system';
import { z } from 'zod';
import { apiUrl } from '../../../shared/config/env';
import { rpcValidated } from '../../../shared/services/rpc-client';
import { secureStorage } from '../../../shared/services/secure-storage';
import { ServiceError } from '../../../shared/services/service-error';
import { estadoAltaSchema, type DatosAlta } from '../schemas/api-onboarding.schema';
import { consentimientosAltaSchema } from '../schemas/persona-fisica.schema';

const storageKey = `onboarding.${apiUrl.replace(/[^a-zA-Z0-9.-]/g, (char) => `_${char.charCodeAt(0).toString(16)}_`)}`;
const installationKey = 'onboarding.instalacion';
const maxBytes = 10 * 1024 * 1024;
const respuestaAdjunto = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), valor: estadoAltaSchema }),
  z.object({ ok: z.literal(false), error: z.object({ mensaje: z.string() }) }),
]);

export type ArchivoEvidencia = { uri: string; file?: File };
export type PasoDemoAlta =
  | 'contacto'
  | 'correo'
  | 'celular'
  | 'persona'
  | 'domicilio'
  | 'actividad'
  | 'declaraciones'
  | 'consentimiento';
export type ResultadoDemoAlta = 'completado' | 'fallido' | 'solicitado';

function randomHex() {
  const value = uuid.v4().replace(/-/g, '');
  // Excluye los dos caracteres que contienen bits de versión y variante del UUID.
  return value.slice(0, 12) + value.slice(13, 16) + value.slice(17);
}

async function prepararIntento() {
  const anterior = await secureStorage.get(storageKey);
  if (anterior) return anterior;
  const clave = (randomHex() + randomHex() + randomHex()).slice(0, 64);
  await secureStorage.set(storageKey, clave);
  return clave;
}

let instalacion: Promise<string> | undefined;
function idInstalacion() {
  instalacion ??= (async () => {
    const anterior = await secureStorage.get(installationKey);
    if (anterior) return anterior;
    const id = uuid.v4();
    await secureStorage.set(installationKey, id);
    return id;
  })().catch((error: unknown) => {
    instalacion = undefined;
    throw error;
  });
  return instalacion;
}

async function metaAlta() {
  return { instalacion: await idInstalacion(), eventoId: uuid.v4() };
}

const consultar = async (
  operacion: 'estado' | 'enviarARevision' | 'solicitarFirma',
  clave: string,
) =>
  operacion === 'estado'
    ? rpcValidated('onboarding', operacion, estadoAltaSchema, clave)
    : rpcValidated('onboarding', operacion, estadoAltaSchema, clave, await metaAlta());

async function claveGuardada() {
  const clave = await secureStorage.get(storageKey);
  if (!clave)
    throw new ServiceError(
      'No encontramos una solicitud guardada en este teléfono.',
      'no_encontrado',
    );
  return clave;
}

async function adjuntar(tipo: string, archivo: ArchivoEvidencia) {
  const clave = await claveGuardada();
  const file = archivo.file ?? new FileSystemFile(archivo.uri);
  if (file.size === 0)
    throw new ServiceError('No pudimos leer el archivo que elegiste.', 'validacion');
  if (file.size > maxBytes)
    throw new ServiceError('El archivo supera el máximo de 10 MB.', 'validacion');
  const body = await file.arrayBuffer();
  const meta = await metaAlta();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const response = await fetch(
      `${apiUrl}/api/adjuntos/onboarding/evidencia/${encodeURIComponent(tipo)}`,
      {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/octet-stream',
          'x-clave-solicitud': clave,
          'x-alta-instalacion': meta.instalacion,
          'x-alta-evento': meta.eventoId,
        },
        body,
      },
    );
    if (response.status === 413)
      throw new ServiceError('El archivo supera el tamaño permitido.', 'validacion');
    const result = respuestaAdjunto.safeParse(await response.json().catch(() => null));
    if (!result.success) throw new ServiceError('El backend no confirmó la carga del documento.');
    if (!result.data.ok) throw new ServiceError(result.data.error.mensaje);
    return result.data.valor;
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    throw new ServiceError(
      'No pudimos confirmar la carga. Actualizá el estado antes de volver a adjuntar.',
      'red',
    );
  } finally {
    clearTimeout(timeout);
  }
}

export const apiOnboardingService = {
  consentimientos: () => rpcValidated('onboarding', 'consentimientos', consentimientosAltaSchema),
  async registrarPaso(paso: PasoDemoAlta, resultado: ResultadoDemoAlta) {
    await rpcValidated(
      'onboarding',
      'registrarPasoDemo',
      z.literal(true),
      await prepararIntento(),
      {
        paso,
        resultado,
        codigo: resultado === 'fallido' ? 'validacion_formulario' : undefined,
      },
      await metaAlta(),
    );
  },
  async iniciar(datos: DatosAlta) {
    return rpcValidated(
      'onboarding',
      'iniciar',
      estadoAltaSchema,
      datos,
      await prepararIntento(),
      await metaAlta(),
    );
  },
  async estado() {
    const clave = await secureStorage.get(storageKey);
    if (!clave) return null;
    try {
      return await consultar('estado', clave);
    } catch (error) {
      if (error instanceof ServiceError && error.code === 'no_encontrado') return null;
      throw error;
    }
  },
  adjuntar,
  enviarARevision: async () => consultar('enviarARevision', await claveGuardada()),
  solicitarFirma: async () => consultar('solicitarFirma', await claveGuardada()),
  crearContrasena: async (nueva: string) =>
    rpcValidated('onboarding', 'crearContrasena', estadoAltaSchema, await claveGuardada(), nueva),
  olvidar: () => secureStorage.remove(storageKey),
};
