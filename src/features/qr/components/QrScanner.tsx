import { CameraView } from 'expo-camera';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../../shared/components/ui/Text';

export function QrScanner({
  active,
  onScan,
}: {
  active: boolean;
  onScan: (value: string) => void;
}) {
  return (
    <View className="h-52 items-center justify-center overflow-hidden rounded-2xl bg-navy">
      {active ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => onScan(data)}
        />
      ) : null}
      <View
        pointerEvents="none"
        className="h-32 w-32 justify-center rounded-2xl border-2 border-accent"
      >
        <View className="mx-2 h-px bg-accent" />
      </View>
      <Text className="absolute bottom-2.5 rounded-full bg-scannerCaption px-3 py-1 text-xs text-white">
        Apuntá al QR del comercio
      </Text>
    </View>
  );
}
