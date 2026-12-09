import * as SecureStore from 'expo-secure-store';
/** Almacenamiento nativo para credenciales que deben sobrevivir al cierre de la app. */
export const secureStorage = {
  get: (key: string) => SecureStore.getItemAsync(key),
  set: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  remove: (key: string) => SecureStore.deleteItemAsync(key),
};
