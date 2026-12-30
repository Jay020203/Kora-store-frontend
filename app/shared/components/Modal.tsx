import { useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

import { useDialogBehavior } from "~/shared/hooks/useDialogBehavior";

interface ModalProps {
  title: string;
  /** Shown next to the title, e.g. a badge. */
  titleAddon?: ReactNode;
  /** Blocks dismissal while an action is still running. */
  isBusy?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Render this only while the modal is open. */
export function Modal({
  title,
  titleAddon,
  isBusy = false,
  onClose,
  children,
}: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogBehavior(dialogRef, { onClose, isLocked: isBusy });

  return (
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isBusy) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="modal__header">
          <div className="inline-gap">
            <h2 id={titleId} className="modal__title">
              {title}
            </h2>
            {titleAddon}
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
