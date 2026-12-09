import type { NavigatorScreenParams } from '@react-navigation/native';
export type MainTabParamList = {
  Inicio: undefined;
  Movimientos: undefined;
  QR: { mode?: 'pay' | 'collect' } | undefined;
  Vos: undefined;
};
export type AuthStackParamList = {
  SignIn: undefined;
  VerifyCode: undefined;
  RecoverAccess: undefined;
};
export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Transfer: undefined;
  TransferReview: undefined;
  TransferResult: { movementId: string };
  AccountDetails: undefined;
  MovementDetail: { movementId: string };
  Security: undefined;
  Devices: undefined;
  Limits: undefined;
  BlockAccount: undefined;
  Help: undefined;
  ClaimForm: { movementId?: string } | undefined;
  ClaimDetail: { claimId: string };
  Terms: undefined;
  CreatePaymentRequest: undefined;
  PaymentRequestDetail: { paymentId: string };
};
export type RootStackParamList = {
  AuthFlow: NavigatorScreenParams<AuthStackParamList> | undefined;
  Onboarding: undefined;
  AppFlow: NavigatorScreenParams<AppStackParamList> | undefined;
};
