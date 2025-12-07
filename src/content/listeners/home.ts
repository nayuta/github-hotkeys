/**
 * Home page listener for GitHub activity feed
 * Handles j/k navigation through activity items
 */

import { BaseListener } from './base';
import { querySelectorAll } from '../utils/dom';
import { scrollIntoView } from '../utils/scroll';
import { moveHighlight, unhighlightAll } from '../utils/highlight';

export class HomeListener extends BaseListener {
  private items: HTMLElement[] = [];
  private currentIndex: number = -1;

  init(): void {
    this.loadItems();
    // Focus first item by default
    if (this.items.length > 0) {
      this.setFocus(0);
    }
  }

  private loadItems(): void {
    // GitHub activity feed items
    this.items = querySelectorAll<HTMLElement>(
      'div[data-hovercard-type], div.news, div[class*="feed-item"]'
    );
  }

  handleKeydown(event: KeyboardEvent): void {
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

  private navigateDown(): void {
    if (this.items.length === 0) {
      return;
    }

    const newIndex = Math.min(this.currentIndex + 1, this.items.length - 1);
    this.setFocus(newIndex);
  }

  private navigateUp(): void {
    if (this.items.length === 0) {
      return;
    }

    const newIndex = Math.max(this.currentIndex - 1, 0);
    this.setFocus(newIndex);
  }

  private setFocus(index: number): void {
    if (index < 0 || index >= this.items.length) {
      return;
    }

    const oldItem = this.currentIndex >= 0 ? this.items[this.currentIndex] : null;
    const newItem = this.items[index];

    this.currentIndex = index;
    moveHighlight(oldItem, newItem);
    scrollIntoView(newItem);
  }

  private openCurrent(): void {
    if (this.currentIndex < 0 || this.currentIndex >= this.items.length) {
      return;
    }

    const item = this.items[this.currentIndex];
    const link = item.querySelector<HTMLAnchorElement>('a[href]');

    if (link) {
      window.location.href = link.href;
    }
  }

  destroy(): void {
    super.destroy();
    unhighlightAll();
  }
}
