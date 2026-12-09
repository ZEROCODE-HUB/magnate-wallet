import type { MobileServices } from '../../shared/services/contract';
import { demoAccess } from '../access';
import { ServiceError } from '../../shared/services/service-error';
import { currentSession, db, respond } from '../runtime';

export const mockSession: Pick<MobileServices, 'sesion'> = {
  sesion: {
    iniciar: (email, password) =>
      respond(() => {
        if (email.trim().toLowerCase() !== db().client.email || password !== db().password)
          throw new ServiceError('El correo o la contraseña no son correctos.', 'sin_permiso');
        db().session = '2fa';
        db().twoFactorExpiresAt = Date.now() + 5 * 60_000;
        return { paso: '2fa' as const, venceEl: new Date(Date.now() + 5 * 60_000).toISOString() };
      }),
    verificar: (code) =>
      respond(() => {
        if (db().session !== '2fa')
          throw new ServiceError(
            'El código no es correcto. Para esta demo usá 123456.',
            'sin_permiso',
          );
        const expiresAt = db().twoFactorExpiresAt;
        if (expiresAt === null || Date.now() >= expiresAt) {
          db().session = 'out';
          db().twoFactorExpiresAt = null;
          throw new ServiceError('El código venció. Iniciá sesión nuevamente.', 'sin_permiso');
        }
        if (code !== demoAccess.code)
          throw new ServiceError(
            'El código no es correcto. Para esta demo usá 123456.',
            'sin_permiso',
          );
        db().session = 'in';
        db().twoFactorExpiresAt = null;
        return currentSession();
      }),
    yo: () => respond(() => (db().session === 'in' ? currentSession() : null)),
    cerrar: () =>
      respond(() => {
        db().session = 'out';
        db().twoFactorExpiresAt = null;
        return null;
      }),
    recuperar: (email) =>
      respond(() => {
        if (email.trim().toLowerCase() !== db().client.email)
          throw new ServiceError('No encontramos una cuenta con ese correo.', 'no_encontrado');
        return null;
      }),
  },
};
