# GitHub Shortcuts V3

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/nayuta/github-shortcuts-v3)
[![Chrome Extension](https://img.shields.io/badge/chrome-extension-brightgreen.svg)](https://github.com/nayuta/github-shortcuts-v3)

Modern Chrome extension that adds vim-style keyboard shortcuts to GitHub, built with Manifest V3.

## Features

### Navigation Shortcuts

**On Issue/PR Lists:**
- `j` / `k` - Navigate down/up through items
- `Enter` - Open selected item
- `→` - Next page
- `←` - Previous page

**On Issue/PR Pages:**
- `j` / `k` - Navigate through comments
- `n` - Jump to new comment form
- `e` - Edit current comment
- `+` / `=` - Add thumbs up reaction 👍
- `-` - Add thumbs down reaction 👎

**On PR Files Tab:**
- `j` / `k` - Navigate through files
- `Space` - Expand/collapse file diff

**On Home Page:**
- `j` / `k` - Navigate through activity feed
- `Enter` - Open selected item

## Installation

### For Development (Load Unpacked)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Build the extension:**
   ```bash
   npm run build
   ```

3. **Load in Chrome:**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

4. **Start development mode** (auto-rebuild on changes):
   ```bash
   npm run dev
   ```

### For Production

The extension will be published to the Chrome Web Store once ready.

## Development

### Tech Stack

- **TypeScript** - Type-safe development
- **Vite** - Fast builds and HMR
- **Manifest V3** - Latest Chrome extension standard

### Project Structure

```
src/
├── content/
│   ├── index.ts              # Main entry point
│   ├── router.ts             # Page detection
│   ├── listeners/
│   │   ├── base.ts           # Abstract base class
│   │   ├── issues.ts         # Issue/PR list navigation
│   │   ├── comments.ts       # Comment navigation
│   │   ├── files.ts          # File diff navigation
│   │   └── home.ts           # Home page navigation
│   └── utils/
│       ├── dom.ts            # DOM utilities
│       ├── scroll.ts         # Auto-scroll logic
│       └── highlight.ts      # Visual feedback
└── styles/
    └── content.css           # Highlight styles
```

### Building

```bash
# Development build with watch mode
npm run dev

# Production build
npm run build

# Type checking only
npm run type-check
```

## Key Features

- ✅ **Manifest V3 Compliant** - Future-proof (required by Chrome as of June 2025)
- ✅ **TypeScript** - Strict type checking for reliability
- ✅ **Fast Vite Build System** - Quick builds and development workflow
- ✅ **Auto-Scroll & Visual Highlighting** - Smooth navigation with visual feedback
- ✅ **Input-Aware** - Shortcuts automatically disabled when typing
- ✅ **Dark Mode Support** - Adapts to GitHub's theme
- ✅ **Lightweight** - No background scripts, minimal performance impact

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for development setup, guidelines, and how to submit pull requests.

### Quick Start for Contributors

1. Fork and clone the repository
2. Install dependencies: `npm install`
3. Build the extension: `npm run build`
4. Load `dist/` folder as unpacked extension in Chrome
5. Make changes and test thoroughly
6. Submit a pull request

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed information.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

Copyright (c) 2025 Nayuta Ishii

## Credits

Inspired by the original [GitHub Shortcuts](https://github.com/travelist/github-shortcuts) extension.
