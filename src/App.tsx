import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RootLayout } from '@/layouts/RootLayout';
import { LoadingScreen } from '@/components/motion/LoadingScreen';
const FoundationHomePage = lazy(() =>
  import('@/pages/FoundationHomePage').then(m => ({ default: m.FoundationHomePage })),
);

const ProjectsPage = lazy(() =>
  import('@/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);
const ProjectDetailPage = lazy(() =>
  import('@/pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })),
);
const GalleryPage = lazy(() =>
  import('@/pages/GalleryPage').then((m) => ({ default: m.GalleryPage })),
);
const VisitPage = lazy(() =>
  import('@/pages/VisitPage').then((m) => ({ default: m.VisitPage })),
);
const StyleGuidePage = lazy(() =>
  import('@/pages/StyleGuidePage').then((m) => ({ default: m.StyleGuidePage })),
);
const InauguralImpactPage = lazy(() =>
  import('@/pages/InauguralImpactPage').then((m) => ({ default: m.InauguralImpactPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);
const CeremonyPage = lazy(() =>
  import('@/pages/CeremonyPage').then((m) => ({ default: m.CeremonyPage })),
);

export function App() {
  return (
    <Suspense fallback={<LoadingScreen isLoading label="Loading RRGI TECHEXPO" />}>
      <Routes>
        {/* Standalone full-screen seminar-hall / LED ceremonial engine (zero site chrome) */}
        <Route path="/ceremony" element={<CeremonyPage initialMode="awards" />} />
        <Route path="/ceremony/welcome" element={<CeremonyPage initialMode="welcome" />} />
        <Route path="/ceremony/opening" element={<CeremonyPage initialMode="opening" />} />
        <Route path="/ceremony/inauguration" element={<CeremonyPage initialMode="inauguration" />} />
        <Route path="/ceremony/guest" element={<CeremonyPage initialMode="guest" />} />
        <Route path="/ceremony/awards" element={<CeremonyPage initialMode="awards" />} />
        <Route path="/ceremony/winners" element={<CeremonyPage initialMode="winners" />} />
        <Route path="/ceremony/closing" element={<CeremonyPage initialMode="closing" />} />
        <Route path="/ceremony/thank-you" element={<CeremonyPage initialMode="thank-you" />} />

        <Route element={<RootLayout />}>
          <Route index element={<FoundationHomePage />} />
          {/* Legacy informational routes redirect cleanly to SPA catalogue anchors */}
          <Route path="/about" element={<Navigate to="/#about" replace />} />
          <Route path="/exhibition" element={<Navigate to="/#exhibition" replace />} />
          <Route path="/programme" element={<Navigate to="/#programme" replace />} />
          {/* Functional supporting directory, detail, gallery & visitor routes preserved */}
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/inaugural-impact" element={<InauguralImpactPage />} />
          <Route path="/visit" element={<VisitPage />} />
          <Route path="/style-guide" element={<StyleGuidePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
