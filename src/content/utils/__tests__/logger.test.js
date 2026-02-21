import { describe, it, expect, vi, beforeEach } from 'vitest';
import { logger, LogLevel } from '../logger';
describe('Logger Utility', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        logger.setLevel(LogLevel.DEBUG);
    });
    it('should log debug messages when level is DEBUG', () => {
        const spy = vi.spyOn(console, 'log');
        logger.debug('Test', 'Debug message');
        expect(spy).toHaveBeenCalledWith('[GitHub Hotkeys] [Test]', 'Debug message');
    });
    it('should not log debug messages when level is INFO', () => {
        logger.setLevel(LogLevel.INFO);
        const spy = vi.spyOn(console, 'log');
        logger.debug('Test', 'Debug message');
        expect(spy).not.toHaveBeenCalled();
    });
    it('should log info messages', () => {
        const spy = vi.spyOn(console, 'log');
        logger.info('Test', 'Info message');
        expect(spy).toHaveBeenCalledWith('[GitHub Hotkeys] [Test]', 'Info message');
    });
    it('should log warn messages', () => {
        const spy = vi.spyOn(console, 'warn');
        logger.warn('Test', 'Warning message');
        expect(spy).toHaveBeenCalledWith('[GitHub Hotkeys] [Test]', 'Warning message');
    });
    it('should log error messages', () => {
        const spy = vi.spyOn(console, 'error');
        logger.error('Test', 'Error message');
        expect(spy).toHaveBeenCalledWith('[GitHub Hotkeys] [Test]', 'Error message');
    });
});
