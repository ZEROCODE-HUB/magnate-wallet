import { View } from 'react-native';
import { MovementRow } from '../../movements/components/MovementRow';
import { Button } from '../../../shared/components/ui/Button';
import { Text } from '../../../shared/components/ui/Text';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { useReceivedPayments } from '../hooks/useCollections';

export function ReceivedPayments({ openMovement }: { openMovement: (id: string) => void }) {
  const query = useReceivedPayments();
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <View className="gap-2">
      <Text className="font-bold">Cobros recibidos</Text>
      {query.isPending ? <LoadingState label="Cargando cobros…" /> : null}
      {query.error ? (
        <>
          <ErrorNotice message={query.error.message} />
          <Button
            title="Reintentar cobros"
            variant="secondary"
            onPress={() => void query.refetch()}
          />
        </>
      ) : null}
      {query.isSuccess && !items.length ? (
        <Text className="text-sm text-muted">Todavía no recibiste cobros.</Text>
      ) : null}
      {items.map((item) => (
        <MovementRow key={item.id} item={item} onPress={() => openMovement(item.id)} />
      ))}
      {query.hasNextPage ? (
        <Button
          title="Cargar más cobros"
          variant="secondary"
          loading={query.isFetchingNextPage}
          onPress={() => void query.fetchNextPage()}
        />
      ) : null}
    </View>
  );
}
