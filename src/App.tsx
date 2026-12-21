import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { QuickCaptureProvider } from './components/QuickCaptureSheet';
import { ToastProvider } from './components/Toast';
import { SkeletonCard } from './components/Skeleton';
import { hydrate } from './data/store';
import Today from './screens/Today';

// Secondary screens are code-split to keep the first paint on iPhone small.
const Planner = lazy(() => import('./screens/Planner'));
const Insights = lazy(() => import('./screens/Insights'));
const More = lazy(() => import('./screens/More'));
const ModulePage = lazy(() => import('./screens/ModulePage'));
const DesignSystem = lazy(() => import('./screens/DesignSystem'));

const Fallback = () => (
  <div className="page" aria-busy="true"><SkeletonCard lines={2} /><SkeletonCard lines={4} /></div>
);

// Embedded previews (sandboxed frames without path routing) keep routes in memory.
const Router = import.meta.env.VITE_ROUTER === 'memory' ? MemoryRouter : BrowserRouter;

export default function App() {
  useEffect(() => { hydrate(); }, []);
  return (
    <Router>
      <ToastProvider>
        <QuickCaptureProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<Today />} />
              <Route path="planner" element={<Suspense fallback={<Fallback />}><Planner /></Suspense>} />
              <Route path="insights" element={<Suspense fallback={<Fallback />}><Insights /></Suspense>} />
              <Route path="more" element={<Suspense fallback={<Fallback />}><More /></Suspense>} />
              <Route path="m/:id" element={<Suspense fallback={<Fallback />}><ModulePage /></Suspense>} />
              <Route path="design" element={<Suspense fallback={<Fallback />}><DesignSystem /></Suspense>} />
              <Route path="*" element={<Today />} />
            </Route>
          </Routes>
        </QuickCaptureProvider>
      </ToastProvider>
    </Router>
  );
}
