import { useState, type CSSProperties } from 'react';
import type { Credential } from '../content/types';
import { useI18n } from '../i18n/LangProvider';
import { Dialog, DocDialog } from './Dialog';
import { activateOnKey } from './Projects';
import { Empty } from './ui';

function CredCard({ item, index, onOpen }: { item: Credential; index: number; onOpen: () => void }) {
  const { t } = useI18n();
  const meta = [item.institution, item.date, item.hours].filter(Boolean).join(' · ');
  return (
    <article
      className="cred-card cred-card--open"
      style={{ '--i': index % 6 } as CSSProperties}
      role="button"
      tabIndex={0}
      aria-label={t('viewDetails', { title: item.title })}
      onClick={onOpen}
      onKeyDown={activateOnKey(onOpen)}
    >
      <div className="cred-card__img">
        {item.image ? <img src={item.image} alt="" loading="lazy" /> : <span>{item.institution}</span>}
      </div>
      <div className="cred-card__body">
        <h2 className="cred-card__name">{item.title}</h2>
        <p className="cred-card__meta">{meta}</p>
        {item.credential_id && <p className="cred-card__meta">ID: {item.credential_id}</p>}
        {item.credential_url && (
          <a
            className="cred-card__verify"
            href={item.credential_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            {t('verify')} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </article>
  );
}

function CredDialog({ item, onClose }: { item: Credential; onClose: () => void }) {
  const { t } = useI18n();
  const rows: [string, string | undefined][] = [
    [t('institution'), item.institution],
    [t('date'), item.date],
    [t('duration'), item.hours],
    ['ID', item.credential_id],
    [t('details'), item.description],
  ];
  return (
    <Dialog title={item.title} className="doc-dialog project-dialog" onClose={onClose}>
      <div className="project-dialog__body">
        {item.image && (
          <div className="project-dialog__cover">
            <img src={item.image} alt="" />
          </div>
        )}
        <dl className="cred-dialog__list">
          {rows
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
        {item.credential_url && (
          <div className="project-dialog__actions">
            <a className="btn btn--primary btn--small" href={item.credential_url} target="_blank" rel="noopener noreferrer">
              {t('verifyCredential')} <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}
      </div>
    </Dialog>
  );
}

/**
 * Grid of certificates / education entries. A bare image (e.g. a scanned certificate)
 * opens in the image viewer; anything with extra details opens the details dialog.
 */
export function CredGrid({ items, emptyText }: { items: Credential[]; emptyText: string }) {
  const [open, setOpen] = useState<Credential | null>(null);
  if (!items.length) return <Empty>{emptyText}</Empty>;
  return (
    <>
      <div className="cred-grid">
        {items.map((item, i) => (
          <CredCard key={`${item.title}-${item.institution}`} item={item} index={i} onOpen={() => setOpen(item)} />
        ))}
      </div>
      {open?.image && !open.description ? (
        <DocDialog key={open.image} title={open.title} src={open.image} onClose={() => setOpen(null)} />
      ) : (
        open && <CredDialog item={open} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
