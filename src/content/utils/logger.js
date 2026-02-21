/**
 * Logging utility for consistent logging across the extension
 */
export var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["DEBUG"] = 0] = "DEBUG";
    LogLevel[LogLevel["INFO"] = 1] = "INFO";
    LogLevel[LogLevel["WARN"] = 2] = "WARN";
    LogLevel[LogLevel["ERROR"] = 3] = "ERROR";
})(LogLevel || (LogLevel = {}));
class Logger {
    constructor() {
        this.level = LogLevel.INFO;
        this.prefix = '[GitHub Hotkeys]';
    }
    setLevel(level) {
        this.level = level;
    }
    debug(context, ...args) {
        if (this.level <= LogLevel.DEBUG) {
            console.log(`${this.prefix} [${context}]`, ...args);
        }
    }
    info(context, ...args) {
        if (this.level <= LogLevel.INFO) {
            console.log(`${this.prefix} [${context}]`, ...args);
        }
    }
    warn(context, ...args) {
        if (this.level <= LogLevel.WARN) {
            console.warn(`${this.prefix} [${context}]`, ...args);
        }
    }
    error(context, ...args) {
        if (this.level <= LogLevel.ERROR) {
            console.error(`${this.prefix} [${context}]`, ...args);
        }
    }
}
export const logger = new Logger();
