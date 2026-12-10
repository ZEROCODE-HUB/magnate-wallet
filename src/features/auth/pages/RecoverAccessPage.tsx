import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { Text as AppText } from '../../../shared/components/ui/Text';
import { useState } from 'react';
import { Button } from '../../../shared/components/ui/Button';
import { Field } from '../../../shared/components/ui/Field';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { useRecoverAccess } from '../hooks/useAuth';
export function RecoverAccessPage() {
  const showDialog = useAppDialog();
  const [email, setEmail] = useState('');
  const recovery = useRecoverAccess();
  return (
    <ScreenLayout>
      <ScreenHeader title="Recuperar acceso" />
      <AppText className="leading-6 text-muted">
        Te enviaremos las instrucciones para recuperar el acceso asociado a tu correo.
      </AppText>
      <Field
        label="Correo electrónico"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {recovery.error ? <ErrorNotice message={recovery.error.message} /> : null}
      <Button
        title="Enviar instrucciones"
        loading={recovery.isPending}
        onPress={() =>
          recovery.mutate(email, {
            onSuccess: () =>
              showDialog(
                'Solicitud recibida',
                'Si el correo está registrado, verás las instrucciones en tu bandeja.',
              ),
          })
        }
      />
    </ScreenLayout>
  );
}
