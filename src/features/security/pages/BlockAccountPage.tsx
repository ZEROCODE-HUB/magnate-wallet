import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { Text as AppText } from '../../../shared/components/ui/Text';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { services } from '../../../shared/services/services';
import { queryKeys } from '../../../shared/services/query-keys';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
export function BlockAccountPage() {
  const showDialog = useAppDialog();
  const client = useQueryClient();
  const navigation = useAppNavigation();
  const block = useMutation({
    mutationFn: services.seguridad.bloquearCuenta,
    onSuccess: async (account) => {
      client.setQueryData(queryKeys.account, account);
      await client.invalidateQueries({ queryKey: queryKeys.dashboard });
      showDialog(
        'Débitos restringidos',
        'La cuenta puede seguir consultándose, pero no permitirá transferencias ni pagos salientes.',
      );
      navigation.goBack();
    },
  });
  return (
    <ScreenLayout>
      <ScreenHeader title="Bloquear débitos" />
      <Card className="gap-2 border-dangerBorder bg-dangerSoft">
        <AppText className="font-semibold text-danger">
          Esta acción restringe las operaciones salientes
        </AppText>
        <AppText className="text-sm leading-5 text-foreground">
          Vas a poder consultar los datos de cuenta y pedir ayuda. Bloquear débitos no cierra
          sesiones en otros dispositivos.
        </AppText>
      </Card>
      <AppText className="leading-5 text-muted">
        Confirmá el bloqueo únicamente si necesitás detener pagos o transferencias.
      </AppText>
      {block.error ? <ErrorNotice message={block.error.message} /> : null}
      <Button
        title="Confirmar bloqueo"
        variant="danger"
        loading={block.isPending}
        onPress={() =>
          showDialog('Restringir débitos', '¿Querés bloquear transferencias y pagos salientes?', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Bloquear débitos', style: 'destructive', onPress: () => block.mutate() },
          ])
        }
      />
      <Button title="Volver sin bloquear" variant="secondary" onPress={() => navigation.goBack()} />
    </ScreenLayout>
  );
}
