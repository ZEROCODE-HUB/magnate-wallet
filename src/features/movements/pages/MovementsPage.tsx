import { Text as AppText } from '../../../shared/components/ui/Text';
import { useState } from 'react';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { ScreenTitle } from '../../../shared/components/ui/ScreenTitle';
import { Field } from '../../../shared/components/ui/Field';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { Button } from '../../../shared/components/ui/Button';
import { useMovements } from '../hooks/useMovements';
import { MovementRow } from '../components/MovementRow';
import { MovementFilters } from '../components/MovementFilters';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
export function MovementsPage() {
  const [filter, setFilter] = useState<'all' | 'in' | 'out'>('all');
  const [search, setSearch] = useState('');
  const navigation = useAppNavigation();
  const query = useMovements({
    texto: search.trim() || undefined,
    sentido: filter === 'all' ? undefined : filter === 'in' ? 'entrada' : 'salida',
  });
  const rows = query.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <ScreenLayout>
      <ScreenTitle title="Movimientos" subtitle="Revisá los ingresos y pagos de tu cuenta." />
      <Field
        label="Buscar"
        placeholder="Nombre, número o motivo"
        value={search}
        maxLength={100}
        onChangeText={setSearch}
        returnKeyType="search"
      />
      <MovementFilters value={filter} onChange={setFilter} />
      {query.isLoading ? (
        <LoadingState />
      ) : query.error ? (
        <ErrorNotice message={query.error.message} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Todavía no hay movimientos"
          description="Cuando uses tu cuenta, vas a ver acá cada operación."
        />
      ) : (
        rows.map((item) => (
          <MovementRow
            key={item.id}
            item={item}
            onPress={() => navigation.navigate('MovementDetail', { movementId: item.id })}
          />
        ))
      )}
      {query.hasNextPage ? (
        <Button
          title="Cargar más"
          variant="secondary"
          loading={query.isFetchingNextPage}
          onPress={() => void query.fetchNextPage()}
        />
      ) : null}
      {query.error ? (
        <AppText
          onPress={() => void query.refetch()}
          className="text-center font-semibold text-primary"
        >
          Intentar de nuevo
        </AppText>
      ) : null}
    </ScreenLayout>
  );
}
