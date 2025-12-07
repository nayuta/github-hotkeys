/**
 * Page router for GitHub Shortcuts V3
 * Detects current GitHub page type based on URL
 */
export var GitHubPageType;
(function (GitHubPageType) {
    GitHubPageType["HOME"] = "HOME";
    GitHubPageType["ISSUES"] = "ISSUES";
    GitHubPageType["PULLS"] = "PULLS";
    GitHubPageType["ISSUE"] = "ISSUE";
    GitHubPageType["PULL"] = "PULL";
    GitHubPageType["PULL_FILES"] = "PULL_FILES";
    GitHubPageType["UNKNOWN"] = "UNKNOWN";
})(GitHubPageType || (GitHubPageType = {}));
/**
 * Detect the current GitHub page type
 */
export function detectPageType() {
    const path = window.location.pathname;
    // Home page
    if (path === '/' || path === '') {
        return GitHubPageType.HOME;
    }
    // Issues list (repo or user)
    if (path.includes('/issues') && !path.match(/\/issues\/\d+/)) {
        return GitHubPageType.ISSUES;
    }
    // Pull requests list (repo or user)
    if (path.includes('/pulls') && !path.match(/\/pull\/\d+/)) {
        return GitHubPageType.PULLS;
    }
    // Individual issue page
    if (path.match(/\/issues\/\d+/)) {
        return GitHubPageType.ISSUE;
    }
    // Individual pull request page - Files tab
    if (path.match(/\/pull\/\d+\/files/)) {
        return GitHubPageType.PULL_FILES;
    }
    // Individual pull request page - Conversation tab
    if (path.match(/\/pull\/\d+/)) {
        return GitHubPageType.PULL;
    }
    return GitHubPageType.UNKNOWN;
}
/**
 * Check if we're on a GitHub page
 */
export function isGitHubPage() {
    return window.location.hostname === 'github.com';
}
