/**
 * Issues and Pull Requests list listener
 * Handles j/k navigation and pagination
 */
import { BaseListener } from './base';
import { querySelectorAll, querySelector } from '../utils/dom';
import { scrollIntoView } from '../utils/scroll';
import { moveHighlight, unhighlightAll } from '../utils/highlight';
import { logger } from '../utils/logger';
import { saveFocusState, loadFocusState } from '../utils/storage';
export class IssuesListener extends BaseListener {
    constructor() {
        super(...arguments);
        this.items = [];
        this.currentIndex = -1;
        // Issue #5 fix: Add MutationObserver to refresh items on DOM changes
        this.observer = null;
    }
    init() {
        logger.info('IssuesListener', 'Initializing');
        this.loadItems();
        // Try to restore previous focus state
        const savedIndex = loadFocusState('issues');
        const initialIndex = savedIndex !== null && savedIndex < this.items.length ? savedIndex : 0;
        // Focus first item by default (or restored index)
        if (this.items.length > 0) {
            this.setFocus(initialIndex);
        }
        // Issue #5 fix: Watch for dynamic content changes (infinite scroll, filtering, sorting)
        this.observeItems();
    }
    loadItems() {
        // GitHub issues/PR list items
        this.items = querySelectorAll('div[data-id], div.Box-row, div[id^="issue_"], div[id^="pull_request_"]').filter((item) => {
            // Filter out non-issue/PR items
            return (item.querySelector('a[data-hovercard-type="issue"], a[data-hovercard-type="pull_request"]') !== null);
        });
        logger.debug('IssuesListener', `Loaded ${this.items.length} items`);
    }
    /**
     * Issue #5 fix: Observe DOM changes to refresh item list
     * Handles infinite scroll, filtering, and sorting
     */
    observeItems() {
        const container = querySelector('.js-navigation-container, main');
        if (!container) {
            logger.warn('IssuesListener', 'Container not found for observation');
            return;
        }
        this.observer = new MutationObserver(() => {
            logger.debug('IssuesListener', 'DOM mutation detected, refreshing items');
            const oldLength = this.items.length;
            this.loadItems();
            // If current index is out of bounds, adjust it
            if (this.currentIndex >= this.items.length && this.items.length > 0) {
                this.setFocus(this.items.length - 1);
            }
            else if (oldLength === 0 && this.items.length > 0) {
                // New items loaded (e.g., infinite scroll)
                this.setFocus(0);
            }
        });
        this.observer.observe(container, {
            childList: true,
            subtree: true,
        });
    }
    handleKeydown(event) {
        if (!this.shouldHandle(event)) {
            return;
        }
        switch (event.key) {
            case 'j':
                this.navigateDown();
                this.preventDefault(event);
                break;
            case 'k':
                this.navigateUp();
                this.preventDefault(event);
                break;
            case 'Enter':
                this.openCurrent();
                this.preventDefault(event);
                break;
            case 'ArrowRight':
                this.nextPage();
                this.preventDefault(event);
                break;
            case 'ArrowLeft':
                this.previousPage();
                this.preventDefault(event);
                break;
        }
    }
    navigateDown() {
        if (this.items.length === 0) {
            logger.debug('IssuesListener', 'No items to navigate');
            return;
        }
        const newIndex = Math.min(this.currentIndex + 1, this.items.length - 1);
        this.setFocus(newIndex);
    }
    navigateUp() {
        if (this.items.length === 0) {
            logger.debug('IssuesListener', 'No items to navigate');
            return;
        }
        const newIndex = Math.max(this.currentIndex - 1, 0);
        this.setFocus(newIndex);
    }
    setFocus(index) {
        if (index < 0 || index >= this.items.length) {
            logger.warn('IssuesListener', 'Invalid index:', index);
            return;
        }
        // Issue #22 fix: Handle noUncheckedIndexedAccess - items[index] could be undefined
        const oldItem = this.currentIndex >= 0 && this.currentIndex < this.items.length
            ? (this.items[this.currentIndex] ?? null)
            : null;
        const newItem = this.items[index];
        if (!newItem) {
            logger.error('IssuesListener', 'Item not found at index:', index);
            return;
        }
        this.currentIndex = index;
        moveHighlight(oldItem, newItem, index);
        scrollIntoView(newItem);
        // Save focus state
        saveFocusState('issues', index);
        logger.debug('IssuesListener', `Focus set to index ${index}`);
    }
    openCurrent() {
        if (this.currentIndex < 0 || this.currentIndex >= this.items.length) {
            logger.warn('IssuesListener', 'No item to open');
            return;
        }
        const item = this.items[this.currentIndex];
        if (!item) {
            logger.error('IssuesListener', 'Item not found at current index');
            return;
        }
        const link = item.querySelector('a[data-hovercard-type="issue"], a[data-hovercard-type="pull_request"]');
        if (link) {
            logger.info('IssuesListener', 'Opening issue/PR:', link.href);
            window.location.href = link.href;
        }
    }
    nextPage() {
        const nextButton = querySelector('a[rel="next"]');
        if (nextButton) {
            logger.info('IssuesListener', 'Navigating to next page');
            window.location.href = nextButton.href;
        }
    }
    previousPage() {
        const prevButton = querySelector('a[rel="prev"]');
        if (prevButton) {
            logger.info('IssuesListener', 'Navigating to previous page');
            window.location.href = prevButton.href;
        }
    }
    destroy() {
        super.destroy();
        unhighlightAll();
        // Disconnect observer to prevent memory leak
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        logger.info('IssuesListener', 'Destroyed');
    }
}
