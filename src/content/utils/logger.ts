/**
 * Logging utility for consistent logging across the extension
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

class Logger {
  private level: LogLevel = LogLevel.INFO;
  private prefix = '[GitHub Hotkeys]';

  setLevel(level: LogLevel): void {
    this.level = level;
  }

  debug(context: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.DEBUG) {
      console.log(`${this.prefix} [${context}]`, ...args);
    }
  }

  info(context: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.INFO) {
      console.log(`${this.prefix} [${context}]`, ...args);
    }
  }

  warn(context: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.WARN) {
      console.warn(`${this.prefix} [${context}]`, ...args);
    }
  }

  error(context: string, ...args: unknown[]): void {
    if (this.level <= LogLevel.ERROR) {
      console.error(`${this.prefix} [${context}]`, ...args);
    }
  }
}

export const logger = new Logger();
