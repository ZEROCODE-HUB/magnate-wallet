import { Text as AppText } from '../../../shared/components/ui/Text';
import { useRef, useState } from 'react';
import {} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { services } from '../../../shared/services/services';
import { queryKeys } from '../../../shared/services/query-keys';
import { useUiStore } from '../../../stores/ui.store';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
import { TransferReviewCard } from '../components/TransferReviewCard';
import { useSendTransfer } from '../hooks/useSendTransfer';
import { dataSource } from '../../../shared/config/env';
export function TransferReviewPage() {
  const navigation = useAppNavigation();
  const draft = useUiStore((state) => state.transferDraft);
  const clearDraft = useUiStore((state) => state.setDraft);
  const send = useSendTransfer();
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const destination = draft?.destino;
  const security = useQuery({
    queryKey: queryKeys.security,
    queryFn: services.seguridad.configuracion,
  });
  if (!draft || !destination)
    return (
      <ScreenLayout>
        <ScreenHeader title="Revisar transferencia" />
        <ErrorNotice message="No encontramos el borrador de esta transferencia. Volvé a completar los datos." />
        <Button title="Volver" variant="secondary" onPress={() => navigation.goBack()} />
      </ScreenLayout>
    );
  const submit = async () => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      if (security.data?.biometriaActiva) {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Autorizá la transferencia',
          cancelLabel: 'Cancelar',
        });
        if (!result.success) return;
      }
      let contactId = draft.contactoId;
      if (!contactId) {
        const contacts = await services.transferencias.contactos();
        const existing = contacts.find((contact) => contact.cvu === destination.cvu);
        const contact =
          existing ??
          (await services.transferencias.agregarContacto({ aliasOCvu: draft.aliasOCvu }));
        if (contact.cvu !== destination.cvu)
          throw new Error('El destino cambió. Volvé a buscarlo antes de enviar.');
        contactId = contact.id;
        clearDraft({ ...draft, contactoId: contactId });
      }
      const movement = await send.mutateAsync({
        contactoId: contactId,
        montoCentavos: draft.montoCentavos,
        motivo: draft.motivo,
        idempotencia: draft.idempotencia,
      });
      clearDraft(null);
      navigation.reset({
        index: 1,
        routes: [
          { name: 'MainTabs' },
          { name: 'MovementDetail', params: { movementId: movement.id } },
        ],
      });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'No pudimos enviar la transferencia.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };
  return (
    <ScreenLayout>
      <ScreenHeader title="Revisá los datos" />
      <AppText className="leading-5 text-muted">
        Confirmá que el destinatario, el monto y el motivo sean correctos.
      </AppText>
      <TransferReviewCard
        recipient={destination.nombre}
        entity={destination.entidad}
        alias={destination.alias ?? destination.cvu}
        amount={draft.montoCentavos}
        reason={draft.motivo}
        demo={dataSource === 'mock'}
      />
      {!draft.contactoId ? (
        <AppText className="text-sm text-muted">Es un destinatario nuevo.</AppText>
      ) : null}
      <Card className="bg-accentSoft">
        <AppText className="text-sm leading-5 text-info">
          {dataSource === 'mock'
            ? 'La confirmación actualiza solamente esta demostración local. No se envía dinero real.'
            : 'El backend procesará la operación. El costo previo no está publicado en la API actual.'}
        </AppText>
      </Card>
      {error ? <ErrorNotice message={error} /> : null}
      <Button title="Confirmar transferencia" loading={busy} onPress={() => void submit()} />
      <Button
        title="Editar datos"
        variant="secondary"
        disabled={busy}
        onPress={() => navigation.goBack()}
      />
    </ScreenLayout>
  );
}
