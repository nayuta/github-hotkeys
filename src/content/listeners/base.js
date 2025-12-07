/**
 * Abstract base listener class for GitHub Shortcuts V3
 * All page-specific listeners extend this class
 */
import { isTyping } from '../utils/dom';
export class BaseListener {
    constructor() {
        this.enabled = true;
    }
    /**
     * Initialize the listener
     * Subclasses can override for custom initialization
     */
    init() {
        // Default: do nothing
    }
    /**
     * Cleanup when listener is destroyed
     * Subclasses can override for custom cleanup
     */
    destroy() {
        this.enabled = false;
    }
    /**
     * Check if keyboard shortcuts should be processed
     */
    shouldHandle(event) {
        // Don't handle if user is typing
        if (isTyping(event.target)) {
            return false;
        }
        // Don't handle if listener is disabled
        if (!this.enabled) {
            return false;
        }
        // Don't handle if modifier keys are pressed (except shift for some shortcuts)
        if (event.ctrlKey || event.metaKey || event.altKey) {
            return false;
        }
        return true;
    }
    /**
     * Prevent default behavior and stop propagation
     */
    preventDefault(event) {
        event.preventDefault();
        event.stopPropagation();
    }
}
