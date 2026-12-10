import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { Text as AppText } from '../../../shared/components/ui/Text';
import * as LocalAuthentication from 'expo-local-authentication';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { SecurityPreferenceRow } from '../components/SecurityPreferenceRow';
import { useSecurity, useSecurityMutation } from '../hooks/useSecurity';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
export function SecurityPage() {
  const showDialog = useAppDialog();
  const query = useSecurity();
  const mutation = useSecurityMutation();
  const setBiometric = async (value: boolean) => {
    if (
      value &&
      (!(await LocalAuthentication.hasHardwareAsync()) ||
        !(await LocalAuthentication.isEnrolledAsync()))
    ) {
      showDialog('Biometría no disponible', 'Configurá Face ID o huella en tu teléfono.');
      return;
    }
    mutation.mutate({ type: 'biometric', value });
  };
  if (query.isLoading)
    return (
      <ScreenLayout>
        <ScreenHeader title="Seguridad" />
        <LoadingState />
      </ScreenLayout>
    );
  if (!query.data)
    return (
      <ScreenLayout>
        <ScreenHeader title="Seguridad" />
        <ErrorNotice message="No pudimos consultar la configuración." />
      </ScreenLayout>
    );
  return (
    <ScreenLayout>
      <ScreenHeader title="Seguridad" />
      <AppText className="leading-5 text-muted">
        Administrá las preferencias de este dispositivo y la recepción de avisos.
      </AppText>
      <SecurityPreferenceRow
        title="Biometría del teléfono"
        detail="Usa la capacidad local del sistema para autorizar acciones en esta app."
        value={query.data.biometriaActiva}
        onChange={setBiometric}
      />
      <SecurityPreferenceRow
        title="Avisos de cuenta"
        detail="Preferencia de avisos disponible en el servicio de cliente."
        value={query.data.avisosActivos}
        onChange={(value) => mutation.mutate({ type: 'alerts', value })}
      />
      {mutation.error ? <ErrorNotice message={mutation.error.message} /> : null}
      <AppText className="text-xs leading-5 text-muted">
        La biometría verifica el dispositivo local. El backend todavía debe definir cómo se vincula
        con la autorización de transferencias.
      </AppText>
    </ScreenLayout>
  );
}
