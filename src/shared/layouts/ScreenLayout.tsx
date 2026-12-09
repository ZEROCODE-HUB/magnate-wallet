import { ScrollView, View, type ScrollViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
export function ScreenLayout({
  children,
  scroll = true,
  className = '',
  contentClassName = '',
  ...props
}: ScrollViewProps & {
  children: React.ReactNode;
  scroll?: boolean;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      className={`flex-1 bg-background ${className}`}
    >
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerClassName={`gap-5 px-5 pb-8 pt-3 ${contentClassName}`}
          {...props}
        >
          {children}
        </ScrollView>
      ) : (
        <View className={`flex-1 px-5 pb-5 pt-3 ${contentClassName}`}>{children}</View>
      )}
    </SafeAreaView>
  );
}
