import { Text } from '../../../shared/components/ui/Text';
import { View } from 'react-native';
import type { Movimiento } from '../../../shared/types/domain';
import { Card } from '../../../shared/components/ui/Card';
import { formatDateTime } from '../../../shared/localization/dates';
import { formatMoney } from '../../../shared/localization/money';

interface ReceiptRow {
  label: string;
  value: string;
  detail?: string;
}

export function receiptRows(item: Movimiento, alias?: string): ReceiptRow[] {
  const incoming = item.montoCentavos > 0;
  const counterpart = [
    item.contraparte.entidad,
    item.contraparte.cuentaFinal && `Cuenta …${item.contraparte.cuentaFinal}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const party = {
    label: incoming ? 'Desde' : 'Para',
    value: item.contraparte.nombre,
    detail: counterpart,
  };
  const own = { label: incoming ? 'Para' : 'Desde', value: alias || 'Tu cuenta Magnate' };
  return [
    ...(incoming ? [own, party] : [party, own]),
    { label: 'Cuándo', value: formatDateTime(item.fecha) },
    { label: 'Motivo', value: item.motivo || 'Sin especificar' },
    { label: 'Costo', value: formatMoney(item.comisionCentavos) },
    { label: 'Nº de operación', value: item.numero },
    { label: 'Nº de red', value: item.referenciaRed ?? 'No disponible' },
  ];
}

export function ReceiptDetails({ item, alias }: { item: Movimiento; alias?: string }) {
  return (
    <Card className="px-4 py-1">
      {receiptRows(item, alias).map(({ label, value, detail }, index) => (
        <View
          key={label}
          className={`flex-row items-start justify-between gap-3 py-2.5 ${index ? 'border-t border-border' : ''}`}
        >
          <Text className="w-28 text-sm text-muted">{label}</Text>
          <View className="flex-1">
            <Text selectable className="text-right text-sm font-semibold">
              {value}
            </Text>
            {detail ? <Text className="mt-0.5 text-right text-xs text-muted">{detail}</Text> : null}
          </View>
        </View>
      ))}
    </Card>
  );
}
