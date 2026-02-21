/**
 * GitHub Hotkeys - Main Entry Point
 * Modern Chrome extension with Manifest V3
 */
import { detectPageType, GitHubPageType, isGitHubPage } from './router';
import { createListener } from './listeners/factory';
import { waitForDOMReady } from './utils/dom';
import { logger } from './utils/logger';
import { clearFocusState } from './utils/storage';
class GitHubShortcuts {
    constructor() {
        this.currentListener = null;
        this.keyboardHandler = null;
        // Issue #1 fix: Store URL observer reference for cleanup
        this.urlObserver = null;
        // Issue #4 fix: Store debounce timer as instance variable for cleanup
        this.debounceTimer = null;
        // Issue #6 fix: Single debounced reinit function to prevent duplicate calls
        this.debouncedReinit = null;
        if (!isGitHubPage()) {
            logger.info('Main', 'Not on GitHub, extension disabled');
            return;
        }
        this.init();
        this.setupNavigationListener();
    }
    async init() {
        const pageType = detectPageType();
        logger.info('Main', 'Page type:', GitHubPageType[pageType]);
        // Clean up previous listener
        if (this.currentListener) {
            this.currentListener.destroy();
            this.currentListener = null;
        }
        // Remove old keyboard handler to prevent memory leak
        if (this.keyboardHandler) {
            document.removeEventListener('keydown', this.keyboardHandler, { capture: true });
            this.keyboardHandler = null;
        }
        // Wait for DOM to be ready based on page type
        // Issue #2 fix: Update selectors to match actual listener selectors
        await this.waitForPageReady(pageType);
        // Issue #20 fix: Use factory pattern for cleaner initialization
        this.currentListener = createListener(pageType);
        // If no listener created (unsupported page type), return early
        if (!this.currentListener) {
            return;
        }
        // Initialize the listener
        this.currentListener.init();
        // Set up keyboard event handler
        this.setupKeyboardHandler();
        logger.info('Main', 'Initialized successfully');
    }
    /**
     * Wait for page-specific DOM elements to be ready
     * Prevents race conditions during SPA navigation
     * Issue #2 fix: Match selectors to actual listener selectors
     */
    async waitForPageReady(pageType) {
        const selectors = {
            [GitHubPageType.HOME]: ['div[data-hovercard-type]', 'div.news', 'div[class*="feed-item"]'],
            // Issue #2 fix: Updated selectors to match IssuesListener
            [GitHubPageType.ISSUES]: [
                'div[data-id]',
                'div.Box-row',
                'div[id^="issue_"]',
                'div[id^="pull_request_"]',
            ],
            [GitHubPageType.PULLS]: [
                'div[data-id]',
                'div.Box-row',
                'div[id^="issue_"]',
                'div[id^="pull_request_"]',
            ],
            [GitHubPageType.ISSUE]: [],
            [GitHubPageType.PULL]: [],
            [GitHubPageType.PULL_FILES]: [],
            [GitHubPageType.UNKNOWN]: [],
        };
        const pageSelectors = selectors[pageType] || [];
        if (pageSelectors.length > 0) {
            try {
                await waitForDOMReady(pageSelectors, 3000);
            }
            catch (_error) {
                logger.warn('Main', 'DOM readiness check timed out, proceeding anyway');
            }
        }
    }
    /**
     * Setup keyboard event handler
     * Issue #3 fix: Add error boundary to prevent one listener error from crashing extension
     */
    setupKeyboardHandler() {
        // Store handler reference for cleanup
        this.keyboardHandler = (event) => {
            try {
                if (this.currentListener) {
                    this.currentListener.handleKeydown(event);
                }
            }
            catch (_error) {
                logger.error('Main', 'Keyboard handler error:', _error);
                // Don't rethrow - prevent extension crash
            }
        };
        document.addEventListener('keydown', this.keyboardHandler, { capture: true });
    }
    /**
     * Setup navigation listeners for SPA navigation
     * Issue #6 fix: Debounce at event handler level to prevent duplicate reinit
     */
    setupNavigationListener() {
        logger.info('Main', 'Setting up navigation listeners');
        // Issue #6 fix: Create single debounced reinit function
        this.debouncedReinit = () => {
            if (this.debounceTimer) {
                clearTimeout(this.debounceTimer);
            }
            this.debounceTimer = window.setTimeout(() => {
                logger.info('Main', 'Reinitializing after navigation');
                this.init();
            }, 100);
        };
        // Listen for navigation events (SPA navigation)
        // All events use the same debounced function to prevent duplicates
        window.addEventListener('popstate', this.debouncedReinit);
        document.addEventListener('pjax:end', this.debouncedReinit);
        document.addEventListener('turbo:load', this.debouncedReinit);
        document.addEventListener('soft-nav:end', this.debouncedReinit);
        // Catch-all: Monitor URL changes with MutationObserver as fallback
        let lastUrl = location.href;
        // Issue #1 fix: Store observer reference for cleanup
        this.urlObserver = new MutationObserver(() => {
            const url = location.href;
            if (url !== lastUrl) {
                logger.debug('Main', 'URL changed:', lastUrl, '->', url);
                lastUrl = url;
                // Clear focus state on navigation
                clearFocusState();
                // Use debounced reinit
                if (this.debouncedReinit) {
                    this.debouncedReinit();
                }
            }
        });
        this.urlObserver.observe(document, { subtree: true, childList: true });
    }
    /**
     * Cleanup method to prevent memory leaks
     * Issue #1, #4 fix: Disconnect observers and clear timers
     */
    destroy() {
        logger.info('Main', 'Destroying GitHubShortcuts instance');
        // Cleanup current listener
        if (this.currentListener) {
            this.currentListener.destroy();
            this.currentListener = null;
        }
        // Remove keyboard handler
        if (this.keyboardHandler) {
            document.removeEventListener('keydown', this.keyboardHandler, { capture: true });
            this.keyboardHandler = null;
        }
        // Issue #1 fix: Disconnect URL observer
        if (this.urlObserver) {
            this.urlObserver.disconnect();
            this.urlObserver = null;
        }
        // Issue #4 fix: Clear debounce timer
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = null;
        }
        // Clear focus state
        clearFocusState();
    }
}
// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new GitHubShortcuts();
    });
}
else {
    new GitHubShortcuts();
}
