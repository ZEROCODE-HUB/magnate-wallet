export type DemoScenario = 'success' | 'pending' | 'failure' | 'timeout';
let scenario: DemoScenario = 'success';
export const getScenario = () => scenario;
export const setScenario = (next: DemoScenario) => {
  scenario = next;
};
let onboardingScenario: 'standard' | 'observed' =
  process.env.EXPO_PUBLIC_MOCK_ONBOARDING_SCENARIO === 'observed' ? 'observed' : 'standard';
export const getOnboardingScenario = () => onboardingScenario;
export const setOnboardingScenario = (next: 'standard' | 'observed') => {
  onboardingScenario = next;
};
export type LimitScenario = 'pending' | 'approved' | 'rejected';
let limitScenario: LimitScenario = 'approved';
export const getLimitScenario = () => limitScenario;
export const setLimitScenario = (next: LimitScenario) => {
  limitScenario = next;
};
