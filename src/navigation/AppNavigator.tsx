import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AppStackParamList } from './types';
import { MainTabsNavigator } from './MainTabsNavigator';
import { TransferPage } from '../features/transfers/pages/TransferPage';
import { TransferReviewPage } from '../features/transfers/pages/TransferReviewPage';
import { TransferResultPage } from '../features/transfers/pages/TransferResultPage';
import { AccountDetailsPage } from '../features/accounts/pages/AccountDetailsPage';
import { MovementDetailPage } from '../features/movements/pages/MovementDetailPage';
import { SecurityPage } from '../features/security/pages/SecurityPage';
import { DevicesPage } from '../features/security/pages/DevicesPage';
import { LimitsPage } from '../features/security/pages/LimitsPage';
import { BlockAccountPage } from '../features/security/pages/BlockAccountPage';
import { HelpPage } from '../features/help/pages/HelpPage';
import { ClaimFormPage } from '../features/help/pages/ClaimFormPage';
import { ClaimDetailPage } from '../features/help/pages/ClaimDetailPage';
import { TermsPage } from '../features/help/pages/TermsPage';
import { CreatePaymentRequestPage } from '../features/collections/pages/CreatePaymentRequestPage';
import { PaymentRequestDetailPage } from '../features/collections/pages/PaymentRequestDetailPage';
const Stack = createNativeStackNavigator<AppStackParamList>();
const options = { headerShown: false, animation: 'slide_from_right' as const };
export function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={options}>
      <Stack.Screen name="MainTabs" component={MainTabsNavigator} />
      <Stack.Screen name="Transfer" component={TransferPage} />
      <Stack.Screen name="TransferReview" component={TransferReviewPage} />
      <Stack.Screen name="TransferResult" component={TransferResultPage} />
      <Stack.Screen name="AccountDetails" component={AccountDetailsPage} />
      <Stack.Screen name="MovementDetail" component={MovementDetailPage} />
      <Stack.Screen name="Security" component={SecurityPage} />
      <Stack.Screen name="Devices" component={DevicesPage} />
      <Stack.Screen name="Limits" component={LimitsPage} />
      <Stack.Screen name="BlockAccount" component={BlockAccountPage} />
      <Stack.Screen name="Help" component={HelpPage} />
      <Stack.Screen name="ClaimForm" component={ClaimFormPage} />
      <Stack.Screen name="ClaimDetail" component={ClaimDetailPage} />
      <Stack.Screen name="Terms" component={TermsPage} />
      <Stack.Screen name="CreatePaymentRequest" component={CreatePaymentRequestPage} />
      <Stack.Screen name="PaymentRequestDetail" component={PaymentRequestDetailPage} />
    </Stack.Navigator>
  );
}
