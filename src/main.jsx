import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { LangProvider } from './i18n';
import UpdateBanner from './components/UpdateBanner';
import { InstallProvider } from './components/InstallPrompt';
import './styles.css';

const Demo = import.meta.env.DEV ? lazy(() => import('./Demo')) : null;
const showDemo = Demo && new URLSearchParams(location.search).has('demo');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LangProvider>
      <InstallProvider>
        {showDemo ? <Suspense fallback={null}><Demo /></Suspense> : <App />}
        <UpdateBanner />
      </InstallProvider>
    </LangProvider>
  </StrictMode>
);
