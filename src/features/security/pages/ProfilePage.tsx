import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Text } from '../../../shared/components/ui/Text';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { Card } from '../../../shared/components/ui/Card';
import { Button } from '../../../shared/components/ui/Button';
import { ProfileAction } from '../components/ProfileAction';
import { MonthlyLimitCard } from '../components/MonthlyLimitCard';
import { SecurityPreferenceRow } from '../components/SecurityPreferenceRow';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { useSecurity, useSecurityMutation } from '../hooks/useSecurity';
import { useAccount } from '../../accounts/hooks/useAccount';
import { useSessionStore } from '../../../stores/session.store';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
import { useSignOut } from '../../auth/hooks/useAuth';
import { DemoScenarioTools } from '../components/DemoScenarioTools';
import { AppearanceSettings } from '../components/AppearanceSettings';
import { dataSource } from '../../../shared/config/env';

export function ProfilePage() {
  const showDialog = useAppDialog();
  const navigation = useAppNavigation();
  const security = useSecurity();
  const account = useAccount();
  const user = useSessionStore((state) => state.session?.cliente);
  const mutation = useSecurityMutation();
  const signOut = useSignOut();

  const setBiometric = async (value: boolean) => {
    if (value) {
      try {
        const available =
          (await LocalAuthentication.hasHardwareAsync()) &&
          (await LocalAuthentication.isEnrolledAsync());
        if (!available) {
          showDialog('Biometría no disponible', 'Configurá Face ID o huella en tu teléfono.');
          return;
        }
      } catch {
        showDialog('No pudimos verificar la configuración de biometría');
        return;
      }
    }
    mutation.mutate({ type: 'biometric', value });
  };

  if (security.isLoading || account.isLoading)
    return (
      <ScreenLayout>
        <LoadingState label="Cargando tu perfil…" />
      </ScreenLayout>
    );
  if (!security.data || !account.data) {
    return (
      <ScreenLayout>
        <ErrorNotice
          message={
            security.error?.message ?? account.error?.message ?? 'No pudimos cargar tu perfil.'
          }
        />
        <Button
          title="Reintentar"
          variant="secondary"
          onPress={() => {
            void security.refetch();
            void account.refetch();
          }}
        />
      </ScreenLayout>
    );
  }
  const config = security.data;
  const name = user?.nombre ?? account.data.titular;
  const devices = config.dispositivos.map((device) => device.descripcion).join(' · ');

  return (
    <ScreenLayout contentClassName="gap-3">
      <View className="min-h-14 flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-accentSoft">
          <Text className="text-lg font-bold text-primary">{name[0]?.toUpperCase()}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-lg font-bold">{name}</Text>
          <Text className={`text-xs ${user?.verificado ? 'text-success' : 'text-muted'}`}>
            {user?.verificado ? 'Identidad verificada' : 'Identidad pendiente de verificación'}
          </Text>
        </View>
      </View>
      <Card className="px-4 py-2">
        <Text className="py-2 text-xs font-bold uppercase tracking-wide text-muted">Seguridad</Text>
        <SecurityPreferenceRow
          inline
          title="Face ID o huella"
          detail={
            dataSource === 'mock'
              ? 'Autorizá pagos y transferencias'
              : 'Autorizá transferencias en este teléfono'
          }
          value={config.biometriaActiva}
          disabled={mutation.isPending}
          onChange={setBiometric}
        />
        <SecurityPreferenceRow
          inline
          title="Avisarme de cada movimiento"
          detail="Preferencia de avisos de tu cuenta"
          value={config.avisosActivos}
          disabled={mutation.isPending}
          onChange={(value) => mutation.mutate({ type: 'alerts', value })}
        />
        <ProfileAction
          label="Dispositivos"
          detail={devices || 'Todavía no hay dispositivos registrados'}
          onPress={() => navigation.navigate('Devices')}
        />
        <ProfileAction
          label="Bloquear débitos ahora"
          detail="Si perdiste el teléfono"
          danger
          onPress={() => navigation.navigate('BlockAccount')}
        />
      </Card>
      {mutation.error ? <ErrorNotice message={mutation.error.message} /> : null}
      {account.data.estado !== 'activa' ? (
        <ErrorNotice message="Tu cuenta tiene operaciones restringidas. Consultá en Ayuda y reclamos." />
      ) : null}
      <MonthlyLimitCard
        limits={account.data.limites}
        onRequest={() => navigation.navigate('Limits')}
      />
      <AppearanceSettings />
      <Card className="px-4 py-1">
        <ProfileAction
          label="Mi CVU, alias y datos"
          onPress={() => navigation.navigate('AccountDetails')}
        />
        <ProfileAction
          label="Ayuda y reclamos"
          detail="Consultá tus reclamos y sus plazos"
          onPress={() => navigation.navigate('Help')}
        />
        <ProfileAction
          label="Términos, costos y tus derechos"
          detail="Información sobre tu cuenta de pago"
          onPress={() => navigation.navigate('Terms')}
        />
        <ProfileAction
          label="Más opciones de seguridad"
          onPress={() => navigation.navigate('Security')}
        />
      </Card>
      {dataSource === 'mock' ? <DemoScenarioTools /> : null}
      <Button
        title="Cerrar sesión"
        variant="ghost"
        loading={signOut.isPending}
        onPress={() =>
          showDialog('Cerrar sesión', 'Vas a volver al ingreso.', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Salir', style: 'destructive', onPress: () => signOut.mutate() },
          ])
        }
      />
      {signOut.error ? <ErrorNotice message={signOut.error.message} /> : null}
    </ScreenLayout>
  );
}
