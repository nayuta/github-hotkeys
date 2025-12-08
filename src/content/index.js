/**
 * GitHub Shortcuts V3 - Main Entry Point
 * Modern Chrome extension with Manifest V3
 */
import { detectPageType, GitHubPageType, isGitHubPage } from './router';
import { IssuesListener } from './listeners/issues';
import { CommentsListener } from './listeners/comments';
import { FilesListener } from './listeners/files';
import { HomeListener } from './listeners/home';
import { waitForDOMReady } from './utils/dom';
class GitHubShortcuts {
    constructor() {
        this.currentListener = null;
        this.keyboardHandler = null;
        if (!isGitHubPage()) {
            console.log('[GitHub Shortcuts V3] Not on GitHub, extension disabled');
            return;
        }
        this.init();
        this.setupNavigationListener();
    }
    async init() {
        const pageType = detectPageType();
        console.log('[GitHub Shortcuts V3] Page type:', pageType);
        // Clean up previous listener
        if (this.currentListener) {
            this.currentListener.destroy();
            this.currentListener = null;
        }
        // Remove old keyboard handler to prevent memory leak
        if (this.keyboardHandler) {
            document.removeEventListener('keydown', this.keyboardHandler);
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
                this.currentListener = new CommentsListener();
                break;
            case GitHubPageType.PULL_FILES:
                this.currentListener = new FilesListener();
                break;
            default:
                console.log('[GitHub Shortcuts V3] Unknown page type, no listener loaded');
                return;
        }
        // Initialize the listener
        this.currentListener.init();
        // Set up keyboard event handler
        this.setupKeyboardHandler();
        console.log('[GitHub Shortcuts V3] Initialized successfully');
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
                'div[data-id]',
                'div.Box-row',
                'div[id^="issue_"]',
            ],
            [GitHubPageType.PULLS]: [
                'div[data-id]',
                'div.Box-row',
                'div[id^="pull_request_"]',
            ],
            [GitHubPageType.ISSUE]: [
                'div.timeline-comment',
                '.js-discussion',
            ],
            [GitHubPageType.PULL]: [
                'div.timeline-comment',
                '.js-discussion',
            ],
            [GitHubPageType.PULL_FILES]: [
                'div[data-tagsearch-path]',
                'div.file',
                'div[id^="diff-"]',
            ],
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
        document.addEventListener('keydown', this.keyboardHandler);
    }
    setupNavigationListener() {
        // Listen for navigation events (SPA navigation)
        window.addEventListener('popstate', () => {
            console.log('[GitHub Shortcuts V3] Navigation detected, reinitializing...');
            this.init();
        });
        // Also listen for GitHub's pjax navigation
        document.addEventListener('pjax:end', () => {
            console.log('[GitHub Shortcuts V3] PJAX navigation detected, reinitializing...');
            this.init();
        });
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
