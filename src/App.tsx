import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { LandingPage } from './pages/LandingPage';
import { CreatorStudio } from './pages/CreatorStudio';
import { UniverseViewer } from './pages/UniverseViewer';
import { useUniverseStore } from './store/useUniverseStore';

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/create" element={<CreatorStudio />} />
        <Route path="/universe/:id" element={<UniverseViewer />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  const setVisualQuality = useUniverseStore((state) => state.setVisualQuality);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const detectQuality = () => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isSmallDevice = window.matchMedia('(max-width: 768px)').matches;
      const lowThreads = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;

      if (prefersReducedMotion || lowThreads) return 'low';
      if (isSmallDevice) return 'medium';
      return window.devicePixelRatio > 1.5 ? 'high' : 'medium';
    };

    setVisualQuality(detectQuality());
  }, [setVisualQuality]);

  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
