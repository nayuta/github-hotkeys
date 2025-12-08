/**
 * Comments listener for issue and PR pages
 * Handles j/k navigation, reactions, and editing
 */

import { BaseListener } from './base';
import { querySelectorAll, querySelector } from '../utils/dom';
import { scrollIntoView } from '../utils/scroll';
import { moveHighlight, unhighlightAll } from '../utils/highlight';

export class CommentsListener extends BaseListener {
  private comments: HTMLElement[] = [];
  private currentIndex: number = -1;
  private observer: MutationObserver | null = null;

  init(): void {
    this.loadComments();
    // Focus first comment by default
    if (this.comments.length > 0) {
      this.setFocus(0);
    }

    // Watch for dynamically added comments
    this.observeComments();
  }

  private loadComments(): void {
    // GitHub comment elements
    this.comments = querySelectorAll<HTMLElement>(
      'div.timeline-comment, div.review-comment'
    );
  }

  private observeComments(): void {
    const timeline = querySelector('.js-discussion');
    if (!timeline) {
      return;
    }

    // Store observer reference for cleanup
    this.observer = new MutationObserver(() => {
      this.loadComments();
    });

    this.observer.observe(timeline, {
      childList: true,
      subtree: true,
    });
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
      case 'n':
        this.jumpToNewComment();
        this.preventDefault(event);
        break;
      case 'e':
        this.editCurrent();
        this.preventDefault(event);
        break;
      case '+':
      case '=':
        this.addReaction('👍');
        this.preventDefault(event);
        break;
      case '-':
        this.addReaction('👎');
        this.preventDefault(event);
        break;
    }
  }

  private navigateDown(): void {
    if (this.comments.length === 0) {
      return;
    }

    const newIndex = Math.min(this.currentIndex + 1, this.comments.length - 1);
    this.setFocus(newIndex);
  }

  private navigateUp(): void {
    if (this.comments.length === 0) {
      return;
    }

    const newIndex = Math.max(this.currentIndex - 1, 0);
    this.setFocus(newIndex);
  }

  private setFocus(index: number): void {
    if (index < 0 || index >= this.comments.length) {
      return;
    }

    const oldComment = this.currentIndex >= 0 ? this.comments[this.currentIndex] : null;
    const newComment = this.comments[index];

    this.currentIndex = index;
    moveHighlight(oldComment, newComment);
    scrollIntoView(newComment);
  }

  private jumpToNewComment(): void {
    const newCommentForm = querySelector<HTMLElement>('#new_comment_field, textarea[name="comment[body]"]');
    if (newCommentForm) {
      newCommentForm.focus();
      newCommentForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  private editCurrent(): void {
    if (this.currentIndex < 0 || this.currentIndex >= this.comments.length) {
      return;
    }

    const comment = this.comments[this.currentIndex];
    const editButton = comment.querySelector<HTMLButtonElement>(
      'button[aria-label*="Edit"], button.timeline-comment-action'
    );

    if (editButton) {
      editButton.click();
    }
  }

  private addReaction(emoji: string): void {
    if (this.currentIndex < 0 || this.currentIndex >= this.comments.length) {
      return;
    }

    const comment = this.comments[this.currentIndex];

    // Try to find reaction button
    const reactionButton = comment.querySelector<HTMLButtonElement>(
      'button[aria-label*="Add reaction"]'
    );

    if (reactionButton) {
      // Open reactions menu
      reactionButton.click();

      // Find the specific reaction button (this is a simplified approach)
      // In reality, GitHub's reaction UI might need more complex handling
      setTimeout(() => {
        const thumbsButton = emoji === '👍'
          ? querySelector<HTMLButtonElement>('button[value="+1"]')
          : querySelector<HTMLButtonElement>('button[value="-1"]');

        if (thumbsButton) {
          thumbsButton.click();
        }
      }, 100);
    }
  }

  destroy(): void {
    super.destroy();
    unhighlightAll();

    // Disconnect MutationObserver to prevent memory leak
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}
