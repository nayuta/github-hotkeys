/**
 * Auto-scroll utilities for GitHub Hotkeys
 */
import { getOffsetTop } from './dom';
const SCROLL_MARGIN = 50; // pixels from top/bottom before scrolling
// Track pending scroll animation to prevent queuing (Issue #15)
let isScrolling = false;
/**
 * Scroll element into view with margin
 * Issue #15 fix: Prevent queuing multiple smooth scroll animations
 * Issue #16 fix: Add viewport boundary checks
 */
export function scrollIntoView(element) {
    // Skip if already scrolling (prevents queuing animations)
    if (isScrolling) {
        return;
    }
    const rect = element.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    // Check if element is already visible with margin
    const isVisible = rect.top >= SCROLL_MARGIN && rect.bottom <= viewportHeight - SCROLL_MARGIN;
    if (isVisible) {
        return;
    }
    isScrolling = true;
    // Calculate scroll position
    let scrollTop;
    // Check if element is too far from top
    if (rect.top < SCROLL_MARGIN) {
        const offsetTop = getOffsetTop(element);
        scrollTop = offsetTop - SCROLL_MARGIN;
    }
    // Check if element is too far from bottom
    else {
        const offsetTop = getOffsetTop(element);
        scrollTop = offsetTop - viewportHeight + element.offsetHeight + SCROLL_MARGIN;
    }
    // Issue #16 fix: Add boundary checks to prevent negative or excessive scroll
    const maxScroll = Math.max(document.documentElement.scrollHeight - viewportHeight, document.body.scrollHeight - viewportHeight);
    scrollTop = Math.max(0, Math.min(scrollTop, maxScroll));
    window.scrollTo({
        top: scrollTop,
        behavior: 'smooth',
    });
    // Reset scrolling flag after animation completes (estimate 500ms for smooth scroll)
    setTimeout(() => {
        isScrolling = false;
    }, 500);
}
/**
 * Scroll to element immediately (no smooth animation)
 */
export function scrollToElement(element) {
    element.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
/**
 * Cancel any pending scroll animation
 */
export function cancelScroll() {
    isScrolling = false;
}
