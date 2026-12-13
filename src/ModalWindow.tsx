import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { FestiveCorner } from './FestiveDecorations';
import './modal-window.css';
import './practice-window.css';

let openWindows = 0;
let originalOverflow = '';
function lockPage() {
  if (openWindows++ === 0) {
    originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  return () => {
    if (--openWindows === 0) document.body.style.overflow = originalOverflow;
  };
}

export function Modal({ title, children, onClose, className = '' }: {
  title: string; children: ReactNode; onClose: () => void; className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const restoreButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [minimised, setMinimised] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const headingId = useId();

  useEffect(() => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => { if (opener.current?.isConnected) opener.current.focus({ preventScroll: true }); };
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (minimised) {
      element.close();
      restoreButton.current?.focus({ preventScroll: true });
      return;
    }
    const unlock = lockPage();
    if (!element.open) element.showModal();
    return () => { element.close(); unlock(); };
  }, [minimised]);

  return <>
    {minimised && <div className="modal-window-dock" role="group" aria-label={'Minimised window: ' + title}>
      <button ref={restoreButton} className="modal-window-restore" type="button" onClick={() => setMinimised(false)} aria-label={'Restore ' + title}>
        <Maximize2 size={17}/><span><small>MINIMISED · RESTORE</small><strong>{title}</strong></span>
      </button>
      <button type="button" className="icon-button" onClick={onClose} aria-label={'Close ' + title}><X size={19}/></button>
    </div>}
    <dialog ref={dialog} className={'modal modal-window ' + className} data-window-size={expanded ? 'full' : 'compact'} aria-labelledby={headingId}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === dialog.current) onClose(); }}>
      <div className="modal-heading modal-window-heading">
        <div className="modal-window-title"><span className="modal-window-seal" aria-hidden="true">学</span><div><span className="modal-window-brand">TD NIHONGO HUB <span aria-hidden="true">· 一歩ずつ</span></span><h2 id={headingId}>{title}</h2></div></div>
        <FestiveCorner/>
        <div className="modal-window-controls" role="group" aria-label="Window controls">
          <button type="button" className="icon-button" title="Minimise — keep this window open" aria-label="Minimise window" onClick={() => setMinimised(true)}><Minus size={20}/></button>
          <button type="button" className="icon-button" title={expanded ? 'Restore smaller window' : 'Fill screen'} aria-label={expanded ? 'Restore smaller window' : 'Fill screen'} onClick={() => setExpanded(value => !value)}>{expanded ? <Minimize2 size={19}/> : <Maximize2 size={19}/>}</button>
          <button type="button" className="icon-button modal-window-close" onClick={onClose} aria-label="Close dialog" title="Close"><X size={21}/></button>
        </div>
      </div>
      <div className="modal-window-content">{children}</div>
    </dialog>
  </>;
}
