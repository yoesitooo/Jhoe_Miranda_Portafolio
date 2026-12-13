import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { Layout } from './components/Layout';
import { LangProvider } from './i18n/LangProvider';
import { ContactPage, NotFoundPage } from './pages/ContactPage';
import { CertificatesPage, EducationPage } from './pages/CredentialPages';
import { ExperiencePage } from './pages/ExperiencePage';
import { Home } from './pages/Home';
import { ProjectsPage } from './pages/ProjectsPage';
import { ResearchPage } from './pages/ResearchPage';
import './styles.css';

// The static <title> in index.html is for crawlers and link previews. Pages render
// their own <title> (React 19 hoists it), and the browser shows the first one in <head>.
document.querySelector('head > title')?.remove();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="proyectos" element={<ProjectsPage />} />
            {/* /proyectos/<id> opens that project's dialog directly (shareable link) */}
            <Route path="proyectos/:projectId" element={<ProjectsPage />} />
            <Route path="experiencia" element={<ExperiencePage />} />
            <Route path="certificados" element={<CertificatesPage />} />
            <Route path="educacion" element={<EducationPage />} />
            <Route path="cursos" element={<Navigate to="/educacion" replace />} />
            <Route path="investigacion" element={<ResearchPage />} />
            <Route path="contacto" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LangProvider>
    {!['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname) && <Analytics />}
  </StrictMode>,
);
