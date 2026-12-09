import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AuthStackParamList } from './types';
import { SignInPage } from '../features/auth/pages/SignInPage';
import { VerifyCodePage } from '../features/auth/pages/VerifyCodePage';
import { RecoverAccessPage } from '../features/auth/pages/RecoverAccessPage';
const Stack = createNativeStackNavigator<AuthStackParamList>();
export function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="SignIn" component={SignInPage} />
      <Stack.Screen name="VerifyCode" component={VerifyCodePage} />
      <Stack.Screen name="RecoverAccess" component={RecoverAccessPage} />
    </Stack.Navigator>
  );
}
