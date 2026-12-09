import { Text as AppText } from '../components/ui/Text';
import { Pressable, View } from 'react-native';
import { ArrowLeft, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useMagnateTheme } from '../theme';
export function ScreenHeader({
  title,
  action,
  align = 'center',
  close = false,
  onBack,
}: {
  title?: string;
  action?: React.ReactNode;
  align?: 'left' | 'center';
  close?: boolean;
  onBack?: () => void;
}) {
  const { colors } = useMagnateTheme();
  const navigation = useNavigation();
  const Icon = close ? X : ArrowLeft;
  return (
    <View className="mb-1 min-h-12 flex-row items-center justify-between">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={close ? 'Cerrar comprobante' : 'Volver'}
        onPress={onBack ?? (() => navigation.goBack())}
        className="h-11 w-11 items-start justify-center"
      >
        <Icon color={colors.foreground} size={22} />
      </Pressable>
      <AppText className={`flex-1 text-xl font-bold ${align === 'center' ? 'text-center' : ''}`}>
        {title}
      </AppText>
      <View className="min-w-11 items-end">{action}</View>
    </View>
  );
}
