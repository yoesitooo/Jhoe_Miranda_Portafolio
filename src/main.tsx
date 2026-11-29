import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LangProvider } from './i18n/LangProvider';
import { ContactPage, NotFoundPage } from './pages/ContactPage';
import { CertificatesPage, CoursesPage } from './pages/CredentialPages';
import { ExperiencePage } from './pages/ExperiencePage';
import { Home } from './pages/Home';
import { ProjectsPage } from './pages/ProjectsPage';
import { ResearchPage } from './pages/ResearchPage';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="proyectos" element={<ProjectsPage />} />
            <Route path="experiencia" element={<ExperiencePage />} />
            <Route path="certificados" element={<CertificatesPage />} />
            <Route path="cursos" element={<CoursesPage />} />
            <Route path="investigacion" element={<ResearchPage />} />
            <Route path="contacto" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LangProvider>
  </StrictMode>,
);
