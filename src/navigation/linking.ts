import type { LinkingOptions } from '@react-navigation/native';
import type { RootStackParamList } from './types';
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['magnate://'],
  config: {
    screens: {
      Onboarding: 'alta',
      AppFlow: {
        path: '',
        screens: {
          MainTabs: {
            path: '',
            screens: { Inicio: 'inicio', Movimientos: 'movimientos', QR: 'qr', Vos: 'vos' },
          },
        },
      },
    },
  },
};
