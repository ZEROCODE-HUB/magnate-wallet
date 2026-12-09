import { Text as AppText } from '../../../shared/components/ui/Text';
import { BadgeCheck, UserRound } from 'lucide-react-native';
import { View } from 'react-native';
import { Card } from '../../../shared/components/ui/Card';
import { useMagnateTheme } from '../../../shared/theme';
import type { DestinoConsultado } from '../../../shared/types/domain';
export function RecipientSummary({ target }: { target: DestinoConsultado }) {
  const { colors } = useMagnateTheme();
  return (
    <Card className="flex-row items-center gap-3">
      <View className="h-12 w-12 items-center justify-center rounded-full bg-accentSoft">
        <UserRound size={22} color={colors.primary} />
      </View>
      <View className="flex-1">
        <AppText className="font-bold text-foreground">{target.nombre}</AppText>
        <AppText className="mt-1 text-sm text-muted">
          {target.entidad} · {target.alias ?? target.cvu.slice(-4)}
        </AppText>
      </View>
      <BadgeCheck size={20} color={colors.success} />
    </Card>
  );
}
