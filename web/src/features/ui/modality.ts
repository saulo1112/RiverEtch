// Move the focus for the visitor without showing a focus ring.
// In:  the element to focus. Out: nothing; the focus moves.

/**
 * Moves the focus for the visitor, without a focus ring.
 *
 * @param element - Where the focus goes (nothing happens without one).
 * @param preventScroll - Keep the page where it is.
 */
export function focusForVisitor(
  element: HTMLElement | null | undefined,
  preventScroll = true,
): void {
  element?.focus({ preventScroll, focusVisible: false });
}
