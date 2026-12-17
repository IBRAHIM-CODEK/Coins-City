import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import '@fontsource/lilita-one/400.css';
import '@fontsource-variable/nunito/index.css';
import './styles.css';
import App from './App';
import { scrubUrl } from './lib/analytics';
import { EditorProvider } from './state/editor';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <EditorProvider>
      <App />
    </EditorProvider>
    <Analytics beforeSend={scrubUrl} />
  </StrictMode>,
);
