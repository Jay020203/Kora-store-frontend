import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

interface DialogBehaviorOptions {
  onClose: () => void;
  /** Blocks dismissal while an action is still running. */
  isLocked?: boolean;
}

/**
 * Keyboard behaviour for a modal that is mounted only while open: moves focus
 * inside, keeps Tab within it, closes on Escape and restores focus on unmount.
 */
export function useDialogBehavior(
  ref: RefObject<HTMLElement | null>,
  { onClose, isLocked = false }: DialogBehaviorOptions,
): void {
  const optionsRef = useRef({ onClose, isLocked });
  useEffect(() => {
    optionsRef.current = { onClose, isLocked };
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const previouslyFocused = document.activeElement;
    dialog.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!optionsRef.current.isLocked) optionsRef.current.onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (!first || !last) {
        event.preventDefault();
      } else if (event.shiftKey && (active === first || active === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [ref]);
}
