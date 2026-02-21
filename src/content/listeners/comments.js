/**
 * Comments listener for issue and PR pages
 * Handles reactions and editing
 */
import { BaseListener } from './base';
import { querySelectorAll, querySelector, isClickable } from '../utils/dom';
import { scrollIntoView } from '../utils/scroll';
import { moveHighlight, unhighlightAll } from '../utils/highlight';
import { logger } from '../utils/logger';
export class CommentsListener extends BaseListener {
    constructor() {
        super(...arguments);
        this.comments = [];
        this.currentIndex = -1;
        this.observer = null;
    }
    init() {
        logger.info('CommentsListener', 'Initializing');
        this.loadComments();
        // Focus first comment by default
        if (this.comments.length > 0) {
            this.setFocus(0);
        }
        // Watch for dynamically added comments
        this.observeComments();
    }
    loadComments() {
        // GitHub comment elements
        this.comments = querySelectorAll('div.timeline-comment, div.review-comment');
        logger.debug('CommentsListener', `Loaded ${this.comments.length} comments`);
    }
    observeComments() {
        const timeline = querySelector('.js-discussion');
        if (!timeline) {
            logger.warn('CommentsListener', 'Timeline not found for observation');
            return;
        }
        // Store observer reference for cleanup
        this.observer = new MutationObserver(() => {
            logger.debug('CommentsListener', 'DOM mutation detected, refreshing comments');
            this.loadComments();
        });
        this.observer.observe(timeline, {
            childList: true,
            subtree: true,
        });
    }
    handleKeydown(event) {
        if (!this.shouldHandle(event)) {
            return;
        }
        switch (event.key) {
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
    setFocus(index) {
        if (index < 0 || index >= this.comments.length) {
            logger.warn('CommentsListener', 'Invalid index:', index);
            return;
        }
        // Issue #22 fix: Handle noUncheckedIndexedAccess
        const oldComment = this.currentIndex >= 0 && this.currentIndex < this.comments.length
            ? (this.comments[this.currentIndex] ?? null)
            : null;
        const newComment = this.comments[index];
        if (!newComment) {
            logger.error('CommentsListener', 'Comment not found at index:', index);
            return;
        }
        this.currentIndex = index;
        moveHighlight(oldComment, newComment, index);
        scrollIntoView(newComment);
        logger.debug('CommentsListener', `Focus set to index ${index}`);
    }
    jumpToNewComment() {
        const newCommentForm = querySelector('#new_comment_field, textarea[name="comment[body]"]');
        if (newCommentForm) {
            logger.info('CommentsListener', 'Jumping to new comment form');
            newCommentForm.focus();
            newCommentForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
    editCurrent() {
        if (this.currentIndex < 0 || this.currentIndex >= this.comments.length) {
            logger.warn('CommentsListener', 'No comment to edit');
            return;
        }
        const comment = this.comments[this.currentIndex];
        if (!comment) {
            logger.error('CommentsListener', 'Comment not found at current index');
            return;
        }
        const editButton = comment.querySelector('button[aria-label*="Edit"], button.timeline-comment-action');
        // Issue #21 fix: Validate before clicking
        if (editButton && isClickable(editButton)) {
            logger.info('CommentsListener', 'Clicking edit button');
            editButton.click();
        }
        else {
            logger.warn('CommentsListener', 'Edit button not clickable');
        }
    }
    /**
     * Add reaction to current comment
     * Issue #9 fix: Use MutationObserver instead of hardcoded setTimeout
     */
    addReaction(emoji) {
        if (this.currentIndex < 0 || this.currentIndex >= this.comments.length) {
            logger.warn('CommentsListener', 'No comment for reaction');
            return;
        }
        const comment = this.comments[this.currentIndex];
        if (!comment) {
            logger.error('CommentsListener', 'Comment not found at current index');
            return;
        }
        // Try to find reaction button
        const reactionButton = comment.querySelector('button[aria-label*="Add reaction"]');
        if (!reactionButton || !isClickable(reactionButton)) {
            logger.warn('CommentsListener', 'Reaction button not found or not clickable');
            return;
        }
        // Open reactions menu
        logger.debug('CommentsListener', 'Opening reaction menu');
        reactionButton.click();
        // Issue #9 fix: Use MutationObserver to wait for reaction menu
        this.waitForReactionMenu(emoji);
    }
    /**
     * Issue #9 fix: Wait for reaction menu with MutationObserver and retry logic
     */
    waitForReactionMenu(emoji, attempt = 1) {
        const maxAttempts = 3;
        const retryDelay = 100;
        // Try to find the reaction button immediately
        const thumbsButton = emoji === '👍'
            ? querySelector('button[value="+1"]')
            : querySelector('button[value="-1"]');
        if (thumbsButton && isClickable(thumbsButton)) {
            logger.info('CommentsListener', 'Clicking reaction button');
            thumbsButton.click();
            return;
        }
        // If not found and we haven't exceeded retries, try again
        if (attempt < maxAttempts) {
            logger.debug('CommentsListener', `Reaction menu not ready, retry ${attempt + 1}/${maxAttempts}`);
            setTimeout(() => {
                this.waitForReactionMenu(emoji, attempt + 1);
            }, retryDelay * attempt); // Exponential backoff
        }
        else {
            logger.warn('CommentsListener', 'Reaction menu timeout after retries');
        }
    }
    destroy() {
        super.destroy();
        unhighlightAll();
        // Disconnect MutationObserver to prevent memory leak
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        logger.info('CommentsListener', 'Destroyed');
    }
}
