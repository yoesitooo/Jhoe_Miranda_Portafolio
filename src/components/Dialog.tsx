import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useI18n } from '../i18n/LangProvider';
import { registerModal } from '../lib/modal';

/**
 * Native <dialog> opened as modal on mount. Closes on Esc, on the ✕ button
 * and on backdrop click.
 */
export function Dialog({
  title,
  className,
  barExtra,
  onClose,
  children,
}: {
  title: string;
  className: string;
  barExtra?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    const unregister = registerModal();
    return () => {
      dialog.close();
      unregister();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={title}
      onCancel={(e) => {
        // Keep the modal active until Router finishes restoring its parent.
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="doc-dialog__bar">
        <p className="doc-dialog__title">{title}</p>
        {barExtra}
        <button type="button" className="doc-dialog__close" onClick={onClose} aria-label={t('close')}>
          ✕
        </button>
      </div>
      {children}
    </dialog>
  );
}

const isImage = (src: string) => /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(src.split('?')[0]);

/** Viewer for a PDF (iframe) or an image, with open/download actions. */
export function DocDialog({ title, src, onClose }: { title: string; src: string; onClose: () => void }) {
  const { t } = useI18n();
  const image = isImage(src);
  return (
    <Dialog
      title={title}
      className={`doc-dialog${image ? ' doc-dialog--image' : ''}`}
      onClose={onClose}
      barExtra={
        <>
          <a className="btn btn--ghost btn--small" href={src} target="_blank" rel="noopener noreferrer">
            {t('openDoc')} <span aria-hidden="true">↗</span>
          </a>
          <a className="btn btn--primary btn--small" href={src} download>
            {t('download')}
          </a>
        </>
      }
    >
      {image ? (
        <div className="doc-dialog__image">
          <img src={src} alt={title} />
        </div>
      ) : (
        <iframe className="doc-dialog__frame" src={src} title={title} />
      )}
    </Dialog>
  );
}
