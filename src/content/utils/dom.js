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
/**
 * Wait for DOM to be ready with a specific selector
 * Useful for SPA navigation where DOM elements may not be immediately available
 *
 * @param selector - CSS selector to wait for
 * @param timeout - Maximum time to wait in milliseconds (default: 3000ms)
 * @returns Promise that resolves when element is found or rejects on timeout
 */
export function waitForElement(selector, timeout = 3000) {
    return new Promise((resolve, reject) => {
        // Check if element already exists
        const existing = document.querySelector(selector);
        if (existing) {
            resolve(existing);
            return;
        }
        // Set up timeout
        const timeoutId = setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Timeout waiting for element: ${selector}`));
        }, timeout);
        // Set up MutationObserver to watch for element
        const observer = new MutationObserver(() => {
            const element = document.querySelector(selector);
            if (element) {
                clearTimeout(timeoutId);
                observer.disconnect();
                resolve(element);
            }
        });
        // Start observing
        observer.observe(document.body, {
            childList: true,
            subtree: true,
        });
    });
}
/**
 * Check if DOM is ready for listener initialization
 * Waits for critical GitHub page elements to be present
 *
 * @param pageSelectors - Array of selectors to check for page readiness
 * @param timeout - Maximum time to wait in milliseconds (default: 3000ms)
 * @returns Promise that resolves when DOM is ready
 */
export function waitForDOMReady(pageSelectors, timeout = 3000) {
    return new Promise((resolve) => {
        // Check if any selector already exists
        const hasExistingElement = pageSelectors.some(selector => document.querySelector(selector) !== null);
        if (hasExistingElement) {
            // Use requestAnimationFrame to ensure DOM is painted
            requestAnimationFrame(() => {
                resolve();
            });
            return;
        }
        // Set up timeout
        const timeoutId = setTimeout(() => {
            observer.disconnect();
            // Don't reject - allow initialization to proceed even if selectors not found
            // This handles unknown page types gracefully
            resolve();
        }, timeout);
        // Set up MutationObserver to watch for any selector
        const observer = new MutationObserver(() => {
            const hasElement = pageSelectors.some(selector => document.querySelector(selector) !== null);
            if (hasElement) {
                clearTimeout(timeoutId);
                observer.disconnect();
                // Use requestAnimationFrame to ensure DOM is painted
                requestAnimationFrame(() => {
                    resolve();
                });
            }
        });
        // Start observing
        observer.observe(document.body, {
            childList: true,
            subtree: true,
        });
    });
}
