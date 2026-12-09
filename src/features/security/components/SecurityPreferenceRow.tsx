import { Text as AppText } from '../../../shared/components/ui/Text';
import { Switch, View } from 'react-native';
import { Card } from '../../../shared/components/ui/Card';
import { useMagnateTheme } from '../../../shared/theme';
export function SecurityPreferenceRow({
  title,
  detail,
  value,
  onChange,
  disabled = false,
  inline = false,
}: {
  title: string;
  detail: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  inline?: boolean;
}) {
  const { colors } = useMagnateTheme();
  const content = (
    <>
      <View className="flex-1">
        <AppText className="font-semibold text-foreground">{title}</AppText>
        <AppText className="mt-1 text-sm leading-5 text-muted">{detail}</AppText>
      </View>
      <Switch
        accessibilityLabel={title}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ false: colors.switchOff, true: colors.primaryFill }}
        thumbColor={colors.switchThumb}
      />
    </>
  );
  return inline ? (
    <View className="min-h-14 flex-row items-center justify-between gap-3 border-b border-border py-2">
      {content}
    </View>
  ) : (
    <Card className="flex-row items-center justify-between gap-4">{content}</Card>
  );
}
