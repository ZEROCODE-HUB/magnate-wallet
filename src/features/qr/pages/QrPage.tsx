import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { useEffect, useRef, useState } from 'react';
import { scanFromURLAsync, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useIsFocused } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pressable, Share, View } from 'react-native';
import { ChevronRight, QrCode } from 'lucide-react-native';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { Text } from '../../../shared/components/ui/Text';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { QrPaymentSummary } from '../components/QrPaymentSummary';
import { QrScanner } from '../components/QrScanner';
import { OwnQrCard } from '../../collections/components/OwnQrCard';
import { PaymentRequestRow } from '../../collections/components/PaymentRequestRow';
import { ReceivedPayments } from '../../collections/components/ReceivedPayments';
import { useOwnQr, useCollections } from '../../collections/hooks/useCollections';
import { services } from '../../../shared/services/services';
import { queryKeys } from '../../../shared/services/query-keys';
import { useMagnateTheme } from '../../../shared/theme';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
import { useAccount } from '../../accounts/hooks/useAccount';
import { useSecurity } from '../../security/hooks/useSecurity';
import * as LocalAuthentication from 'expo-local-authentication';
import { dataSource } from '../../../shared/config/env';
import { formatMoney } from '../../../shared/localization/money';
import { createOperationId } from '../../../shared/utils/operation-id';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from '../../../navigation/types';

const demoQr = 'magnate://pagar/demo';
const mock = dataSource === 'mock';

export function QrPage({ route, navigation: tabs }: BottomTabScreenProps<MainTabParamList, 'QR'>) {
  const showDialog = useAppDialog();
  const { colors } = useMagnateTheme();
  const mode = route.params?.mode ?? 'pay';
  const focused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOn, setCameraOn] = useState(false);
  const [importing, setImporting] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const operationId = useRef<string | null>(null);
  const reading = useRef(false);
  const account = useAccount();
  const security = useSecurity();
  const ownQr = useOwnQr();
  const requests = useCollections();
  const navigation = useAppNavigation();
  const client = useQueryClient();

  const resolve = useMutation({
    mutationFn: services.qr.resolver,
    onSuccess: () => {
      operationId.current = createOperationId();
    },
    onSettled: () => {
      reading.current = false;
    },
  });
  const { mutate: read } = resolve;
  useEffect(() => {
    if (mock) read(demoQr);
  }, [read]);
  useEffect(() => {
    if (!focused || mode !== 'pay') setCameraOn(false);
  }, [focused, mode]);

  const scan = (contents: string) => {
    if (reading.current) return;
    reading.current = true;
    setCameraOn(false);
    setCameraError('');
    read(contents);
  };
  const startCamera = async () => {
    try {
      const allowed = permission?.granted || (await requestPermission()).granted;
      if (!allowed) {
        setCameraError('Permití el acceso a la cámara en los ajustes del teléfono para escanear.');
        return;
      }
      setCameraError('');
      resolve.reset();
      setCameraOn(true);
    } catch {
      setCameraError('No pudimos abrir la cámara.');
    }
  };

  const importQr = async () => {
    setCameraOn(false);
    setCameraError('');
    setImporting(true);
    try {
      const foto = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        preferredAssetRepresentationMode:
          ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
      });
      if (foto.canceled) return;
      resolve.reset();
      const resultados = await scanFromURLAsync(foto.assets[0].uri, ['qr']);
      const codigos = [...new Set(resultados.map(({ data }) => data).filter(Boolean))];
      if (codigos.length !== 1) {
        setCameraError(
          codigos.length
            ? 'Elegí una imagen con un solo código QR.'
            : 'No encontramos un código QR legible en la imagen.',
        );
        return;
      }
      scan(codigos[0]);
    } catch {
      setCameraError('No pudimos leer la imagen. Podés elegir otra o usar la cámara.');
    } finally {
      setImporting(false);
    }
  };

  const pay = useMutation({
    mutationFn: services.qr.pagar,
    onSuccess: async (value) => {
      resolve.reset();
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.dashboard }),
        client.invalidateQueries({ queryKey: queryKeys.account }),
        client.invalidateQueries({ queryKey: queryKeys.movements }),
      ]);
      navigation.navigate('MovementDetail', { movementId: value.id });
    },
  });

  const confirm = () => {
    const qr = resolve.data;
    const idempotencia = operationId.current;
    if (!qr || !idempotencia || importing || pay.isPending) return;
    showDialog('Confirmar pago de prueba', `${qr.comercio} · ${formatMoney(qr.montoCentavos)}`, [
      { text: 'Volver', style: 'cancel' },
      {
        text: 'Pagar',
        onPress: () => {
          const authorize = async () => {
            if (security.data?.biometriaActiva) {
              const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Autorizá el pago con QR',
                cancelLabel: 'Cancelar',
              });
              if (!result.success) return;
            }
            pay.mutate({
              codigo: qr.codigo,
              comercio: qr.comercio,
              montoCentavos: qr.montoCentavos,
              motivo: qr.motivo,
              idempotencia,
            });
          };
          void authorize().catch(() => setCameraError('No pudimos autorizar el pago.'));
        },
      },
    ]);
  };

  return (
    <ScreenLayout contentClassName="gap-3">
      <View className="min-h-11 flex-row items-center justify-between">
        <Text className="text-2xl font-bold">QR</Text>
        <Text className="rounded-full bg-accentSoft px-3 py-1 text-xs font-semibold text-primary">
          {mock ? 'Demostración' : 'QR de cuenta'}
        </Text>
      </View>
      <View className="flex-row gap-1 rounded-xl bg-accentSoft p-1">
        {(['pay', 'collect'] as const).map((item) => (
          <Pressable
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === item }}
            onPress={() => tabs.setParams({ mode: item })}
            className={`min-h-11 flex-1 items-center justify-center rounded-lg ${mode === item ? 'bg-card' : ''}`}
          >
            <Text className={`font-semibold ${mode === item ? 'text-primary' : 'text-muted'}`}>
              {item === 'pay' ? 'Pagar' : 'Cobrar'}
            </Text>
          </Pressable>
        ))}
      </View>
      {mode === 'pay' ? (
        <>
          <QrScanner active={cameraOn && focused} onScan={scan} />
          {resolve.data && !cameraOn ? (
            <QrPaymentSummary
              merchant={resolve.data.comercio}
              amount={resolve.data.montoCentavos}
              reason={resolve.data.motivo}
              busy={pay.isPending}
              disabled={importing || resolve.isPending}
              onPay={confirm}
            />
          ) : null}
          {resolve.error ? <ErrorNotice message={resolve.error.message} /> : null}
          {pay.error ? <ErrorNotice message={pay.error.message} /> : null}
          {cameraError ? <ErrorNotice message={cameraError} /> : null}
          <Pressable accessibilityRole="button" onPress={() => tabs.setParams({ mode: 'collect' })}>
            <Card className="flex-row items-center gap-3 bg-accentSoft p-3">
              <QrCode size={23} color={colors.primary} />
              <View className="flex-1">
                <Text className="font-semibold">Tu QR para cobrar</Text>
                <Text className="text-xs text-muted">
                  Mostrá tu código o prepará un pedido de pago.
                </Text>
              </View>
              <ChevronRight size={18} color={colors.primary} />
            </Card>
          </Pressable>
          <View className="flex-row gap-2">
            <Button
              className="flex-1 px-2"
              title={cameraOn ? 'Cerrar cámara' : 'Usar cámara'}
              variant="ghost"
              disabled={pay.isPending || importing || resolve.isPending}
              onPress={() => (cameraOn ? setCameraOn(false) : void startCamera())}
            />
            <Button
              className="flex-1 px-2"
              title="Importar QR"
              variant="ghost"
              loading={importing}
              disabled={pay.isPending || resolve.isPending}
              onPress={() => void importQr()}
            />
          </View>
          {mock ? (
            <Button
              title="Leer QR de prueba"
              variant="ghost"
              disabled={pay.isPending || importing}
              loading={resolve.isPending}
              onPress={() => scan(demoQr)}
            />
          ) : null}
        </>
      ) : (
        <>
          {ownQr.data && account.data ? (
            <>
              <OwnQrCard value={ownQr.data.qr} alias={account.data.alias} />
              <Button
                title="Compartir datos de cobro"
                variant="secondary"
                onPress={() => {
                  void Share.share({
                    message: `Magnate · ${account.data.titular}\nAlias: ${account.data.alias}\nCVU: ${account.data.cvu}`,
                  }).catch(() => showDialog('No se pudieron compartir los datos'));
                }}
              />
            </>
          ) : (
            <Card>
              <Text className="text-sm text-muted">
                {ownQr.error?.message ?? account.error?.message ?? 'Cargando tu QR…'}
              </Text>
            </Card>
          )}
          <Button
            title="Crear pedido de pago"
            onPress={() => navigation.navigate('CreatePaymentRequest')}
          />
          {requests.error ? <ErrorNotice message={requests.error.message} /> : null}
          {requests.data?.length ? (
            <View className="gap-2">
              <Text className="font-bold">Pedidos recientes</Text>
              {requests.data.map((item) => (
                <PaymentRequestRow
                  key={item.id}
                  item={item}
                  onPress={() =>
                    navigation.navigate('PaymentRequestDetail', { paymentId: item.id })
                  }
                />
              ))}
            </View>
          ) : null}
          <ReceivedPayments
            openMovement={(id) => navigation.navigate('MovementDetail', { movementId: id })}
          />
        </>
      )}
    </ScreenLayout>
  );
}
