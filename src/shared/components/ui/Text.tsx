import { Text as NativeText, type TextProps } from 'react-native';
import { typography } from '../../theme/typography';

const families: Record<string, string> = {
  'font-medium': typography.family.medium,
  'font-semibold': typography.family.semibold,
  'font-bold': typography.family.bold,
};

export function Text({ className = '', style, ...props }: TextProps & { className?: string }) {
  const weightClass = className.split(/\s+/).find((name) => name in families);
  const fontFamily = weightClass ? families[weightClass] : typography.family.regular;

  return (
    <NativeText
      {...props}
      className={`font-sans text-foreground ${className}`}
      style={[{ fontFamily }, style]}
    />
  );
}
