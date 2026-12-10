import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { useState } from 'react';
import { RefreshControl } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Share } from 'react-native';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { Button } from '../../../shared/components/ui/Button';
import { DashboardHeader } from '../components/DashboardHeader';
import { BalanceCard } from '../components/BalanceCard';
import { QuickActions } from '../components/QuickActions';
import { RecentMovements } from '../components/RecentMovements';
import { useDashboard } from '../hooks/useDashboard';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
import { useUiStore } from '../../../stores/ui.store';
import { dataSource } from '../../../shared/config/env';
import { API_UNAVAILABLE_MESSAGE } from '../../../shared/services/service-error';
import { useMagnateTheme } from '../../../shared/theme';
export function DashboardPage() {
  const showDialog = useAppDialog();
  const { colors } = useMagnateTheme();
  const dashboard = useDashboard();
  const navigation = useAppNavigation();
  const notify = useUiStore((state) => state.notify);
  const [refreshing, setRefreshing] = useState(false);
  const account = dashboard.data?.cuenta;
  const action = (key: 'transfer' | 'account' | 'qr' | 'collect') => {
    if (key === 'transfer') navigation.navigate('Transfer');
    else if (key === 'account') navigation.navigate('AccountDetails');
    else
      navigation.navigate('MainTabs', {
        screen: 'QR',
        params: { mode: key === 'qr' ? 'pay' : 'collect' },
      });
  };
  const copyAlias = async () => {
    if (!account) return;
    try {
      if (await Clipboard.setStringAsync(account.alias)) notify('Alias copiado.');
      else showDialog('No se pudo copiar el alias');
    } catch {
      showDialog('No se pudo copiar el alias');
    }
  };
  const shareAlias = async () => {
    if (!account) return;
    try {
      await Share.share({ message: `Mi alias Magnate es ${account.alias}. CVU ${account.cvu}.` });
    } catch {
      showDialog('No pudimos compartir', 'Podés copiar el alias desde esta pantalla.');
    }
  };
  const refresh = async () => {
    setRefreshing(true);
    await dashboard.refetch();
    setRefreshing(false);
  };
  if (dashboard.isLoading)
    return (
      <ScreenLayout>
        <LoadingState label="Cargando tu cuenta…" />
      </ScreenLayout>
    );
  if (!dashboard.data || dashboard.error)
    return (
      <ScreenLayout>
        <ErrorNotice
          message={
            dashboard.error instanceof Error
              ? dashboard.error.message
              : 'No pudimos consultar tu cuenta.'
          }
        />
        <Button title="Reintentar" onPress={() => void dashboard.refetch()} />
      </ScreenLayout>
    );
  return (
    <ScreenLayout
      contentClassName="gap-3"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void refresh()}
          tintColor={colors.primary}
          colors={[colors.primary]}
          progressBackgroundColor={colors.card}
        />
      }
    >
      <DashboardHeader
        name={dashboard.data.cliente.nombre}
        onAlerts={() =>
          showDialog(
            'Avisos',
            dataSource === 'mock'
              ? 'No tenés avisos nuevos en esta demo.'
              : API_UNAVAILABLE_MESSAGE,
          )
        }
      />
      <BalanceCard
        account={dashboard.data.cuenta}
        onCopy={() => void copyAlias()}
        onShare={() => void shareAlias()}
      />
      <QuickActions onAction={action} />
      <RecentMovements
        rows={dashboard.data.ultimos}
        onAll={() => navigation.navigate('MainTabs', { screen: 'Movimientos' })}
        onMovement={(id) => navigation.navigate('MovementDetail', { movementId: id })}
      />
    </ScreenLayout>
  );
}
