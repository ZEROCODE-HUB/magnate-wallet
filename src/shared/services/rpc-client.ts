import { apiUrl } from '../config/env';
import { ServiceError } from './service-error';
import { useSessionStore } from '../../stores/session.store';
import { createOperationId } from '../utils/operation-id';
import { clearAuthenticatedState } from './session-cleanup';
import { z } from 'zod';

type RpcResponse<T> =
  { ok: true; valor: T } | { ok: false; error: { codigo: string; mensaje: string } };
export async function rpc<T>(domain: string, operation: string, ...args: unknown[]): Promise<T> {
  const currentSession = useSessionStore.getState();
  const expireSession = () => {
    if (useSessionStore.getState() === currentSession) clearAuthenticatedState();
  };
  if (!apiUrl)
    throw new ServiceError(
      'Configurá EXPO_PUBLIC_API_URL para conectar con el backend.',
      'no_disponible',
    );
  while (args.length > 0 && args.at(-1) === undefined) args.pop();
  let response: Response;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    response = await fetch(`${apiUrl}/api/cliente/rpc/${domain}/${operation}`, {
      method: 'POST',
      credentials: 'include',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-transaccion-id': createOperationId(),
      },
      body: JSON.stringify({ args }),
    });
  } catch (error) {
    throw new ServiceError(
      error instanceof Error && error.name === 'AbortError'
        ? 'El servidor tardó demasiado en responder. Consultá el estado antes de volver a enviar.'
        : 'No pudimos conectar con el backend. Revisá la dirección y la conexión.',
      error instanceof Error && error.name === 'AbortError' ? 'timeout' : 'red',
    );
  } finally {
    clearTimeout(timeout);
  }
  let payload: RpcResponse<T> | null = null;
  try {
    const raw: unknown = await response.json();
    const parsed = z
      .union([
        z.object({ ok: z.literal(true), valor: z.unknown() }),
        z.object({
          ok: z.literal(false),
          error: z.object({ codigo: z.string(), mensaje: z.string() }),
        }),
      ])
      .safeParse(raw);
    if (parsed.success) payload = parsed.data as RpcResponse<T>;
  } catch {
    /* El servidor puede responder sin JSON ante un error HTTP. */
  }
  if (payload?.ok) return payload.valor;
  if (payload && !payload.ok) {
    if (payload.error?.codigo === 'sin_sesion') {
      expireSession();
    }
    throw new ServiceError(
      payload.error?.mensaje || 'No pudimos completar la operación.',
      payload.error?.codigo as never,
    );
  }
  if (response.status === 401) {
    expireSession();
  }
  throw new ServiceError(
    response.status === 401
      ? 'Tu sesión venció. Ingresá otra vez.'
      : `El servidor respondió con estado ${response.status}.`,
    response.status === 401 ? 'sin_sesion' : 'error',
  );
}

export async function rpcValidated<T>(
  domain: string,
  operation: string,
  schema: z.ZodType<T>,
  ...args: unknown[]
): Promise<T> {
  const value = await rpc<unknown>(domain, operation, ...args);
  const parsed = schema.safeParse(value);
  if (!parsed.success)
    throw new ServiceError(
      'El backend respondió con datos que la app todavía no reconoce.',
      'error',
    );
  return parsed.data;
}
