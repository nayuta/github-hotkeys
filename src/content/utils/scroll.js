/**
 * Auto-scroll utilities for GitHub Hotkeys
 */
import { getOffsetTop } from './dom';
const SCROLL_MARGIN = 50; // pixels from top/bottom before scrolling
/**
 * Scroll element into view with margin
 */
export function scrollIntoView(element) {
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
 * Scroll to element immediately (no smooth animation)
 */
export function scrollToElement(element) {
    element.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
