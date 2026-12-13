# Instagram Reels Auto-Scroll

A lightweight, open-source Chrome extension (Manifest V3) that automatically scrolls Instagram Reels on desktop, skips sponsored ads, tracks how many Reels you've watched, and lets you set a watch limit.

## Features

- **Smart Reel-End Detection**: Automatically detects when a Reel finishes playing—even when Instagram loops the video—and scrolls smoothly to the next Reel.
- **Automatic Ad & Sponsored Reel Skipping**: Detects sponsored labels (`Sponsored`, `Paid partnership`, `Ad`, and localized equivalents) inside the active Reel container only (no heavy full-page scans) and skips them automatically with a rapid-skip safety breaker.
- **Live Reel & Ad Counter**: Tracks **Reels Watched** and **Ads Skipped** in real time inside both the extension popup (with a **Reset** button) and the floating on-screen status pill.
- **Watch Limit (`Stop after N Reels`)**: Set a maximum Reel count (`1`–`500`). Auto-scroll automatically pauses when your limit is reached so you don't doom-scroll endlessly. Clicking the pill or toggling Auto-Scroll back on resets the counter and resumes.
- **Two Scroll Modes**:
  - **When Reel Ends**: Choose **Plays per Reel** (`1`–`3` plays) and **Scroll Delay** (`0`–`5` seconds).
  - **Fixed Timer**: Scroll automatically every `N` seconds (`3`–`120` seconds).
- **Smart Pause**: Automatically pauses scrolling when you pause the video, switch browser tabs, or type a comment.
- **Quick Toggle**: Turn auto-scroll on or off anytime via the extension popup, the bottom-right floating pill, or the keyboard shortcut `Alt + S`.
- **Privacy-First**: Runs 100% locally on `https://www.instagram.com/*`, uses only Chrome's `storage` permission (`sync` for settings, `local` for counters), and sends zero data to external servers.

## How to Install in Chrome

Since this extension is open source and loaded unpackaged, you can install it directly in Google Chrome (or any Chromium-based browser like Brave, Edge, or Arc):

1. **Get the code**:
   - **Option A — Clone with Git**:
     ```bash
     git clone https://github.com/MIR-RIAZUL/ig-reels-autoscroll.git
     ```
   - **Option B — Download ZIP**:
     Click **Code** → **Download ZIP** on GitHub and extract the folder to a permanent location on your computer.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** in the top-left corner.
5. Select the `ig-reels-autoscroll` folder (the folder containing `manifest.json`).
6. *(Optional)* Click the puzzle-piece Extensions icon in Chrome's toolbar and pin **Instagram Reels Auto-Scroll** for quick access.

> **Updating later:** Pull the latest changes (or replace the folder contents), go to `chrome://extensions/`, click the **Reload** icon on the extension card, and refresh your Instagram tab.

## How to Use It as a Chrome Extension

1. **Open Instagram Reels**: Go to [https://www.instagram.com/reels/](https://www.instagram.com/reels/) (also works on individual `/reel/` pages).
2. **Open the Extension Popup**: Click the **Instagram Reels Auto-Scroll** icon in your Chrome toolbar to configure your preferences:
   - **Main Toggle (top-right switch)**: Turns auto-scroll **ON** or **OFF**.
   - **Live Stats Bar**: Shows **Reels Watched** and **Ads Skipped** for the current session. Click **Reset** anytime to clear the counters.
   - **Scroll Trigger**:
     - **When Reel Ends**: Set **Plays per Reel** (`1`, `2`, or `3` plays) and **Scroll Delay (sec)** (`0`–`5`).
     - **Fixed Timer**: Set **Scroll Every (sec)** (`3`–`120`).
   - **Smart Controls**:
     - **Skip sponsored Reels & ads**: Automatically skips detected sponsored/ad Reels.
     - **Stop after N Reels**: Enter your limit (`1`–`500`) and check the box to auto-pause once that many Reels have been watched.
     - **Pause while typing comments**: Prevents scrolling while your cursor is inside a comment box or text field.
     - **Show on-screen counter pill**: Shows or hides the floating status pill in the bottom-right corner of Reels.
3. **Use Quick Controls While Watching**:
   - **Floating Pill (bottom-right)**: Displays live status (`Auto-Scroll: ON · 5`, `Auto-Scroll: OFF · 5`, or `Limit Reached (20/20) · Click to Resume`). Click it anytime to toggle or resume.
   - **Keyboard Shortcut**: Press `Alt + S` on any Reels page (when not typing) to toggle auto-scroll on or off.

## Project Structure

```text
ig-reels-autoscroll/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── PULL_REQUEST_TEMPLATE.md
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── .gitignore
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── content.js       # Reel detection, ad skipping, counters, limit & floating pill
├── manifest.json    # Chrome Extension Manifest V3 configuration
├── popup.css        # Popup styling
├── popup.html       # Popup UI layout
├── popup.js         # Popup settings & live stats sync
└── README.md        # Documentation and usage guide
```

## Contributing

Contributions, bug reports, and feature requests are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before submitting an issue or pull request.

## License

This project is open source and available under the [MIT License](LICENSE).
