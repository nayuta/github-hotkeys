import { describe, it, expect } from 'vitest';
import { scrollIntoView } from '../scroll';
describe('Scroll Utilities', () => {
    describe('scrollIntoView', () => {
        it('should not throw when called', () => {
            const element = document.createElement('div');
            document.body.appendChild(element);
            expect(() => scrollIntoView(element)).not.toThrow();
            document.body.removeChild(element);
        });
        it('should handle elements gracefully', () => {
            const element = document.createElement('div');
            element.textContent = 'Test';
            document.body.appendChild(element);
            scrollIntoView(element);
            // Element should still be attached
            expect(element.parentElement).toBe(document.body);
            document.body.removeChild(element);
        });
    });
});
