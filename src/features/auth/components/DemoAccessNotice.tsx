import { Text as AppText } from '../../../shared/components/ui/Text';
import { View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { Card } from '../../../shared/components/ui/Card';
import { demoAccess } from '../../../mocks/access';
import { useMagnateTheme } from '../../../shared/theme';
export function DemoAccessNotice() {
  const { colors } = useMagnateTheme();
  return (
    <Card className="gap-2 border-infoBorder bg-accentSoft">
      <View className="flex-row items-center gap-2">
        <Sparkles size={17} color={colors.info} />
        <AppText className="font-semibold text-info">Entorno de demostración</AppText>
      </View>
      <AppText className="text-sm text-foreground">Correo: {demoAccess.email}</AppText>
      <AppText className="text-sm text-foreground">
        Contraseña: {demoAccess.password} · Código: {demoAccess.code}
      </AppText>
      <AppText className="text-xs text-muted">
        Los datos y operaciones de esta app son de prueba.
      </AppText>
    </Card>
  );
}
