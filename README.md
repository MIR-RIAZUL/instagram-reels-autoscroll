<div align="center">
  <img src="icons/icon128.png" alt="Instagram Reels Auto-Scroll Logo" width="88" height="88" />
  <h1>Instagram Reels Auto-Scroll</h1>
  <p><strong>Hands-free Instagram Reels auto-scroller for Chrome with smart ad-skipping, live watch counter, and a customizable Reels limit.</strong></p>

  <p>
    <a href="https://github.com/MIR-RIAZUL/ig-reels-autoscroll/releases/latest">
      <img src="https://img.shields.io/github/v/release/MIR-RIAZUL/ig-reels-autoscroll?style=flat-square&color=E1306C&label=Release" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/Manifest-V3-4285F4?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome Manifest V3" />
    <a href="https://github.com/MIR-RIAZUL/ig-reels-autoscroll/blob/main/LICENSE">
      <img src="https://img.shields.io/github/license/MIR-RIAZUL/ig-reels-autoscroll?style=flat-square&color=22c55e" alt="MIT License" />
    </a>
    <a href="https://github.com/MIR-RIAZUL/ig-reels-autoscroll/stargazers">
      <img src="https://img.shields.io/github/stars/MIR-RIAZUL/ig-reels-autoscroll?style=flat-square&color=f59e0b" alt="GitHub Stars" />
    </a>
    <a href="https://github.com/MIR-RIAZUL/ig-reels-autoscroll/blob/main/CONTRIBUTING.md">
      <img src="https://img.shields.io/badge/PRs-welcome-8b5cf6?style=flat-square" alt="PRs Welcome" />
    </a>
  </p>

  <p>
    <a href="#how-to-install-in-chrome">Install</a> ·
    <a href="#how-to-use-it-as-a-chrome-extension">How to Use</a> ·
    <a href="#settings-reference">Settings</a> ·
    <a href="#faq">FAQ</a> ·
    <a href="https://github.com/MIR-RIAZUL/ig-reels-autoscroll/issues">Report a Bug</a>
  </p>
</div>

---

## Why Use Instagram Reels Auto-Scroll?

Watching Instagram Reels on desktop usually means constantly pressing keys or scrolling manually, sitting through sponsored Reels, and losing track of how many Reels you've watched.

**Instagram Reels Auto-Scroll** solves all of that in one lightweight, zero-tracking Chrome extension:

- **Auto-Scrolls Hands-Free** — Automatically moves to the next Reel as soon as the current one ends (even when Instagram loops videos), or on a fixed timer.
- **Skips Sponsored Reels & Ads** — Detects sponsored/ad Reels inside the active Reel container (supporting English and localized labels like `Sponsored`, `Paid partnership`, `Publicidad`, `Sponsorisé`, `Gesponsert`, `Patrocinado`, `Sponsorizzato`, `Реклама`, `広告`, `광고`) and skips past them automatically with a loop-safety breaker.
- **Live Reel & Ad Counter** — Counts **Reels Watched** and **Ads Skipped** in real time inside both the toolbar popup and the floating on-screen pill.
- **Stop After N Reels (Watch Limit)** — Set a limit from `1` to `500` Reels to prevent endless scrolling. Auto-scroll pauses automatically when the limit is reached.
- **Smart Pause** — Automatically pauses when you pause the video, switch tabs, or type a comment.
- **Instant Toggle** — Click the floating bottom-right pill, use the popup switch, or press `Alt + S`.
- **100% Local & Private** — Runs only on `https://www.instagram.com/*`, uses only Chrome's `storage` permission, and makes zero external network requests.

## How to Install in Chrome

Works on **Google Chrome**, **Brave**, **Microsoft Edge**, **Arc**, **Opera**, and other Chromium-based browsers.

### Option 1: Download Ready-to-Use ZIP (Recommended)

1. Download the latest `ig-reels-autoscroll-v1.1.0.zip` from the [Releases page](https://github.com/MIR-RIAZUL/ig-reels-autoscroll/releases/latest) and extract it to a permanent folder.
2. Open Chrome and go to `chrome://extensions/`.
3. Turn on **Developer mode** (top-right toggle).
4. Click **Load unpacked** (top-left) and select the extracted folder containing `manifest.json`.
5. Pin **Instagram Reels Auto-Scroll** from the Extensions toolbar menu for quick access.

### Option 2: Clone with Git

```bash
git clone https://github.com/MIR-RIAZUL/ig-reels-autoscroll.git
```

Then open `chrome://extensions/`, enable **Developer mode**, click **Load unpacked**, and select the cloned `ig-reels-autoscroll` folder.

> **Updating later:** Pull the latest commits (or replace the folder files), click the **Reload** icon on the extension card in `chrome://extensions/`, and refresh your Instagram tab.

## How to Use It as a Chrome Extension

1. **Open Instagram Reels**: Visit [https://www.instagram.com/reels/](https://www.instagram.com/reels/) (also works on individual `/reel/` links).
2. **Configure in the Popup**: Click the extension icon in your browser toolbar:
   - **Master Switch**: Turn Auto-Scroll **ON** or **OFF**.
   - **Session Stats**: View **Reels Watched** and **Ads Skipped**, or click **Reset** to zero both counters.
   - **Scroll Trigger**:
     - **When Reel Ends**: Scroll after `1`, `2`, or `3` plays with an optional `0`–`5`s delay.
     - **Fixed Timer**: Scroll every `3`–`120` seconds while a Reel is playing.
   - **Smart Controls**: Toggle ad-skipping, set **Stop after N Reels**, enable **Pause while typing comments**, and show/hide the on-screen counter pill.
3. **Quick Controls While Watching**:
   - **Floating Pill (bottom-right)**: Shows live status (`Auto-Scroll: ON · 12`, `Auto-Scroll: OFF · 12`, or `Limit Reached (20/20) · Click to Resume`). Click it anytime to toggle or reset-and-resume after hitting your limit.
   - **Keyboard Shortcut**: Press `Alt + S` on any Reels page (when not typing in a text box) to toggle Auto-Scroll.

## Settings Reference

| Setting | Mode / Range | Default | Description |
| --- | --- | --- | --- |
| Auto-Scroll Enabled | `ON` / `OFF` | `ON` | Master toggle synced across popup, pill, and `Alt + S` |
| Scroll Trigger | `When Reel Ends` / `Fixed Timer` | `When Reel Ends` | Choose end-of-video detection or fixed interval |
| Plays per Reel | `1`, `2`, `3` | `1 play` | Number of video plays before scrolling (`When Reel Ends`) |
| Scroll Delay | `0` – `5` sec | `0.4` sec | Brief pause after Reel ends before scrolling |
| Scroll Every | `3` – `120` sec | `10` sec | Fixed interval between scrolls (`Fixed Timer`) |
| Skip sponsored Reels & ads | `ON` / `OFF` | `ON` | Automatically skips detected sponsored/ad Reels |
| Stop after N Reels | `1` – `500` Reels | `OFF` (`20`) | Pauses auto-scroll when your session limit is reached |
| Pause while typing comments | `ON` / `OFF` | `ON` | Suspends scrolling while typing in inputs/comments |
| Show on-screen counter pill | `ON` / `OFF` | `ON` | Displays the floating status & counter pill on Reels |

## FAQ

<details>
<summary><strong>Does this extension collect my Instagram data or credentials?</strong></summary>

No. The extension only runs on `https://www.instagram.com/*`, requests only the `storage` permission (`chrome.storage.sync` and `chrome.storage.local`), and never sends any data to external servers.
</details>

<details>
<summary><strong>What happens when the "Stop after N Reels" limit is reached?</strong></summary>

Auto-scroll automatically turns off and the bottom-right pill changes to `Limit Reached (N/N) · Click to Resume`. Clicking the pill (or toggling the switch back on) resets the watched counter to `0` and resumes scrolling.
</details>

<details>
<summary><strong>Why didn't it skip an ad in my language?</strong></summary>

Ad detection looks for ad URLs/attributes as well as localized labels inside the active Reel container. If Instagram uses a different wording in your locale, please [open an issue](https://github.com/MIR-RIAZUL/ig-reels-autoscroll/issues) with the exact label text so we can add it!
</details>

<details>
<summary><strong>Which browsers are supported?</strong></summary>

Any desktop Chromium browser supporting Manifest V3 extensions: Google Chrome, Brave, Microsoft Edge, Arc, Vivaldi, and Opera.
</details>

## Project Structure

```text
ig-reels-autoscroll/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   ├── feature_request.md
│   │   └── config.yml
│   └── PULL_REQUEST_TEMPLATE.md
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── .gitignore
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── SECURITY.md
├── content.js       # Reel detection, ad skipping, counters, limit & floating pill
├── manifest.json    # Chrome Extension Manifest V3 configuration
├── popup.css        # Popup styling
├── popup.html       # Popup UI layout
├── popup.js         # Popup settings & live stats sync
└── README.md        # Documentation and usage guide
```

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md) before opening an issue or pull request.

## License

Licensed under the [MIT License](LICENSE).

---

<div align="center">
  If this extension saves you time or helps curb doom-scrolling, please consider giving the repository a ⭐ on GitHub!
</div>
