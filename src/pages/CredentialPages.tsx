import { CredGrid } from '../components/Credentials';
import { SectionHead } from '../components/ui';
import { useI18n } from '../i18n/LangProvider';
import { getSection } from '../lib/sections';

const CERTIFICATES = getSection('/certificados');
const EDUCATION = getSection('/educacion');

export function CertificatesPage() {
  const { t, content } = useI18n();
  return (
    <div className="container">
      <SectionHead section={CERTIFICATES} />
      <CredGrid items={content.certificates} emptyText={t('emptyCertificates')} />
    </div>
  );
}

export function EducationPage() {
  const { t, content } = useI18n();
  return (
    <div className="container">
      <SectionHead section={EDUCATION} />
      <CredGrid items={content.education} emptyText={t('emptyEducation')} />
    </div>
  );
}
