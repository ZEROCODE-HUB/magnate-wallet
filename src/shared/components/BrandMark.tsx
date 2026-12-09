import { Text as AppText } from './ui/Text';
import { Image, View } from 'react-native';
export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <View className="items-center gap-3">
      <Image
        source={require('../../assets/brand/magnate-mark.png')}
        resizeMode="cover"
        className={`rounded-2xl ${compact ? 'h-12 w-12' : 'h-16 w-16'}`}
        accessibilityLabel="Marca de Magnate"
      />
      {!compact ? (
        <AppText className="text-2xl font-bold tracking-wide text-brandInk">magnate</AppText>
      ) : null}
    </View>
  );
}
