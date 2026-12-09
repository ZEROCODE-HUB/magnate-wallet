import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../node_modules/expo/bin/cli', import.meta.url));
const result = spawnSync(
  process.execPath,
  [cli, 'start', '--localhost', ...process.argv.slice(2)],
  {
    cwd: new URL('..', import.meta.url),
    env: {
      ...process.env,
      EXPO_NO_DOTENV: '1',
      EXPO_PUBLIC_DATA_SOURCE: 'api',
      EXPO_PUBLIC_API_URL: 'http://127.0.0.1:3100',
      EXPO_PUBLIC_LOCAL_API_DEMO: '1',
    },
    stdio: 'inherit',
  },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
