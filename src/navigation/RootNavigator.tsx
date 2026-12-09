import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { AuthNavigator } from './AuthNavigator';
import { AppNavigator } from './AppNavigator';
import { OnboardingNavigator } from './OnboardingNavigator';
import { services } from '../shared/services/services';
import { useSessionStore } from '../stores/session.store';
import { useMagnateTheme } from '../shared/theme';
import { dataSource } from '../shared/config/env';
import { clearAuthenticatedState } from '../shared/services/session-cleanup';
import { ScreenLayout } from '../shared/layouts/ScreenLayout';
import { ErrorNotice } from '../shared/components/feedback/ErrorNotice';
import { Button } from '../shared/components/ui/Button';
const Stack = createNativeStackNavigator<RootStackParamList>();
export function RootNavigator() {
  const { colors } = useMagnateTheme();
  const [restoring, setRestoring] = useState(true);
  const [startupError, setStartupError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const authenticated = useSessionStore((state) => state.authenticated);
  const signIn = useSessionStore((state) => state.signIn);
  useEffect(() => {
    let active = true;
    let checking = false;
    const checkSession = async (startup: boolean) => {
      if (checking) return;
      checking = true;
      const snapshot = useSessionStore.getState();
      try {
        const session = await services.sesion.yo();
        if (!active || useSessionStore.getState() !== snapshot) return;
        if (!session && snapshot.authenticated) clearAuthenticatedState();
        else if (session && !snapshot.authenticated) signIn(session);
      } catch (error) {
        if (active && startup)
          setStartupError(
            error instanceof Error ? error.message : 'No pudimos consultar tu sesión.',
          );
      } finally {
        checking = false;
        if (active && startup) setRestoring(false);
      }
    };
    void checkSession(true);
    const subscription = AppState.addEventListener('change', (state) => {
      if (dataSource === 'api' && state === 'active' && useSessionStore.getState().authenticated)
        void checkSession(false);
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, [attempt, signIn]);
  if (restoring)
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  if (startupError)
    return (
      <ScreenLayout contentClassName="flex-grow justify-center">
        <ErrorNotice message={startupError} />
        <Button
          title="Reintentar conexión"
          onPress={() => {
            setStartupError(null);
            setRestoring(true);
            setAttempt((value) => value + 1);
          }}
        />
      </ScreenLayout>
    );
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      key={authenticated ? 'authenticated' : 'guest'}
    >
      {authenticated ? (
        <Stack.Screen name="AppFlow" component={AppNavigator} />
      ) : (
        <>
          <Stack.Screen name="AuthFlow" component={AuthNavigator} />
          <Stack.Screen
            name="Onboarding"
            component={OnboardingNavigator}
            options={{ gestureEnabled: false }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
