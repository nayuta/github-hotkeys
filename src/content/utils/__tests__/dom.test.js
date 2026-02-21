import { describe, it, expect, beforeEach } from 'vitest';
import { isTyping, querySelector, querySelectorAll } from '../dom';
describe('DOM Utilities', () => {
    describe('isTyping', () => {
        it('should return false for null target', () => {
            expect(isTyping(null)).toBe(false);
        });
        it('should return true for input elements', () => {
            const input = document.createElement('input');
            expect(isTyping(input)).toBe(true);
        });
        it('should return true for textarea elements', () => {
            const textarea = document.createElement('textarea');
            expect(isTyping(textarea)).toBe(true);
        });
        it('should return true for select elements', () => {
            const select = document.createElement('select');
            expect(isTyping(select)).toBe(true);
        });
        // Note: Issue #8 fix removed 'button' from isTyping check
        // Button tag is not included in the tagName checks, allowing shortcuts when button is focused
        // This matches GitHub's own shortcut behavior
    });
    describe('querySelector', () => {
        beforeEach(() => {
            document.body.innerHTML = '<div class="test">Test</div>';
        });
        it('should find element by selector', () => {
            const element = querySelector('.test');
            expect(element).toBeTruthy();
            expect(element?.textContent).toBe('Test');
        });
        it('should return null for non-existent selector', () => {
            const element = querySelector('.non-existent');
            expect(element).toBeNull();
        });
    });
    describe('querySelectorAll', () => {
        beforeEach(() => {
            document.body.innerHTML = `
        <div class="item">1</div>
        <div class="item">2</div>
        <div class="item">3</div>
      `;
        });
        it('should find all elements by selector', () => {
            const elements = querySelectorAll('.item');
            expect(elements).toHaveLength(3);
        });
        it('should return empty array for non-existent selector', () => {
            const elements = querySelectorAll('.non-existent');
            expect(elements).toHaveLength(0);
        });
    });
});
