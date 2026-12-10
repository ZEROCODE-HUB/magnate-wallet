import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { Text } from '../../../shared/components/ui/Text';
import { Pressable, Share, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Button } from '../../../shared/components/ui/Button';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { formatMoney } from '../../../shared/localization/money';
import { useMovement } from '../hooks/useMovements';
import { ReceiptDetails, receiptRows } from '../components/ReceiptDetails';
import { ReceiptStatus, receiptTitle } from '../components/ReceiptStatus';
import { useAccount } from '../../accounts/hooks/useAccount';
import { dataSource } from '../../../shared/config/env';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/types';

const htmlEscapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => htmlEscapes[char]);

export function MovementDetailPage({
  route,
  navigation,
}: NativeStackScreenProps<AppStackParamList, 'MovementDetail'>) {
  const showDialog = useAppDialog();
  const query = useMovement(route.params.movementId);
  const account = useAccount();
  const item = query.data;
  if (!item) {
    return (
      <ScreenLayout>
        <ScreenHeader title="Comprobante" />
        {query.isLoading ? (
          <LoadingState label="Cargando comprobante…" />
        ) : (
          <>
            <ErrorNotice message={query.error?.message ?? 'No encontramos este movimiento.'} />
            <Button title="Reintentar" variant="secondary" onPress={() => void query.refetch()} />
          </>
        )}
      </ScreenLayout>
    );
  }
  const amount = formatMoney(Math.abs(item.montoCentavos));
  const title = receiptTitle(item);
  const rows = receiptRows(item, account.data?.alias);
  const share = async () => {
    try {
      const details = rows.map(
        ({ label, value, detail }) => `${label}: ${value}${detail ? ` · ${detail}` : ''}`,
      );
      await Share.share({ message: [`Magnate · ${title}`, amount, ...details].join('\n') });
    } catch {
      showDialog('No se pudo compartir el comprobante');
    }
  };
  const print = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        showDialog('No podés guardar o compartir archivos en este dispositivo');
        return;
      }
      const detail = rows
        .map(
          ({ label, value, detail }) =>
            `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}${detail ? `<br>${escapeHtml(detail)}` : ''}</td></tr>`,
        )
        .join('');
      const mockLabel = dataSource === 'mock' ? '<p>Comprobante de demostración.</p>' : '';
      const html = `<!doctype html><html lang="es"><meta charset="utf-8"><body style="font-family:Arial;padding:32px;color:#203247">
        <h1>${escapeHtml(title)}</h1><h2>${escapeHtml(amount)}</h2><table>${detail}</table>${mockLabel}</body></html>`;
      const file = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/pdf',
        UTI: 'com.adobe.pdf',
        dialogTitle: 'Guardar comprobante',
      });
    } catch {
      showDialog('No se pudo generar el comprobante en este dispositivo');
    }
  };
  return (
    <ScreenLayout contentClassName="flex-grow gap-3">
      <ScreenHeader
        close
        action={
          <Pressable
            accessibilityRole="button"
            onPress={() => void share()}
            className="min-h-11 justify-center rounded-xl border border-border bg-card px-3"
          >
            <Text className="text-sm font-semibold text-primary">Compartir</Text>
          </Pressable>
        }
      />
      <ReceiptStatus item={item} />
      <ReceiptDetails item={item} alias={account.data?.alias} />
      <View className="mt-auto gap-2 pt-2">
        <Button title="Descargar comprobante" variant="secondary" onPress={() => void print()} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hacer un reclamo"
          className="min-h-11 items-center justify-center"
          onPress={() => navigation.navigate('ClaimForm', { movementId: item.id })}
        >
          <Text className="text-sm font-semibold text-primary">
            ¿Algo no cuadra? Hacer un reclamo
          </Text>
        </Pressable>
      </View>
    </ScreenLayout>
  );
}
