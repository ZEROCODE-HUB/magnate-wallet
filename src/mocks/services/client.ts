import type { MobileServices } from '../../shared/services/contract';
import { db, requireSignedIn, respond } from '../runtime';

export const mockClient: Pick<MobileServices, 'cliente'> = {
  cliente: {
    yo: () =>
      respond(() => {
        requireSignedIn();
        return db().client;
      }),
  },
};
