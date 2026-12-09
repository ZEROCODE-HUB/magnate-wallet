import { Text as AppText } from '../../../shared/components/ui/Text';
import QRCode from 'react-native-qrcode-svg';
import { View } from 'react-native';
import { Card } from '../../../shared/components/ui/Card';
import { qrColors } from '../../../shared/theme';
import { dataSource } from '../../../shared/config/env';
export function OwnQrCard({ value, alias }: { value: string; alias: string }) {
  return (
    <Card className="items-center gap-4">
      <View className="rounded-2xl bg-white p-4">
        <QRCode
          value={value}
          size={190}
          color={qrColors.foreground}
          backgroundColor={qrColors.background}
        />
      </View>
      <AppText className="text-base font-bold text-foreground">{alias}</AppText>
      <AppText className="text-center text-sm text-muted">
        {dataSource === 'mock'
          ? 'QR de prueba con datos sintéticos.'
          : 'Código Magnate. La API actual no confirma interoperabilidad con otras billeteras.'}
      </AppText>
    </Card>
  );
}
