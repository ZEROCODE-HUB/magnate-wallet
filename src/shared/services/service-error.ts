export const API_UNAVAILABLE_MESSAGE = 'Esta operación todavía no está disponible en la API.';

export type CodigoError =
  | 'validacion'
  | 'sin_sesion'
  | 'sin_permiso'
  | 'no_encontrado'
  | 'conflicto'
  | 'saldo_insuficiente'
  | 'limite_superado'
  | 'cuenta_restringida'
  | 'destino_invalido'
  | 'red'
  | 'timeout'
  | 'no_disponible'
  | 'error';
export class ServiceError extends Error {
  constructor(
    message: string,
    readonly code: CodigoError = 'error',
  ) {
    super(message);
    this.name = 'ServiceError';
  }
}
export function errorMessage(error: unknown, fallback = 'Intentá nuevamente.') {
  return error instanceof Error ? error.message : fallback;
}
