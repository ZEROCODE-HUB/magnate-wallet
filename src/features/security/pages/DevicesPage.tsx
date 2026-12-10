import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { Text as AppText } from '../../../shared/components/ui/Text';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { View } from 'react-native';
import { Smartphone, Laptop } from 'lucide-react-native';
import { Card } from '../../../shared/components/ui/Card';
import { Button } from '../../../shared/components/ui/Button';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { useSecurity } from '../hooks/useSecurity';
import { services } from '../../../shared/services/services';
import { queryKeys } from '../../../shared/services/query-keys';
import { formatDate } from '../../../shared/localization/dates';
import { useMagnateTheme } from '../../../shared/theme';
export function DevicesPage() {
  const showDialog = useAppDialog();
  const { colors } = useMagnateTheme();
  const query = useSecurity();
  const client = useQueryClient();
  const revoke = useMutation({
    mutationFn: services.seguridad.cerrarSesionDeDispositivo,
    onSuccess: (value) => client.setQueryData(queryKeys.security, value),
  });
  if (query.isLoading)
    return (
      <ScreenLayout>
        <ScreenHeader title="Dispositivos" />
        <LoadingState />
      </ScreenLayout>
    );
  if (!query.data)
    return (
      <ScreenLayout>
        <ScreenHeader title="Dispositivos" />
        <ErrorNotice message="No pudimos cargar tus dispositivos." />
      </ScreenLayout>
    );
  return (
    <ScreenLayout>
      <ScreenHeader title="Dispositivos" />
      <AppText className="leading-5 text-muted">
        Revisá dónde está abierta tu cuenta. Cerrar una sesión no bloquea los débitos de la cuenta.
      </AppText>
      {query.data.dispositivos.map((device) => {
        const Icon = device.plataforma === 'web' ? Laptop : Smartphone;
        return (
          <Card key={device.id} className="gap-3">
            <View className="flex-row items-center gap-3">
              <Icon size={23} color={colors.primary} />
              <View className="flex-1">
                <AppText className="font-semibold text-foreground">{device.descripcion}</AppText>
                <AppText className="mt-1 text-xs text-muted">
                  Último acceso: {formatDate(device.ultimoAcceso)} ·{' '}
                  {device.pais ?? 'Ubicación no disponible'}
                </AppText>
              </View>
              <AppText
                className={`text-xs font-semibold ${device.actual ? 'text-success' : 'text-muted'}`}
              >
                {device.actual ? 'Este equipo' : 'Otro equipo'}
              </AppText>
            </View>
            {!device.actual ? (
              <Button
                title="Cerrar esta sesión"
                variant="secondary"
                loading={revoke.isPending}
                onPress={() =>
                  showDialog(
                    'Cerrar sesión del dispositivo',
                    `¿Querés cerrar la sesión de ${device.descripcion}?`,
                    [
                      { text: 'Cancelar', style: 'cancel' },
                      {
                        text: 'Cerrar sesión',
                        style: 'destructive',
                        onPress: () => revoke.mutate(device.id),
                      },
                    ],
                  )
                }
              />
            ) : null}
          </Card>
        );
      })}
      {revoke.error ? <ErrorNotice message={revoke.error.message} /> : null}
    </ScreenLayout>
  );
}
