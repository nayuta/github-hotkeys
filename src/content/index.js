/**
 * GitHub Hotkeys - Main Entry Point
 * Modern Chrome extension with Manifest V3
 */
import { detectPageType, GitHubPageType, isGitHubPage } from './router';
import { IssuesListener } from './listeners/issues';
import { HomeListener } from './listeners/home';
import { waitForDOMReady } from './utils/dom';
class GitHubShortcuts {
    constructor() {
        this.currentListener = null;
        this.keyboardHandler = null;
        if (!isGitHubPage()) {
            console.log('[GitHub Hotkeys] Not on GitHub, extension disabled');
            return;
        }
        this.init();
        this.setupNavigationListener();
    }
    async init() {
        const pageType = detectPageType();
        console.log('[GitHub Hotkeys] Page type:', pageType);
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
        await this.waitForPageReady(pageType);
        // Create appropriate listener based on page type
        switch (pageType) {
            case GitHubPageType.HOME:
                this.currentListener = new HomeListener();
                break;
            case GitHubPageType.ISSUES:
            case GitHubPageType.PULLS:
                this.currentListener = new IssuesListener();
                break;
            case GitHubPageType.ISSUE:
            case GitHubPageType.PULL:
            case GitHubPageType.PULL_FILES:
                // Disable extension on individual issue/PR pages
                console.log('[GitHub Hotkeys] Individual issue/PR page detected, extension disabled');
                return;
            default:
                // Silently skip pages we don't support (repo home, settings, etc.)
                return;
        }
        // Initialize the listener
        this.currentListener.init();
        // Set up keyboard event handler
        this.setupKeyboardHandler();
        console.log('[GitHub Hotkeys] Initialized successfully');
    }
    /**
     * Wait for page-specific DOM elements to be ready
     * Prevents race conditions during SPA navigation
     */
    async waitForPageReady(pageType) {
        const selectors = {
            [GitHubPageType.HOME]: [
                'div[data-hovercard-type]',
                'div.news',
                'div[class*="feed-item"]',
            ],
            [GitHubPageType.ISSUES]: [
                '.Box-row.js-navigation-item',
                '.js-navigation-container',
            ],
            [GitHubPageType.PULLS]: [
                '.Box-row.js-navigation-item',
                '.js-navigation-container',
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
            catch (error) {
                console.warn('[GitHub Shortcuts V3] DOM readiness check timed out, proceeding anyway');
            }
        }
    }
    setupKeyboardHandler() {
        // Store handler reference for cleanup
        this.keyboardHandler = (event) => {
            if (this.currentListener) {
                this.currentListener.handleKeydown(event);
            }
        };
        document.addEventListener('keydown', this.keyboardHandler, { capture: true });
    }
    setupNavigationListener() {
        console.log('[GitHub Hotkeys] Setting up navigation listeners');
        // Listen for navigation events (SPA navigation)
        window.addEventListener('popstate', () => {
            console.log('[GitHub Hotkeys] POPSTATE event detected, reinitializing...');
            this.init();
        });
        // Also listen for GitHub's pjax navigation
        document.addEventListener('pjax:end', () => {
            console.log('[GitHub Hotkeys] PJAX:END event detected, reinitializing...');
            this.init();
        });
        // GitHub might be using turbo navigation now
        document.addEventListener('turbo:load', () => {
            console.log('[GitHub Hotkeys] TURBO:LOAD event detected, reinitializing...');
            this.init();
        });
        // Also listen for soft-nav (GitHub's modern navigation)
        document.addEventListener('soft-nav:end', () => {
            console.log('[GitHub Hotkeys] SOFT-NAV:END event detected, reinitializing...');
            this.init();
        });
        // Catch-all: Monitor URL changes with MutationObserver as fallback
        let lastUrl = location.href;
        let debounceTimer = null;
        new MutationObserver(() => {
            const url = location.href;
            if (url !== lastUrl) {
                console.log('[GitHub Hotkeys] URL changed detected! Old:', lastUrl, 'New:', url);
                lastUrl = url;
                // Debounce to prevent multiple rapid reinitializations
                if (debounceTimer) {
                    clearTimeout(debounceTimer);
                }
                debounceTimer = window.setTimeout(() => {
                    this.init();
                }, 100);
            }
        }).observe(document, { subtree: true, childList: true });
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
