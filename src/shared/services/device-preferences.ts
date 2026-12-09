import AsyncStorage from '@react-native-async-storage/async-storage';
const BIOMETRIC_KEY = '@magnate-mobile-new/biometric-enabled';
export const devicePreferences = {
  async biometricEnabled() {
    return (await AsyncStorage.getItem(BIOMETRIC_KEY)) === 'true';
  },
  async setBiometricEnabled(value: boolean) {
    await AsyncStorage.setItem(BIOMETRIC_KEY, String(value));
  },
};
