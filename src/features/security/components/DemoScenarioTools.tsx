import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { Text as AppText } from '../../../shared/components/ui/Text';
import { Pressable, View } from 'react-native';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Card } from '../../../shared/components/ui/Card';
import { resetMocks } from '../../../mocks/reset-mocks';
import { cancelPendingMockRequests } from '../../../mocks/services';
import {
  getLimitScenario,
  getScenario,
  setLimitScenario,
  setScenario,
  type DemoScenario,
  type LimitScenario,
} from '../../../mocks/scenarios';
import { useSessionStore } from '../../../stores/session.store';
import { useUiStore } from '../../../stores/ui.store';
const options: { key: DemoScenario; label: string }[] = [
  { key: 'success', label: 'Ejecutada' },
  { key: 'pending', label: 'Pendiente' },
  { key: 'failure', label: 'Rechazada' },
  { key: 'timeout', label: 'Timeout recuperable' },
];
const limitOptions: { key: LimitScenario; label: string }[] = [
  { key: 'pending', label: 'En revisión' },
  { key: 'approved', label: 'Aprobada' },
  { key: 'rejected', label: 'Rechazada' },
];
export function DemoScenarioTools() {
  const showDialog = useAppDialog();
  const client = useQueryClient();
  const notify = useUiStore((state) => state.notify);
  const [selected, setSelected] = useState(getScenario());
  const [limitSelected, setLimitSelected] = useState(getLimitScenario());
  const reset = () =>
    showDialog('Reiniciar demo', 'Se borrarán los cambios locales y volverás al ingreso.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Reiniciar',
        style: 'destructive',
        onPress: () => {
          cancelPendingMockRequests();
          resetMocks();
          client.clear();
          useSessionStore.getState().signOut();
          notify('La demo volvió a su estado inicial.');
        },
      },
    ]);
  return (
    <Card className="gap-3">
      <AppText className="font-semibold text-foreground">Escenarios de demostración</AppText>
      <AppText className="text-xs leading-4 text-muted">
        Elegí el resultado que generarán las próximas transferencias y pagos QR.
      </AppText>
      <View className="flex-row gap-2">
        {options.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected === item.key }}
            onPress={() => {
              setScenario(item.key);
              setSelected(item.key);
              notify(`Próximas operaciones: ${item.label.toLowerCase()}.`);
            }}
            className={`flex-1 items-center rounded-lg border px-2 py-2 ${selected === item.key ? 'border-primary bg-accentSoft' : 'border-border'}`}
          >
            <AppText className="text-xs font-semibold text-foreground">{item.label}</AppText>
          </Pressable>
        ))}
      </View>
      <AppText className="text-xs text-muted">Resultado de la próxima revisión de límite</AppText>
      <View className="flex-row gap-2">
        {limitOptions.map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="radio"
            accessibilityState={{ checked: limitSelected === item.key }}
            onPress={() => {
              setLimitScenario(item.key);
              setLimitSelected(item.key);
              notify(`La próxima solicitud de límite quedará ${item.label.toLowerCase()}.`);
            }}
            className={`flex-1 items-center rounded-lg border px-2 py-2 ${limitSelected === item.key ? 'border-primary bg-accentSoft' : 'border-border'}`}
          >
            <AppText className="text-center text-xs font-semibold text-foreground">
              {item.label}
            </AppText>
          </Pressable>
        ))}
      </View>
      <Pressable accessibilityRole="button" onPress={reset} className="rounded-lg py-2">
        <AppText className="text-center text-sm font-semibold text-danger">
          Reiniciar todos los datos de prueba
        </AppText>
      </Pressable>
    </Card>
  );
}
