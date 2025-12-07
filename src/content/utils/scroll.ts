/**
 * Auto-scroll utilities for GitHub Shortcuts V3
 */

const SCROLL_MARGIN = 50; // pixels from top/bottom before scrolling

/**
 * Scroll element into view with margin
 */
export function scrollIntoView(element: HTMLElement): void {
  const rect = element.getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

  // Check if element is too far from top
  if (rect.top < SCROLL_MARGIN) {
    const offsetTop = getOffsetTop(element);
    window.scrollTo({
      top: offsetTop - SCROLL_MARGIN,
      behavior: 'smooth',
    });
    return;
  }

  // Check if element is too far from bottom
  if (rect.bottom > viewportHeight - SCROLL_MARGIN) {
    const offsetTop = getOffsetTop(element);
    window.scrollTo({
      top: offsetTop - viewportHeight + element.offsetHeight + SCROLL_MARGIN,
      behavior: 'smooth',
    });
  }
}

/**
 * Get element's offset from page top
 */
function getOffsetTop(element: HTMLElement): number {
  let offsetTop = 0;
  let current: HTMLElement | null = element;

  while (current) {
    offsetTop += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }

  return offsetTop;
}

/**
 * Scroll to element immediately (no smooth animation)
 */
export function scrollToElement(element: HTMLElement): void {
  element.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
