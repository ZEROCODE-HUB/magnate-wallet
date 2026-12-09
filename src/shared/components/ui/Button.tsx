import { Text as AppText } from './Text';
import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';
import { useMagnateTheme } from '../../theme';
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
const styles: Record<Variant, string> = {
  primary: 'bg-primaryFill active:bg-primaryPressed',
  secondary: 'bg-card border border-border active:bg-accentSoft',
  ghost: 'bg-transparent active:bg-accentSoft',
  danger: 'bg-dangerFill active:opacity-80',
};
const labelStyles: Record<Variant, string> = {
  primary: 'text-primaryForeground',
  secondary: 'text-foreground',
  ghost: 'text-primary',
  danger: 'text-dangerForeground',
};
export function Button({
  title,
  variant = 'primary',
  loading,
  className = '',
  disabled,
  ...props
}: PressableProps & { title: string; variant?: Variant; loading?: boolean; className?: string }) {
  const { colors } = useMagnateTheme();
  const indicatorColor = {
    primary: colors.primaryForeground,
    secondary: colors.foreground,
    ghost: colors.primary,
    danger: colors.dangerForeground,
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      className={`min-h-12 flex-row items-center justify-center rounded-xl px-5 py-3 ${styles[variant]} ${disabled || loading ? 'opacity-55' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={indicatorColor} />
      ) : (
        <AppText className={`text-center text-base font-semibold ${labelStyles[variant]}`}>
          {title}
        </AppText>
      )}
    </Pressable>
  );
}
