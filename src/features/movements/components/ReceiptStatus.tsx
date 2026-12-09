import { Check, Clock3, RotateCcw, X } from 'lucide-react-native';
import { View } from 'react-native';
import { Text } from '../../../shared/components/ui/Text';
import { formatMoney } from '../../../shared/localization/money';
import { useMagnateTheme } from '../../../shared/theme';
import type { Movimiento } from '../../../shared/types/domain';

export function receiptTitle(item: Movimiento) {
  if (item.estado === 'rechazada') return 'Operación rechazada';
  if (item.estado === 'revertida') return 'Operación revertida';
  if (item.estado === 'en_revision') return 'Operación en revisión';
  if (item.estado === 'programada') return 'Operación programada';
  if (item.estado === 'pendiente') return 'Operación pendiente';
  if (item.tipo === 'pago_qr') return 'Pago confirmado';
  if (item.tipo === 'cobro_qr') return 'Cobro recibido';
  if (item.tipo.startsWith('transferencia'))
    return item.montoCentavos > 0 ? 'Transferencia recibida' : 'Transferencia enviada';
  return 'Operación confirmada';
}

export function ReceiptStatus({ item }: { item: Movimiento }) {
  const { colors } = useMagnateTheme();
  const success = item.estado === 'ejecutada';
  const rejected = item.estado === 'rechazada';
  const Icon = success ? Check : rejected ? X : item.estado === 'revertida' ? RotateCcw : Clock3;
  const iconColor = success ? colors.success : rejected ? colors.danger : colors.primary;
  return (
    <View className="items-center gap-2 py-3">
      <View
        className={`mb-2 h-14 w-14 items-center justify-center rounded-full ${success ? 'bg-successStrong' : rejected ? 'bg-dangerStrong' : 'bg-accentSoft'}`}
      >
        <Icon size={28} color={iconColor} />
      </View>
      <Text className="text-center text-xl font-bold">{receiptTitle(item)}</Text>
      <Text className="text-center text-sm text-muted">
        {item.motivoRechazo || item.contraparte.nombre}
      </Text>
      <Text className="mt-1 text-center text-3xl font-bold">
        {formatMoney(Math.abs(item.montoCentavos))}
      </Text>
    </View>
  );
}
