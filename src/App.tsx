import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import NavBar from './components/layout/NavBar';
import AlveoliPage from './pages/AlveoliPage';
import BellJarPage from './pages/BellJarPage';
import HomePage from './pages/HomePage';
import KidneyLessonPage from './pages/KidneyLessonPage';
import PeristalsisPage from './pages/PeristalsisPage';
import QuizPage from './pages/QuizPage';
import SwallowingPage from './pages/SwallowingPage';
import ViewerPage from './pages/ViewerPage';
import VillusPage from './pages/VillusPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen bg-[#F4F6F9] text-slate-800">
        <NavBar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/viewer" element={<ViewerPage />} />
            <Route path="/swallowing" element={<SwallowingPage />} />
            <Route path="/peristalsis" element={<PeristalsisPage />} />
            <Route path="/villus" element={<VillusPage />} />
            <Route path="/bell-jar" element={<BellJarPage />} />
            <Route path="/alveoli" element={<AlveoliPage />} />
            <Route path="/kidney" element={<KidneyLessonPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;
