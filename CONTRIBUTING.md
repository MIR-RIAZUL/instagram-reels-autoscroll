# Contributing to Instagram Reels Auto-Scroll

Thank you for your interest in contributing to **Instagram Reels Auto-Scroll**!

## Ways to Contribute

- **Report bugs**: If Instagram updates its DOM or an ad slips through, please open an issue with details.
- **Suggest enhancements**: Share ideas for new controls, accessibility improvements, or language labels for sponsored Reels.
- **Submit pull requests**: Improve detection logic, UI/UX, or documentation.

## Local Development Setup

1. Fork this repository and clone your fork:
   ```bash
   git clone https://github.com/MIR-RIAZUL/ig-reels-autoscroll.git
   cd ig-reels-autoscroll
   ```
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the cloned `ig-reels-autoscroll` folder.
5. After making changes to `content.js`, `popup.html`, `popup.css`, `popup.js`, or `manifest.json`:
   - Click the **Reload** icon on the extension card at `chrome://extensions/`.
   - Refresh any open `https://www.instagram.com/reels/` tabs to reload the content script.

## Code Guidelines

- Keep the extension lightweight and free of external runtime dependencies or tracking.
- Scope DOM queries to the active Reel container where possible to avoid unnecessary full-page scans.
- Follow existing code style in `content.js` and `popup.js` (`"use strict"`, clean helper functions, minimal permissions).
- Test changes across `/reels/` and `/reel/` pages, including both **When Reel Ends** and **Fixed Timer** modes, ad-skipping, and the **Stop after N Reels** limit.

## Pull Request Process

1. Create a new branch for your change (`git checkout -b improve-ad-detection`).
2. Make your changes and test them in Chrome.
3. Keep commits clear and concise.
4. Open a pull request describing what changed and how you verified it.
