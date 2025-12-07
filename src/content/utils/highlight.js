/**
 * Visual highlight utilities for GitHub Shortcuts V3
 */
const HIGHLIGHT_CLASS = 'github-shortcuts-focused';
/**
 * Add highlight to an element
 */
export function highlight(element) {
    element.classList.add(HIGHLIGHT_CLASS);
}
/**
 * Remove highlight from an element
 */
export function unhighlight(element) {
    element.classList.remove(HIGHLIGHT_CLASS);
}
/**
 * Remove highlight from all elements
 */
export function unhighlightAll() {
    const highlighted = document.querySelectorAll(`.${HIGHLIGHT_CLASS}`);
    highlighted.forEach((el) => {
        el.classList.remove(HIGHLIGHT_CLASS);
    });
}
/**
 * Move highlight from one element to another
 */
export function moveHighlight(from, to) {
    if (from) {
        unhighlight(from);
    }
    highlight(to);
}
