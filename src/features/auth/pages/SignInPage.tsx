import { Text as AppText } from '../../../shared/components/ui/Text';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { z } from 'zod';
import { Button } from '../../../shared/components/ui/Button';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { Field } from '../../../shared/components/ui/Field';
import { BrandMark } from '../../../shared/components/BrandMark';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { useAuthNavigation, useRootNavigation } from '../../../navigation/useRootNavigation';
import { useSignIn } from '../hooks/useAuth';
import { DemoAccessNotice } from '../components/DemoAccessNotice';
import { signInSchema } from '../schemas/auth.schema';
import { dataSource, isLocalApiDemo } from '../../../shared/config/env';
import { demoAccess } from '../../../mocks/access';
import { useMagnateTheme } from '../../../shared/theme';
type Values = z.infer<typeof signInSchema>;
export function SignInPage() {
  const authNavigation = useAuthNavigation();
  const rootNavigation = useRootNavigation();
  const signIn = useSignIn();
  const { colors } = useMagnateTheme();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(signInSchema),
    defaultValues:
      dataSource === 'mock'
        ? { email: demoAccess.email, password: demoAccess.password }
        : { email: '', password: '' },
  });
  register('email');
  register('password');
  const submit = handleSubmit(async (data) => {
    try {
      const result = await signIn.mutateAsync(data);
      if (result.paso === '2fa') authNavigation.navigate('VerifyCode');
    } catch {
      /* El mensaje accesible se muestra desde la mutation. */
    }
  });
  return (
    <ScreenLayout contentClassName="flex-grow justify-center gap-7">
      <BrandMark />
      <View className="gap-2">
        <AppText className="text-center text-2xl font-bold text-foreground">
          Ingresá a tu cuenta
        </AppText>
        <AppText className="text-center leading-5 text-muted">
          Consultá tu saldo y gestioná tus operaciones desde Magnate.
        </AppText>
      </View>
      <View className="gap-4">
        <Field
          label="Correo electrónico"
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="nombre@correo.com"
          value={watch('email')}
          onChangeText={(value) => setValue('email', value, { shouldValidate: true })}
          error={errors.email?.message}
        />
        <View>
          <Field
            label="Contraseña"
            secureTextEntry={!passwordVisible}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Tu contraseña"
            className="pr-14"
            value={watch('password')}
            onChangeText={(value) => setValue('password', value, { shouldValidate: true })}
            error={errors.password?.message}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            accessibilityState={{ disabled: false }}
            className="absolute right-0 top-7 h-12 w-12 items-center justify-center"
            onPress={() => setPasswordVisible((visible) => !visible)}
          >
            {passwordVisible ? (
              <EyeOff size={22} color={colors.muted} />
            ) : (
              <Eye size={22} color={colors.muted} />
            )}
          </Pressable>
        </View>
        {signIn.error ? <ErrorNotice message={signIn.error.message} /> : null}
        <Button title="Continuar" loading={isSubmitting || signIn.isPending} onPress={submit} />
        <Button
          title="Olvidé mi contraseña"
          variant="ghost"
          onPress={() => authNavigation.navigate('RecoverAccess')}
        />
        <AppText className="text-center text-sm text-muted">¿Todavía no tenés cuenta?</AppText>
        <Button
          title="Abrir una cuenta"
          variant="secondary"
          onPress={() => rootNavigation.navigate('Onboarding')}
        />
      </View>
      {dataSource === 'mock' ? (
        <DemoAccessNotice />
      ) : isLocalApiDemo ? (
        <AppText className="text-center text-xs leading-4 text-muted">
          Backend local · usá una cuenta sintética de la terminal del gateway.
        </AppText>
      ) : null}
    </ScreenLayout>
  );
}
