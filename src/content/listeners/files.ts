/**
 * File diff listener for PR Files tab
 * Handles expand/collapse
 */

import { BaseListener } from './base';
import { querySelectorAll } from '../utils/dom';
import { scrollIntoView } from '../utils/scroll';
import { moveHighlight, unhighlightAll } from '../utils/highlight';

export class FilesListener extends BaseListener {
  private files: HTMLElement[] = [];
  private currentIndex: number = -1;

  init(): void {
    this.loadFiles();
    // Focus first file by default
    if (this.files.length > 0) {
      this.setFocus(0);
    }
  }

  private loadFiles(): void {
    // GitHub file diff containers
    this.files = querySelectorAll<HTMLElement>(
      'div[data-tagsearch-path], div.file, div[id^="diff-"]'
    );
  }

  handleKeydown(event: KeyboardEvent): void {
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

  private setFocus(index: number): void {
    if (index < 0 || index >= this.files.length) {
      return;
    }

    const oldFile = this.currentIndex >= 0 ? this.files[this.currentIndex] : null;
    const newFile = this.files[index];

    this.currentIndex = index;
    moveHighlight(oldFile, newFile);
    scrollIntoView(newFile);
  }

  private toggleCurrent(): void {
    if (this.currentIndex < 0 || this.currentIndex >= this.files.length) {
      return;
    }

    const file = this.files[this.currentIndex];

    // Find the toggle button (expand/collapse)
    const toggleButton = file.querySelector<HTMLButtonElement>(
      'button[aria-label*="Toggle"], button.js-details-target'
    );

    if (toggleButton) {
      toggleButton.click();
    }
  }

  destroy(): void {
    super.destroy();
    unhighlightAll();
  }
}
