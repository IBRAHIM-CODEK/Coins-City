import { StrictMode } from 'react';
import { Analytics } from '@vercel/analytics/react';
import App from './App';
import { scrubUrl } from './lib/analytics';
import { EditorProvider } from './state/editor';

/** The whole app. Used by both the browser entry (main.tsx) and the build-time pre-render (entry-server.tsx). */
export function Root() {
  return (
    <StrictMode>
      <EditorProvider>
        <App />
      </EditorProvider>
      <Analytics beforeSend={scrubUrl} />
    </StrictMode>
  );
}
