/**
 * Home page listener for GitHub activity feed
 * Handles j/k navigation through activity items
 */
import { BaseListener } from './base';
import { querySelectorAll } from '../utils/dom';
import { scrollIntoView } from '../utils/scroll';
import { moveHighlight, unhighlightAll } from '../utils/highlight';
import { logger } from '../utils/logger';
import { saveFocusState, loadFocusState } from '../utils/storage';
export class HomeListener extends BaseListener {
    constructor() {
        super(...arguments);
        this.items = [];
        this.currentIndex = -1;
        // Issue #5 fix: Add MutationObserver to refresh items on DOM changes
        this.observer = null;
    }
    init() {
        logger.info('HomeListener', 'Initializing');
        this.loadItems();
        // Try to restore previous focus state
        const savedIndex = loadFocusState('home');
        const initialIndex = savedIndex !== null && savedIndex < this.items.length ? savedIndex : 0;
        // Focus first item by default (or restored index)
        if (this.items.length > 0) {
            this.setFocus(initialIndex);
        }
        // Issue #5 fix: Watch for dynamic content changes
        this.observeItems();
    }
    loadItems() {
        // GitHub activity feed items
        this.items = querySelectorAll('div[data-hovercard-type], div.news, div[class*="feed-item"]');
        logger.debug('HomeListener', `Loaded ${this.items.length} items`);
    }
    /**
     * Issue #5 fix: Observe DOM changes to refresh item list
     */
    observeItems() {
        const container = document.querySelector('main, .container-lg');
        if (!container) {
            logger.warn('HomeListener', 'Container not found for observation');
            return;
        }
        this.observer = new MutationObserver(() => {
            logger.debug('HomeListener', 'DOM mutation detected, refreshing items');
            const oldLength = this.items.length;
            this.loadItems();
            // If current index is out of bounds, adjust it
            if (this.currentIndex >= this.items.length && this.items.length > 0) {
                this.setFocus(this.items.length - 1);
            }
            else if (oldLength === 0 && this.items.length > 0) {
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
        }
    }
    navigateDown() {
        if (this.items.length === 0) {
            logger.debug('HomeListener', 'No items to navigate');
            return;
        }
        const newIndex = Math.min(this.currentIndex + 1, this.items.length - 1);
        this.setFocus(newIndex);
    }
    navigateUp() {
        if (this.items.length === 0) {
            logger.debug('HomeListener', 'No items to navigate');
            return;
        }
        const newIndex = Math.max(this.currentIndex - 1, 0);
        this.setFocus(newIndex);
    }
    setFocus(index) {
        if (index < 0 || index >= this.items.length) {
            logger.warn('HomeListener', 'Invalid index:', index);
            return;
        }
        // Issue #22 fix: Handle noUncheckedIndexedAccess
        const oldItem = this.currentIndex >= 0 && this.currentIndex < this.items.length
            ? (this.items[this.currentIndex] ?? null)
            : null;
        const newItem = this.items[index];
        if (!newItem) {
            logger.error('HomeListener', 'Item not found at index:', index);
            return;
        }
        this.currentIndex = index;
        moveHighlight(oldItem, newItem, index);
        scrollIntoView(newItem);
        // Save focus state
        saveFocusState('home', index);
        logger.debug('HomeListener', `Focus set to index ${index}`);
    }
    openCurrent() {
        if (this.currentIndex < 0 || this.currentIndex >= this.items.length) {
            logger.warn('HomeListener', 'No item to open');
            return;
        }
        const item = this.items[this.currentIndex];
        if (!item) {
            logger.error('HomeListener', 'Item not found at current index');
            return;
        }
        const link = item.querySelector('a[href]');
        if (link) {
            logger.info('HomeListener', 'Opening item:', link.href);
            window.location.href = link.href;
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
        logger.info('HomeListener', 'Destroyed');
    }
}
