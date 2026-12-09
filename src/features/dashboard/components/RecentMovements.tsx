import { Text as AppText } from '../../../shared/components/ui/Text';

import { Card } from '../../../shared/components/ui/Card';
import { SectionTitle } from '../../../shared/components/ui/SectionTitle';
import { MovementRow } from '../../movements/components/MovementRow';
import type { Movimiento } from '../../../shared/types/domain';
export function RecentMovements({
  rows,
  onAll,
  onMovement,
}: {
  rows: Movimiento[];
  onAll: () => void;
  onMovement: (id: string) => void;
}) {
  return (
    <Card className="p-4">
      <SectionTitle
        title="Movimientos"
        action={
          <AppText onPress={onAll} className="font-semibold text-primary">
            Ver todos
          </AppText>
        }
      />
      {!rows.length ? (
        <AppText className="py-3 text-sm text-muted">Todavía no tenés movimientos.</AppText>
      ) : null}
      {rows.map((item) => (
        <MovementRow key={item.id} item={item} compact onPress={() => onMovement(item.id)} />
      ))}
    </Card>
  );
}
