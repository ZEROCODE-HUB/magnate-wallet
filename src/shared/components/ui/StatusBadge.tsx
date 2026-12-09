import { Text as AppText } from './Text';
import { View } from 'react-native';
const values: Record<string, { label: string; className: string }> = {
  pendiente: { label: 'Pendiente', className: 'bg-accentSoft text-info' },
  en_revision: { label: 'En revisión', className: 'bg-warningSoft text-warning' },
  ejecutada: { label: 'Ejecutada', className: 'bg-successSoft text-success' },
  rechazada: { label: 'Rechazada', className: 'bg-dangerSoft text-danger' },
  revertida: { label: 'Revertida', className: 'bg-neutralSoft text-muted' },
  vigente: { label: 'Vigente', className: 'bg-successSoft text-success' },
  pagado: { label: 'Pagado', className: 'bg-successSoft text-success' },
  vencido: { label: 'Vencido', className: 'bg-neutralSoft text-muted' },
  anulado: { label: 'Anulado', className: 'bg-neutralSoft text-muted' },
  ingresado: { label: 'Ingresado', className: 'bg-accentSoft text-info' },
  en_analisis: { label: 'En análisis', className: 'bg-warningSoft text-warning' },
  respondido: { label: 'Respondido', className: 'bg-successSoft text-success' },
  cerrado: { label: 'Cerrado', className: 'bg-neutralSoft text-muted' },
  activa: { label: 'Activa', className: 'bg-successSoft text-success' },
  restringida_debitos: { label: 'Débitos restringidos', className: 'bg-dangerSoft text-danger' },
  restringida_total: { label: 'Cuenta restringida', className: 'bg-dangerSoft text-danger' },
  cerrada: { label: 'Cerrada', className: 'bg-neutralSoft text-muted' },
};
export function StatusBadge({ status }: { status: string }) {
  const value = values[status] ?? { label: status, className: 'bg-neutralSoft text-muted' };
  return (
    <View className={`self-start rounded-full px-2.5 py-1 ${value.className.split(' ').at(0)}`}>
      <AppText className={`text-xs font-semibold ${value.className.split(' ').at(1)}`}>
        {value.label}
      </AppText>
    </View>
  );
}
