/**
 * File diff listener for PR Files tab
 * Handles expand/collapse
 */
import { BaseListener } from './base';
import { querySelectorAll, querySelector, isClickable } from '../utils/dom';
import { scrollIntoView } from '../utils/scroll';
import { moveHighlight, unhighlightAll } from '../utils/highlight';
import { logger } from '../utils/logger';
export class FilesListener extends BaseListener {
    constructor() {
        super(...arguments);
        this.files = [];
        this.currentIndex = -1;
        // Issue #5 fix: Add MutationObserver to refresh files on DOM changes
        this.observer = null;
    }
    init() {
        logger.info('FilesListener', 'Initializing');
        this.loadFiles();
        // Focus first file by default
        if (this.files.length > 0) {
            this.setFocus(0);
        }
        // Issue #5 fix: Watch for dynamic content changes
        this.observeFiles();
    }
    loadFiles() {
        // GitHub file diff containers
        this.files = querySelectorAll('div[data-tagsearch-path], div.file, div[id^="diff-"]');
        logger.debug('FilesListener', `Loaded ${this.files.length} files`);
    }
    /**
     * Issue #5 fix: Observe DOM changes to refresh file list
     */
    observeFiles() {
        const container = querySelector('#files, main');
        if (!container) {
            logger.warn('FilesListener', 'Container not found for observation');
            return;
        }
        this.observer = new MutationObserver(() => {
            logger.debug('FilesListener', 'DOM mutation detected, refreshing files');
            const oldLength = this.files.length;
            this.loadFiles();
            // If current index is out of bounds, adjust it
            if (this.currentIndex >= this.files.length && this.files.length > 0) {
                this.setFocus(this.files.length - 1);
            }
            else if (oldLength === 0 && this.files.length > 0) {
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
            case ' ':
                this.toggleCurrent();
                this.preventDefault(event);
                break;
        }
    }
    setFocus(index) {
        if (index < 0 || index >= this.files.length) {
            logger.warn('FilesListener', 'Invalid index:', index);
            return;
        }
        // Issue #22 fix: Handle noUncheckedIndexedAccess
        const oldFile = this.currentIndex >= 0 && this.currentIndex < this.files.length
            ? (this.files[this.currentIndex] ?? null)
            : null;
        const newFile = this.files[index];
        if (!newFile) {
            logger.error('FilesListener', 'File not found at index:', index);
            return;
        }
        this.currentIndex = index;
        moveHighlight(oldFile, newFile, index);
        scrollIntoView(newFile);
        logger.debug('FilesListener', `Focus set to index ${index}`);
    }
    toggleCurrent() {
        if (this.currentIndex < 0 || this.currentIndex >= this.files.length) {
            logger.warn('FilesListener', 'No file to toggle');
            return;
        }
        const file = this.files[this.currentIndex];
        if (!file) {
            logger.error('FilesListener', 'File not found at current index');
            return;
        }
        // Find the toggle button (expand/collapse)
        const toggleButton = file.querySelector('button[aria-label*="Toggle"], button.js-details-target');
        // Issue #21 fix: Validate before clicking
        if (toggleButton && isClickable(toggleButton)) {
            logger.info('FilesListener', 'Toggling file diff');
            toggleButton.click();
        }
        else {
            logger.warn('FilesListener', 'Toggle button not found or not clickable');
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
        logger.info('FilesListener', 'Destroyed');
    }
}
