/**
 * DOM utility functions for GitHub Shortcuts V3
 */
/**
 * Check if the user is currently typing in an input field
 */
export function isTyping(target) {
    if (!target || !(target instanceof HTMLElement)) {
        return false;
    }
    const tagName = target.tagName.toLowerCase();
    const isContentEditable = target.isContentEditable;
    return (tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select' ||
        tagName === 'button' ||
        isContentEditable);
}
/**
 * Query selector helper with type safety
 */
export function querySelector(selector, parent = document) {
    return parent.querySelector(selector);
}
/**
 * Query selector all helper with type safety
 */
export function querySelectorAll(selector, parent = document) {
    return Array.from(parent.querySelectorAll(selector));
}
/**
 * Get element's offset from page top
 */
export function getOffsetTop(element) {
    let offsetTop = 0;
    let current = element;
    while (current) {
        offsetTop += current.offsetTop;
        current = current.offsetParent;
    }
    return offsetTop;
}
/**
 * Check if element is visible in viewport
 */
export function isElementVisible(element) {
    const rect = element.getBoundingClientRect();
    return (rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth));
}
