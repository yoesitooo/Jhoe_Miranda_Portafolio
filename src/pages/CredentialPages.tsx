import { CredGrid } from '../components/Credentials';
import { SectionHead } from '../components/ui';
import { useI18n } from '../i18n/LangProvider';
import { getSection } from '../lib/sections';

const CERTIFICATES = getSection('/certificados');
const COURSES = getSection('/cursos');

export function CertificatesPage() {
  const { t, content } = useI18n();
  return (
    <div className="container">
      <SectionHead section={CERTIFICATES} />
      <CredGrid items={content.certificates} emptyText={t('emptyCertificates')} />
    </div>
  );
}

export function CoursesPage() {
  const { t, content } = useI18n();
  return (
    <div className="container">
      <SectionHead section={COURSES} />
      <CredGrid items={content.courses} emptyText={t('emptyCourses')} />
    </div>
  );
}
