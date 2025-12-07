# GitHub Shortcuts V3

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

## Features

- ✅ Manifest V3 compliant (required by June 2025)
- ✅ TypeScript with strict type checking
- ✅ Fast Vite build system
- ✅ Auto-scroll and visual highlighting
- ✅ Input-aware (shortcuts disabled when typing)
- ✅ Dark mode support
- ✅ No background scripts (lightweight)

## License

MIT

## Credits

Inspired by the original [GitHub Shortcuts](https://github.com/travelist/github-shortcuts) extension.
