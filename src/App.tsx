import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { RootLayout } from '@/layouts/RootLayout';
import { LoadingScreen } from '@/components';
import { FoundationHomePage } from '@/pages/FoundationHomePage';

const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ExhibitionPage = lazy(() => import('@/pages/ExhibitionPage').then((m) => ({ default: m.ExhibitionPage })));
const ProjectsPage = lazy(() => import('@/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() => import('@/pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })));
const ProgrammePage = lazy(() => import('@/pages/ProgrammePage').then((m) => ({ default: m.ProgrammePage })));
const GalleryPage = lazy(() => import('@/pages/GalleryPage').then((m) => ({ default: m.GalleryPage })));
const VisitPage = lazy(() => import('@/pages/VisitPage').then((m) => ({ default: m.VisitPage })));
const StyleGuidePage = lazy(() => import('@/pages/StyleGuidePage').then((m) => ({ default: m.StyleGuidePage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

export function App() {
  return (
    <Suspense fallback={<LoadingScreen isLoading label="Loading RRGI Exhibition 2026" />}>
      <Routes>
        <Route element={<RootLayout />}>
          <Route index element={<FoundationHomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/exhibition" element={<ExhibitionPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="/programme" element={<ProgrammePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/visit" element={<VisitPage />} />
          <Route path="/style-guide" element={<StyleGuidePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
