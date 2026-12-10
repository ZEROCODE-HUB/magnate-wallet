import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { Card } from '../../../shared/components/ui/Card';
import { Text } from '../../../shared/components/ui/Text';
import { useMagnateTheme } from '../../../shared/theme';
import { SecurityPreferenceRow } from './SecurityPreferenceRow';

export function AppearanceSettings() {
  const showDialog = useAppDialog();
  const { mode, saving, setMode } = useMagnateTheme();

  return (
    <Card className="px-4 py-2">
      <Text className="py-2 text-xs font-bold uppercase tracking-wide text-muted">Apariencia</Text>
      <SecurityPreferenceRow
        inline
        title="Modo oscuro"
        detail="Esta preferencia se guarda en este teléfono"
        value={mode === 'dark'}
        disabled={saving}
        onChange={(enabled) => {
          void setMode(enabled ? 'dark' : 'light').catch(() =>
            showDialog('No pudimos guardar la preferencia', 'Probá nuevamente.'),
          );
        }}
      />
    </Card>
  );
}
