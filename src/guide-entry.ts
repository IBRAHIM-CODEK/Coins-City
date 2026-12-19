/**
 * Script for the static guide pages: their fonts, styles and page-view analytics.
 * The pages themselves are plain pre-rendered HTML with no React (see scripts/prerender.mjs).
 */
import '@fontsource/lilita-one/400.css';
import '@fontsource-variable/nunito/index.css';
import './styles.css';
import { inject } from '@vercel/analytics';
import { scrubUrl } from './lib/analytics';

inject({ beforeSend: scrubUrl });
