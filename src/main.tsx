import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/lilita-one/400.css';
import '@fontsource-variable/nunito/index.css';
import './styles.css';
import { Root } from './Root';

const container = document.getElementById('root')!;
// Production builds ship pre-rendered HTML (see scripts/prerender.mjs): attach to it.
// The dev server serves an empty page, so render from scratch there.
if (container.firstElementChild) hydrateRoot(container, <Root />);
else createRoot(container).render(<Root />);
