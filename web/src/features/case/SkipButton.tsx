// Show the Skip button while the camera flies from the globe to a river.
// In:  what to do on click. Out: the button.

import { SkipForward } from "lucide-react";

/** Props of {@link SkipButton}. */
export interface SkipButtonProps {
  /** Ends the flythrough at once. */
  readonly onSkip: () => void;
}

/**
 * The dark glass "Skip" pill shown during the flythrough (Esc does the same).
 *
 * @returns The button.
 */
export function SkipButton({ onSkip }: SkipButtonProps) {
  return (
    <button
      type="button"
      className="case-btn case-skip"
      onClick={onSkip}
      aria-keyshortcuts="Escape"
    >
      Skip
      <SkipForward size={15} strokeWidth={1.75} nonScalingStroke aria-hidden="true" />
      <kbd className="case-skip__key" aria-hidden="true">
        Esc
      </kbd>
    </button>
  );
}
