import { Text as AppText } from './Text';
import { TextInput, View, type TextInputProps } from 'react-native';
import { useMagnateTheme } from '../../theme';
export function Field({
  label,
  error,
  className = '',
  ...props
}: TextInputProps & { label: string; error?: string; className?: string }) {
  const { mode, colors } = useMagnateTheme();
  return (
    <View className="gap-2">
      <AppText className="text-sm font-semibold text-foreground">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.placeholder}
        keyboardAppearance={mode}
        selectionColor={colors.primary}
        className={`min-h-12 rounded-xl border bg-card px-4 text-base text-foreground ${error ? 'border-danger' : 'border-border'} ${className}`}
        {...props}
      />
      {error ? (
        <AppText accessibilityRole="alert" className="text-sm text-danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
