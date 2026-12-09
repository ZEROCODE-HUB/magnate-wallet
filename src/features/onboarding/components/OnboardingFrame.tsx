import { useFocusEffect } from '@react-navigation/native';
import { vars } from 'nativewind';
import { useCallback, type ReactNode } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, View } from 'react-native';
import { Text } from '../../../shared/components/ui/Text';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { useMagnateTheme } from '../../../shared/theme';

const darkOnboarding = vars({
  '--magnate-background': '#151529',
  '--magnate-card': '#1B2A39',
});

export function OnboardingFrame({
  step,
  onBack,
  children,
  footer,
}: {
  step?: number;
  onBack?: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { mode } = useMagnateTheme();
  useFocusEffect(
    useCallback(() => {
      if (!onBack) return;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        onBack();
        return true;
      });
      return () => subscription.remove();
    }, [onBack]),
  );
  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={mode === 'dark' ? darkOnboarding : undefined}
    >
      <ScreenLayout contentClassName="flex-grow gap-5 pb-5">
        <ScreenHeader title="Abrí tu cuenta" onBack={onBack} />
        {step ? (
          <View accessible accessibilityLabel={`Paso ${step} de 7`} className="gap-2">
            <View className="flex-row gap-1.5">
              {Array.from({ length: 7 }, (_, i) => (
                <View
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-primary' : 'bg-border'}`}
                />
              ))}
            </View>
            <Text className="text-xs font-medium text-muted">Paso {step} de 7</Text>
          </View>
        ) : null}
        {children}
        {footer ? <View className="mt-auto gap-2 pt-4">{footer}</View> : null}
      </ScreenLayout>
    </KeyboardAvoidingView>
  );
}

export function OnboardingHeading({ title, detail }: { title: string; detail?: string }) {
  return (
    <View className="gap-2">
      <Text accessibilityRole="header" className="text-2xl font-bold">
        {title}
      </Text>
      {detail ? <Text className="leading-6 text-muted">{detail}</Text> : null}
    </View>
  );
}
