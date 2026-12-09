import { Text as AppText } from '../../../shared/components/ui/Text';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../../shared/components/ui/Button';
import { Field } from '../../../shared/components/ui/Field';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { useVerifyCode } from '../hooks/useAuth';
import { useAuthNavigation } from '../../../navigation/useRootNavigation';
import { dataSource } from '../../../shared/config/env';
export function VerifyCodePage() {
  const [code, setCode] = useState('');
  const verify = useVerifyCode();
  const navigation = useAuthNavigation();
  return (
    <ScreenLayout contentClassName="flex-grow justify-center">
      <ScreenHeader title="Verificá tu ingreso" />
      <View className="gap-4">
        <AppText className="leading-6 text-muted">
          Ingresá el código de seis dígitos para completar el acceso.
        </AppText>
        <Field
          label="Código de verificación"
          keyboardType="number-pad"
          maxLength={6}
          value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, ''))}
          placeholder="000000"
        />
        {dataSource === 'mock' ? (
          <AppText className="text-xs text-muted">Código de prueba: 123456</AppText>
        ) : (
          <AppText className="text-xs text-muted">
            Usá el código vigente de tu autenticador.
          </AppText>
        )}
        {verify.error ? <ErrorNotice message={verify.error.message} /> : null}
        <Button
          title="Verificar"
          loading={verify.isPending}
          disabled={code.length !== 6}
          onPress={() => verify.mutate(code)}
        />
        <Button title="Volver al ingreso" variant="ghost" onPress={() => navigation.goBack()} />
      </View>
    </ScreenLayout>
  );
}
