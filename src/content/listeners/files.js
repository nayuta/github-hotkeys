/**
 * File diff listener for PR Files tab
 * Handles j/k navigation and expand/collapse
 */
import { BaseListener } from './base';
import { querySelectorAll } from '../utils/dom';
import { scrollIntoView } from '../utils/scroll';
import { moveHighlight, unhighlightAll } from '../utils/highlight';
export class FilesListener extends BaseListener {
    constructor() {
        super(...arguments);
        this.files = [];
        this.currentIndex = -1;
    }
    init() {
        this.loadFiles();
        // Focus first file by default
        if (this.files.length > 0) {
            this.setFocus(0);
        }
    }
    loadFiles() {
        // GitHub file diff containers
        this.files = querySelectorAll('div[data-tagsearch-path], div.file, div[id^="diff-"]');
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
            case ' ':
                this.toggleCurrent();
                this.preventDefault(event);
                break;
        }
    }
    navigateDown() {
        if (this.files.length === 0) {
            return;
        }
        const newIndex = Math.min(this.currentIndex + 1, this.files.length - 1);
        this.setFocus(newIndex);
    }
    navigateUp() {
        if (this.files.length === 0) {
            return;
        }
        const newIndex = Math.max(this.currentIndex - 1, 0);
        this.setFocus(newIndex);
    }
    setFocus(index) {
        if (index < 0 || index >= this.files.length) {
            return;
        }
        const oldFile = this.currentIndex >= 0 ? this.files[this.currentIndex] : null;
        const newFile = this.files[index];
        this.currentIndex = index;
        moveHighlight(oldFile, newFile);
        scrollIntoView(newFile);
    }
    toggleCurrent() {
        if (this.currentIndex < 0 || this.currentIndex >= this.files.length) {
            return;
        }
        const file = this.files[this.currentIndex];
        // Find the toggle button (expand/collapse)
        const toggleButton = file.querySelector('button[aria-label*="Toggle"], button.js-details-target');
        if (toggleButton) {
            toggleButton.click();
        }
    }
    destroy() {
        super.destroy();
        unhighlightAll();
    }
}
