/**
 * Visual highlight utilities for GitHub Hotkeys
 */
const HIGHLIGHT_CLASS = 'github-shortcuts-focused';
/**
 * Get or create the aria-live announcer element
 * Issue #12 fix: Add screen reader announcements
 */
function getAnnouncer() {
    let announcer = document.getElementById('github-hotkeys-announcer');
    if (!announcer) {
        announcer = document.createElement('div');
        announcer.id = 'github-hotkeys-announcer';
        announcer.setAttribute('role', 'status');
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.style.position = 'absolute';
        announcer.style.left = '-10000px';
        announcer.style.width = '1px';
        announcer.style.height = '1px';
        announcer.style.overflow = 'hidden';
        document.body.appendChild(announcer);
    }
    return announcer;
}
/**
 * Announce to screen readers
 */
function announce(message) {
    const announcer = getAnnouncer();
    announcer.textContent = message;
}
/**
 * Add highlight to an element
 * Issue #12 fix: Add aria-label and announce to screen readers
 */
export function highlight(element, index) {
    element.classList.add(HIGHLIGHT_CLASS);
    // Add aria attributes for accessibility
    element.setAttribute('aria-current', 'true');
    // Announce to screen readers
    if (index !== undefined) {
        const text = element.textContent?.trim().substring(0, 100) || 'Item';
        announce(`Focused item ${index + 1}: ${text}`);
    }
}
/**
 * Remove highlight from an element
 */
export function unhighlight(element) {
    element.classList.remove(HIGHLIGHT_CLASS);
    element.removeAttribute('aria-current');
}
/**
 * Remove highlight from all elements
 */
export function unhighlightAll() {
    const highlighted = document.querySelectorAll(`.${HIGHLIGHT_CLASS}`);
    highlighted.forEach((el) => {
        el.classList.remove(HIGHLIGHT_CLASS);
        el.removeAttribute('aria-current');
    });
}
/**
 * Move highlight from one element to another
 * Issue #12 fix: Announce navigation to screen readers
 */
export function moveHighlight(from, to, index) {
    if (from) {
        unhighlight(from);
    }
    highlight(to, index);
}
