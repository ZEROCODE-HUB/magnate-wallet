import { Text as AppText } from '../ui/Text';
import { View } from 'react-native';
import { AlertCircle } from 'lucide-react-native';
import { useMagnateTheme } from '../../theme';
export function ErrorNotice({ message }: { message: string }) {
  const { colors } = useMagnateTheme();
  return (
    <View
      accessibilityRole="alert"
      className="flex-row items-start gap-2 rounded-xl bg-dangerSoft p-3"
    >
      <AlertCircle size={18} color={colors.danger} />
      <AppText className="flex-1 text-sm leading-5 text-danger">{message}</AppText>
    </View>
  );
}
