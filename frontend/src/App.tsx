import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HampiPage } from './pages/HampiPage';
import { OrbitPage } from './pages/OrbitPage';
import { FoundationPage } from './pages/FoundationPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useAppStore } from './stores/appStore';

import { festivalPages } from './pages/festival/routes';

const FestivalPage = lazy(() => import('./pages/festival/FestivalPage'));

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2'));
  } catch {
    return false;
  }
}

export function App() {
  const setPrefersReducedMotion = useAppStore((state) => state.setPrefersReducedMotion);
  const setWebglSupported = useAppStore((state) => state.setWebglSupported);

  useEffect(() => {
    setWebglSupported(detectWebGLSupport());

    if (typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, [setPrefersReducedMotion, setWebglSupported]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HampiPage journey />} />
          <Route path="/hampi" element={<HampiPage />} />
          <Route path="/earth" element={<OrbitPage />} />
          {festivalPages.map(({ path, label }) => (
            <Route
              key={path}
              path={path}
              element={
                <Suspense fallback={<main role="status">Opening {label}…</main>}>
                  <FestivalPage page={label} />
                </Suspense>
              }
            />
          ))}
          <Route path="/foundation" element={<FoundationPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
