/**
 * DOM utility functions for GitHub Hotkeys
 */
/**
 * Check if the user is currently typing in an input field
 * Issue #8 fix: Removed 'button' from check to allow shortcuts when button focused
 */
export function isTyping(target) {
    if (!target || !(target instanceof HTMLElement)) {
        return false;
    }
    const tagName = target.tagName.toLowerCase();
    const isContentEditable = target.isContentEditable;
    return tagName === 'input' || tagName === 'textarea' || tagName === 'select' || isContentEditable;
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
 * Issue #13 fix: Use getBoundingClientRect() instead of offsetParent loop
 * This is significantly faster as it doesn't force reflow
 */
export function getOffsetTop(element) {
    const rect = element.getBoundingClientRect();
    return rect.top + window.scrollY;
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
 * Validate element is clickable
 * Issue #21 fix: Validate element before clicking
 */
export function isClickable(element) {
    if (!element) {
        return false;
    }
    // Check if element is visible
    if (element.offsetParent === null) {
        return false;
    }
    // Check if element is disabled
    if (element.hasAttribute('disabled') || element.getAttribute('aria-disabled') === 'true') {
        return false;
    }
    return true;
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
        let timeoutId;
        let observer;
        // Cleanup function
        const cleanup = () => {
            clearTimeout(timeoutId);
            observer.disconnect();
        };
        // Set up timeout
        timeoutId = window.setTimeout(() => {
            cleanup();
            reject(new Error(`Timeout waiting for element: ${selector}`));
        }, timeout);
        // Set up MutationObserver to watch for element
        observer = new MutationObserver(() => {
            const element = document.querySelector(selector);
            if (element) {
                cleanup();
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
 * Issue #10 fix: Proper cleanup of MutationObserver with AbortController-like pattern
 *
 * @param pageSelectors - Array of selectors to check for page readiness
 * @param timeout - Maximum time to wait in milliseconds (default: 3000ms)
 * @returns Promise that resolves when DOM is ready
 */
export function waitForDOMReady(pageSelectors, timeout = 3000) {
    return new Promise((resolve) => {
        // Check if any selector already exists
        const hasExistingElement = pageSelectors.some((selector) => document.querySelector(selector) !== null);
        if (hasExistingElement) {
            // Use requestAnimationFrame to ensure DOM is painted
            requestAnimationFrame(() => {
                resolve();
            });
            return;
        }
        let timeoutId;
        let observer;
        let resolved = false;
        // Cleanup function to prevent memory leaks
        const cleanup = () => {
            if (!resolved) {
                resolved = true;
                clearTimeout(timeoutId);
                observer.disconnect();
            }
        };
        // Set up timeout
        timeoutId = window.setTimeout(() => {
            cleanup();
            // Don't reject - allow initialization to proceed even if selectors not found
            // This handles unknown page types gracefully
            resolve();
        }, timeout);
        // Set up MutationObserver to watch for any selector
        observer = new MutationObserver(() => {
            const hasElement = pageSelectors.some((selector) => document.querySelector(selector) !== null);
            if (hasElement) {
                cleanup();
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
