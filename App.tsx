import './global.css';
import { AppProvider } from './src/app/providers';
import { App as MagnateApp } from './src/app';
export default function App() {
  return (
    <AppProvider>
      <MagnateApp />
    </AppProvider>
  );
}
