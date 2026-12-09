import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppStackParamList, AuthStackParamList, RootStackParamList } from './types';
export const useRootNavigation = () =>
  useNavigation<NativeStackNavigationProp<RootStackParamList>>();
export const useAuthNavigation = () =>
  useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
export const useAppNavigation = () => useNavigation<NativeStackNavigationProp<AppStackParamList>>();
