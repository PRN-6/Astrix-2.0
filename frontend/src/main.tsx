import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/globals.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root was not found in index.html');
}

// Intentional DevTools greeting printed once on initial load.
// eslint-disable-next-line no-console
console.info(
  '%cAJ ASTRIX 2.0 · YUGANTAR 2027%c\nThank you for exploring my website! If you like it, you can explore my GitHub and add a star:\nhttps://github.com/PRN-6/Astrix-2.0\nhttps://github.com/PRN-6',
  'color:#f5c78f;background:#140f0b;padding:6px 12px;border:1px solid #f5c78f66;font-weight:700;letter-spacing:0.12em;',
  'color:inherit;line-height:1.6;',
);

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
