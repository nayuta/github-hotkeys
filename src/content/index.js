/**
 * GitHub Shortcuts V3 - Main Entry Point
 * Modern Chrome extension with Manifest V3
 */
import { detectPageType, GitHubPageType, isGitHubPage } from './router';
import { IssuesListener } from './listeners/issues';
import { CommentsListener } from './listeners/comments';
import { FilesListener } from './listeners/files';
import { HomeListener } from './listeners/home';
class GitHubShortcuts {
    constructor() {
        this.currentListener = null;
        if (!isGitHubPage()) {
            console.log('[GitHub Shortcuts V3] Not on GitHub, extension disabled');
            return;
        }
        this.init();
        this.setupNavigationListener();
    }
    init() {
        const pageType = detectPageType();
        console.log('[GitHub Shortcuts V3] Page type:', pageType);
        // Clean up previous listener
        if (this.currentListener) {
            this.currentListener.destroy();
            this.currentListener = null;
        }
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
    setupKeyboardHandler() {
        document.addEventListener('keydown', (event) => {
            if (this.currentListener) {
                this.currentListener.handleKeydown(event);
            }
        });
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
