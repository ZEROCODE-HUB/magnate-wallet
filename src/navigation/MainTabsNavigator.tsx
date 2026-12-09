import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, List, QrCode, UserRound } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DashboardPage } from '../features/dashboard/pages/DashboardPage';
import { MovementsPage } from '../features/movements/pages/MovementsPage';
import { QrPage } from '../features/qr/pages/QrPage';
import { ProfilePage } from '../features/security/pages/ProfilePage';
import { useMagnateTheme } from '../shared/theme';
import type { MainTabParamList } from './types';
const Tabs = createBottomTabNavigator<MainTabParamList>();
const icons = { Inicio: Home, Movimientos: List, QR: QrCode, Vos: UserRound };
export function MainTabsNavigator() {
  const { colors } = useMagnateTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => {
        const Icon = icons[route.name];
        return {
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            height: 56 + Math.max(bottom, 6),
            paddingTop: 8,
            paddingBottom: Math.max(bottom, 6),
            borderTopColor: colors.border,
            backgroundColor: colors.card,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
          tabBarIcon: ({ color, size }) => <Icon color={color} size={size} strokeWidth={2} />,
        };
      }}
    >
      <Tabs.Screen name="Inicio" component={DashboardPage} />
      <Tabs.Screen name="Movimientos" component={MovementsPage} />
      <Tabs.Screen name="QR" component={QrPage} />
      <Tabs.Screen name="Vos" component={ProfilePage} />
    </Tabs.Navigator>
  );
}
