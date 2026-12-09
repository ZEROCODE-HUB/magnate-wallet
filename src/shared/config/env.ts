export type DataSource = 'mock' | 'api';
export const dataSource: DataSource =
  process.env.EXPO_PUBLIC_DATA_SOURCE === 'api' ? 'api' : 'mock';
export const apiUrl = String(process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');
export const isLocalApiDemo =
  __DEV__ &&
  dataSource === 'api' &&
  process.env.EXPO_PUBLIC_LOCAL_API_DEMO === '1' &&
  /^http:\/\/(127\.0\.0\.1|localhost|10\.0\.2\.2):3100$/.test(apiUrl);
