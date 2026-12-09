import { Text as AppText } from '../../../shared/components/ui/Text';
import { Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { CopyableAccountField } from '../components/CopyableAccountField';
import { useAccount } from '../hooks/useAccount';
import { useUiStore } from '../../../stores/ui.store';
export function AccountDetailsPage() {
  const account = useAccount();
  const notify = useUiStore((state) => state.notify);
  const copy = async (value: string) => {
    await Clipboard.setStringAsync(value);
    notify('Dato copiado al portapapeles.');
  };
  const share = () => {
    if (account.data)
      void Share.share({
        message: `Datos para recibir dinero\nTitular: ${account.data.titular}\nAlias: ${account.data.alias}\nCVU: ${account.data.cvu}`,
      });
  };
  if (account.isLoading)
    return (
      <ScreenLayout>
        <ScreenHeader title="Datos de cuenta" />
        <LoadingState />
      </ScreenLayout>
    );
  if (!account.data)
    return (
      <ScreenLayout>
        <ScreenHeader title="Datos de cuenta" />
        <ErrorNotice message="No pudimos consultar tus datos de cuenta." />
      </ScreenLayout>
    );
  return (
    <ScreenLayout>
      <ScreenHeader title="Datos de cuenta" />
      <Card className="gap-1">
        <AppText className="text-xs text-muted">Titular</AppText>
        <AppText className="text-lg font-bold text-foreground">{account.data.titular}</AppText>
        <AppText className="text-sm text-muted">Cuenta de pago Magnate</AppText>
      </Card>
      <CopyableAccountField
        label="Alias"
        value={account.data.alias}
        onCopy={() => void copy(account.data!.alias)}
      />
      <CopyableAccountField
        label="CVU"
        value={account.data.cvu}
        onCopy={() => void copy(account.data!.cvu)}
      />
      <Card className="gap-2 bg-accentSoft">
        <AppText className="font-semibold text-info">Para ingresar dinero</AppText>
        <AppText className="text-sm leading-5 text-foreground">
          Compartí tu alias o CVU para recibir una transferencia. La acreditación y disponibilidad
          dependen del estado informado por el servicio.
        </AppText>
      </Card>
      <Button title="Compartir datos" variant="secondary" onPress={share} />
    </ScreenLayout>
  );
}
