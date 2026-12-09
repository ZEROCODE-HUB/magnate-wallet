import { mockDatabase } from './database';
import { setLimitScenario, setOnboardingScenario, setScenario } from './scenarios';
export function resetMocks() {
  mockDatabase.reset();
  setScenario('success');
  setOnboardingScenario('standard');
  setLimitScenario('approved');
}
