/**
 * State persistence utility using sessionStorage
 * Stores last focused position to restore on page load
 */

interface FocusState {
  pageType: string;
  index: number;
  url: string;
  timestamp: number;
}

const STORAGE_KEY = 'github-hotkeys-focus-state';
const STATE_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

export function saveFocusState(pageType: string, index: number): void {
  const state: FocusState = {
    pageType,
    index,
    url: window.location.href,
    timestamp: Date.now(),
  };

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_error) {
    // Ignore storage errors (e.g., quota exceeded, private browsing)
    console.warn('[GitHub Hotkeys] Failed to save focus state:', _error);
  }
}

export function loadFocusState(pageType: string): number | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return null;
    }

    const state: FocusState = JSON.parse(stored);

    // Check if state is expired
    if (Date.now() - state.timestamp > STATE_EXPIRY_MS) {
      clearFocusState();
      return null;
    }

    // Check if page type matches
    if (state.pageType !== pageType) {
      return null;
    }

    // Check if URL matches (same page)
    if (state.url !== window.location.href) {
      return null;
    }

    return state.index;
  } catch (_error) {
    console.warn('[GitHub Hotkeys] Failed to load focus state:', _error);
    return null;
  }
}

export function clearFocusState(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch (_error) {
    // Ignore storage errors
  }
}
