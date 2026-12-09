import { Text as AppText } from '../ui/Text';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useUiStore } from '../../../stores/ui.store';
export function ToastViewport() {
  const notice = useUiStore((state) => state.notice);
  const clear = useUiStore((state) => state.clearNotice);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(clear, 2600);
    return () => clearTimeout(timer);
  }, [notice, clear]);
  return notice ? (
    <View
      accessibilityLiveRegion="polite"
      className="absolute left-4 right-4 top-12 z-50 rounded-xl bg-navy px-4 py-3 shadow-lg"
    >
      <AppText className="text-center text-sm font-medium text-white">{notice}</AppText>
    </View>
  ) : null;
}
