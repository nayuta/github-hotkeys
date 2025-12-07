/**
 * Issues and Pull Requests list listener
 * Handles j/k navigation and pagination
 */
import { BaseListener } from './base';
import { querySelectorAll, querySelector } from '../utils/dom';
import { scrollIntoView } from '../utils/scroll';
import { moveHighlight, unhighlightAll } from '../utils/highlight';
export class IssuesListener extends BaseListener {
    constructor() {
        super(...arguments);
        this.items = [];
        this.currentIndex = -1;
    }
    init() {
        this.loadItems();
        // Focus first item by default
        if (this.items.length > 0) {
            this.setFocus(0);
        }
    }
    loadItems() {
        // GitHub issues/PR list items
        this.items = querySelectorAll('div[data-id], div.Box-row, div[id^="issue_"], div[id^="pull_request_"]').filter((item) => {
            // Filter out non-issue/PR items
            return item.querySelector('a[data-hovercard-type="issue"], a[data-hovercard-type="pull_request"]') !== null;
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
            return;
        }
        const newIndex = Math.min(this.currentIndex + 1, this.items.length - 1);
        this.setFocus(newIndex);
    }
    navigateUp() {
        if (this.items.length === 0) {
            return;
        }
        const newIndex = Math.max(this.currentIndex - 1, 0);
        this.setFocus(newIndex);
    }
    setFocus(index) {
        if (index < 0 || index >= this.items.length) {
            return;
        }
        const oldItem = this.currentIndex >= 0 ? this.items[this.currentIndex] : null;
        const newItem = this.items[index];
        this.currentIndex = index;
        moveHighlight(oldItem, newItem);
        scrollIntoView(newItem);
    }
    openCurrent() {
        if (this.currentIndex < 0 || this.currentIndex >= this.items.length) {
            return;
        }
        const item = this.items[this.currentIndex];
        const link = item.querySelector('a[data-hovercard-type="issue"], a[data-hovercard-type="pull_request"]');
        if (link) {
            window.location.href = link.href;
        }
    }
    nextPage() {
        const nextButton = querySelector('a[rel="next"]');
        if (nextButton) {
            window.location.href = nextButton.href;
        }
    }
    previousPage() {
        const prevButton = querySelector('a[rel="prev"]');
        if (prevButton) {
            window.location.href = prevButton.href;
        }
    }
    destroy() {
        super.destroy();
        unhighlightAll();
    }
}
