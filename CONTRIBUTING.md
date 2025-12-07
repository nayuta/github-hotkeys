# Contributing to GitHub Shortcuts V3

Thank you for your interest in contributing to GitHub Shortcuts V3! This guide will help you get started.

## Development Setup

### Prerequisites

- Node.js (v18 or higher recommended)
- npm (comes with Node.js)
- Chrome browser (for testing the extension)

### Getting Started

1. **Fork and clone the repository:**
   ```bash
   git clone https://github.com/yourusername/github-shortcuts-v3.git
   cd github-shortcuts-v3
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Build the extension:**
   ```bash
   npm run build
   ```

4. **Load the extension in Chrome:**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the `dist` folder from this project
   - The extension should now appear in your extensions list

5. **Start development mode** (auto-rebuild on file changes):
   ```bash
   npm run dev
   ```
   After each rebuild, click the refresh icon on the extension card in `chrome://extensions/` to reload it.

## Development Workflow

### Making Changes

1. **Create a new branch** for your feature or bug fix:
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

2. **Make your changes** in the `src/` directory

3. **Test your changes:**
   - Build: `npm run build`
   - Reload extension in Chrome
   - Test on actual GitHub pages (issues, PRs, files, etc.)
   - Check browser console for errors

4. **Run validation checks:**
   ```bash
   npm run type-check    # TypeScript type checking
   npm run build         # Full build (includes TypeScript compilation)
   ```

### Code Style Guidelines

- **TypeScript**: Use strict TypeScript with proper typing (no `any` types unless absolutely necessary)
- **Naming conventions**:
  - Classes: PascalCase (e.g., `IssuesListener`)
  - Functions/methods: camelCase (e.g., `handleKeydown`)
  - Constants: UPPER_SNAKE_CASE (e.g., `DEFAULT_SCROLL_MARGIN`)
- **File organization**:
  - Listeners go in `src/content/listeners/`
  - Utilities go in `src/content/utils/`
  - All listeners extend `BaseListener`
- **Comments**: Add JSDoc comments for public methods and complex logic
- **Imports**: Use relative imports, organize by third-party → local

### Testing

Since this is a Chrome extension, testing is primarily manual:

1. **Load the extension** from the `dist` folder
2. **Test on multiple GitHub page types**:
   - Issue lists (`/issues`)
   - PR lists (`/pulls`)
   - Individual issues/PRs
   - PR Files tab
   - GitHub homepage
3. **Verify keyboard shortcuts** work as expected
4. **Check visual feedback** (blue highlight, auto-scroll)
5. **Test input awareness** (shortcuts should not work when typing in text fields)
6. **Test with dark mode** enabled

### Project Structure

```
src/
├── content/
│   ├── index.ts              # Main entry point - initializes GitHubShortcuts
│   ├── router.ts             # Page detection (detectPageType function)
│   ├── listeners/
│   │   ├── base.ts           # Abstract BaseListener class
│   │   ├── issues.ts         # Issue/PR list navigation
│   │   ├── comments.ts       # Comment navigation on issue/PR pages
│   │   ├── files.ts          # File diff navigation on PR Files tab
│   │   └── home.ts           # Home page activity feed navigation
│   └── utils/
│       ├── dom.ts            # DOM utilities (isTyping, querySelector, etc.)
│       ├── scroll.ts         # Auto-scroll logic (scrollIntoView)
│       └── highlight.ts      # Visual feedback (add/remove focused class)
└── styles/
    └── content.css           # Styles for .github-shortcuts-focused class
```

### Adding New Features

#### Adding a New Keyboard Shortcut to an Existing Page

1. Open the relevant listener file (e.g., `src/content/listeners/issues.ts`)
2. Add a new case in the `handleKeydown` method
3. Implement the shortcut logic
4. Test thoroughly on GitHub

#### Adding Support for a New GitHub Page Type

1. Add a new enum value to `GitHubPageType` in `src/content/router.ts`
2. Add URL pattern detection in the `detectPageType` function
3. Create a new listener extending `BaseListener` in `src/content/listeners/`
4. Implement `init()` and `handleKeydown()` methods
5. Add a case in `GitHubShortcuts.init()` in `src/content/index.ts`
6. Test on the new page type

## Submitting Changes

### Pull Request Process

1. **Ensure your code passes all checks:**
   ```bash
   npm run type-check
   npm run build
   ```

2. **Commit your changes** with a clear, descriptive commit message:
   ```bash
   git add .
   git commit -m "feat: add support for repository navigation"
   ```

   Follow [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat:` for new features
   - `fix:` for bug fixes
   - `docs:` for documentation changes
   - `refactor:` for code refactoring
   - `chore:` for build/tooling changes

3. **Push to your fork:**
   ```bash
   git push origin feature/your-feature-name
   ```

4. **Create a Pull Request** on GitHub:
   - Provide a clear title and description
   - Explain what changes you made and why
   - Reference any related issues
   - Include screenshots/GIFs if the change is visual

5. **Respond to feedback:**
   - Address review comments promptly
   - Push additional commits to your branch if changes are requested
   - Be open to suggestions and constructive criticism

### PR Review Criteria

Your PR will be reviewed based on:
- Code quality and adherence to style guidelines
- Proper TypeScript typing
- No breaking changes to existing functionality
- Works on multiple GitHub page types
- Does not interfere with user typing (input awareness)
- Clear commit messages and PR description

## Reporting Issues

### Bug Reports

When reporting a bug, please include:
- Chrome version
- Extension version
- GitHub page URL where the bug occurs
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots/console errors if applicable

Use the bug report template in `.github/ISSUE_TEMPLATE/bug_report.md`

### Feature Requests

When requesting a feature, please include:
- Clear description of the feature
- Use case / why it would be useful
- Expected behavior
- Mockups/examples if applicable

Use the feature request template in `.github/ISSUE_TEMPLATE/feature_request.md`

## Questions?

If you have questions about contributing, feel free to:
- Open a discussion on GitHub
- Check existing issues and PRs
- Review the README.md and CLAUDE.md documentation

Thank you for contributing to GitHub Shortcuts V3!
