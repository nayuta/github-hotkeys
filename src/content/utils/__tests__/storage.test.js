import { describe, it, expect, beforeEach, vi } from 'vitest';
import { saveFocusState, loadFocusState, clearFocusState } from '../storage';
describe('Storage Utility', () => {
    beforeEach(() => {
        sessionStorage.clear();
        vi.clearAllMocks();
    });
    describe('saveFocusState', () => {
        it('should save focus state to sessionStorage', () => {
            saveFocusState('issues', 5);
            const stored = sessionStorage.getItem('github-hotkeys-focus-state');
            expect(stored).toBeTruthy();
            if (stored) {
                const state = JSON.parse(stored);
                expect(state.pageType).toBe('issues');
                expect(state.index).toBe(5);
                expect(state.url).toBe('http://localhost:3000/');
            }
        });
    });
    describe('loadFocusState', () => {
        it('should load focus state from sessionStorage', () => {
            saveFocusState('issues', 5);
            const index = loadFocusState('issues');
            expect(index).toBe(5);
        });
        it('should return null for different page type', () => {
            saveFocusState('issues', 5);
            const index = loadFocusState('home');
            expect(index).toBeNull();
        });
        it('should return null for expired state', () => {
            const oldState = {
                pageType: 'issues',
                index: 5,
                url: window.location.href,
                timestamp: Date.now() - 10 * 60 * 1000, // 10 minutes ago
            };
            sessionStorage.setItem('github-hotkeys-focus-state', JSON.stringify(oldState));
            const index = loadFocusState('issues');
            expect(index).toBeNull();
        });
        it('should return null for different URL', () => {
            const oldState = {
                pageType: 'issues',
                index: 5,
                url: 'https://github.com/different',
                timestamp: Date.now(),
            };
            sessionStorage.setItem('github-hotkeys-focus-state', JSON.stringify(oldState));
            const index = loadFocusState('issues');
            expect(index).toBeNull();
        });
    });
    describe('clearFocusState', () => {
        it('should clear focus state from sessionStorage', () => {
            saveFocusState('issues', 5);
            clearFocusState();
            const stored = sessionStorage.getItem('github-hotkeys-focus-state');
            expect(stored).toBeNull();
        });
    });
});
