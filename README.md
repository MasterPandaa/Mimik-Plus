<p align="center">
  <a href="https://github.com/MasterPandaa/Mimik-Plus">
    <img src="assets/hero-banner.jpg" alt="Mimik-Plus: Turn browser clicks into step-by-step guides" width="100%">
  </a>
</p>

<h3 align="center">Click Record. Do the task once. Get an illustrated step-by-step guide.</h3>

<p align="center">
  Free, open-source browser extension for Chrome, Edge, Opera, and Firefox.<br>
  No account. No cloud uploads. Every screenshot stays on your computer.
</p>

<p align="center">
  <a href="https://github.com/MasterPandaa/Mimik-Plus/actions/workflows/pr-test.yml"><img src="https://github.com/MasterPandaa/Mimik-Plus/actions/workflows/pr-test.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/MasterPandaa/Mimik-Plus?style=flat-square" alt="License"></a>
  <a href="https://github.com/MasterPandaa/Mimik-Plus/releases/tag/v1.3.4"><img src="https://img.shields.io/github/package-json/v/MasterPandaa/Mimik-Plus?style=flat-square&label=version" alt="Version"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-4F46E5?style=flat-square" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20Opera-supported-4F46E5?style=flat-square" alt="Chromium">
  <img src="https://img.shields.io/badge/Firefox-supported-4F46E5?style=flat-square" alt="Firefox">
</p>

<p align="center">
  <a href="#-install"><b>Download &amp; Install</b></a> &bull;
  <a href="#-screenshots"><b>Screenshots</b></a> &bull;
  <a href="#-features"><b>Features</b></a> &bull;
  <a href="#-export-formats"><b>Export</b></a> &bull;
  <a href="#-privacy"><b>Privacy</b></a> &bull;
  <a href="#-for-developers"><b>For Developers</b></a>
</p>

<p align="center">
  <a href="README.id.md">Bahasa Indonesia</a> &bull;
  <a href="README.zh-CN.md">简体中文</a> &bull;
  <a href="README.es.md">Español</a> &bull;
  <a href="README.fr.md">Français</a> &bull;
  <a href="README.pt-BR.md">Português (BR)</a>
</p>

---

## Why use Mimik-Plus

Making a how-to guide by hand takes forever. You click, take a screenshot, crop it, draw a box around the button, paste it into a document, and write a caption—ten times in a row.

Mimik-Plus records while you work. Every click and form entry becomes a numbered step with a cropped, highlighted screenshot ready to share as PDF, Word, HTML, Markdown, video, or GIF.

| Without Mimik-Plus | With Mimik-Plus |
| :--- | :--- |
| Screenshot every click, then crop and draw highlights manually | Click once—every step is captured, cropped, and highlighted automatically |
| Type every instruction from scratch | Captions are written from the page context (rule-based by default, or optional AI) |
| Upload internal screens to a third-party SaaS | Everything stays in your browser's local storage (IndexedDB). Nothing is uploaded |
| Pay monthly per seat | MIT licensed and free. Use without an API key, or plug in your own |
| Start over when one screen changes | Edit, reorder, blur private info, and re-export in place |

## Who it is for

| If you work in | You can use Mimik-Plus to |
| :--- | :--- |
| **Customer support & success** | Reply to "how do I do this?" with a clear visual guide in 2 minutes instead of booking a call |
| **Operations, HR & admin** | Document internal SOPs and new-hire checklists without sending company data to the cloud |
| **Teaching & training** | Hand out illustrated lessons as PDF, DOCX, or MP4 video |
| **Engineering, IT & QA** | Write product docs, bug repros, and walkthroughs while running the workflow once |

## ⚡ Install

### Option 1: Download & Install (No Coding Required)

Download the ready-to-use package for your browser from the [v1.3.4 Release page](https://github.com/MasterPandaa/Mimik-Plus/releases/tag/v1.3.4):

| Browser | Package |
| :--- | :--- |
| **Google Chrome, Microsoft Edge, Brave** | [Download `mimik-plus-1.3.4-chrome.zip`](https://github.com/MasterPandaa/Mimik-Plus/releases/download/v1.3.4/mimik-plus-1.3.4-chrome.zip) |
| **Mozilla Firefox** | [Download `mimik-plus-1.3.4-firefox.zip`](https://github.com/MasterPandaa/Mimik-Plus/releases/download/v1.3.4/mimik-plus-1.3.4-firefox.zip) |
| **Opera / Opera GX** | [Download `mimik-plus-1.3.4-opera.zip`](https://github.com/MasterPandaa/Mimik-Plus/releases/download/v1.3.4/mimik-plus-1.3.4-opera.zip) |

**Install in Chrome, Edge, or Brave (takes 30 seconds):**
1. Unzip the downloaded `.zip` file to a folder you will keep (for example, `Documents/mimik-plus`).
2. Open `chrome://extensions` (or `edge://extensions`) in your browser.
3. Turn on **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the unzipped folder.
5. Pin **Mimik-plus** from the puzzle-piece toolbar menu, open the side panel, and click **Start Capture**.

**Install in Firefox:**
Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and pick `manifest.json` inside the unzipped Firefox folder.

<details>
  <summary><b>Option 2: Build from source (for developers)</b></summary>
  <br>

Requires Node.js 22 and pnpm 10.

```bash
git clone https://github.com/MasterPandaa/Mimik-Plus.git
cd Mimik-Plus
pnpm install
pnpm build            # Chrome build -> .output/chrome-mv3
```

Other targets: `pnpm build:firefox`, `pnpm build:opera`, or `pnpm dev` for live reload.

</details>

## 📸 Screenshots

<p align="center">
  <img src="assets/screenshots/dashboard-and-sidepanel.png" alt="Mimik-Plus Full-View Dashboard and Side Panel" width="100%">
</p>

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/onboarding-ai.png" alt="AI Descriptions Setup" width="100%">
      <br><sub><b>AI Descriptions</b> — OpenAI, Gemini, Anthropic, DeepSeek, OpenRouter, or custom endpoints</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/onboarding-voice.jpg" alt="Talk, Then Act Voice Narration Setup" width="100%">
      <br><sub><b>Voice Narration ("Talk, then act")</b> — OpenAI, Groq, or self-hosted Whisper servers</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/screenshots/onboarding-blur.png" alt="Smart Blur Sensitive Data Presets" width="100%">
      <br><sub><b>Smart Blur</b> — Automatic redaction for emails, phones, cards, and custom elements</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/screenshots/onboarding-done.png" alt="Mimik-Plus Ready to Capture" width="100%">
      <br><sub><b>5-Step Setup</b> — Local-first onboarding with zero account required</sub>
    </td>
  </tr>
</table>

<details>
  <summary>View Welcome &amp; Extension Pinning screens</summary>
  <br>
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="assets/screenshots/onboarding-welcome.jpg" alt="Mimik-Plus Welcome Screen" width="100%">
        <br><sub><b>Welcome</b></sub>
      </td>
      <td align="center" width="50%">
        <img src="assets/screenshots/onboarding-pin.png" alt="Pin Mimik-Plus to Chrome Toolbar" width="100%">
        <br><sub><b>Pin to Toolbar</b></sub>
      </td>
    </tr>
  </table>
</details>

## ✨ Features

- **Automatic step capture.** Clicks, typed inputs, and page transitions turn into numbered steps with cropped screenshots. Typing in one field stays grouped into a single step.
- **Pause and resume.** Pause capture while you open a private tab or set up the next screen, then resume on the same guide.
- **Smart blur.** Hide emails, phone numbers, credit cards, IP addresses, or any element you click before the screenshot is saved.
- **Optional AI captions.** Works offline with built-in descriptions, or connect OpenAI, Gemini, Anthropic, DeepSeek, OpenRouter, or a local server (Ollama, LM Studio, vLLM). Only ~50–100 tokens of DOM text are sent—never your screenshots.
- **Voice narration ("Talk, then act").** Speak while you click to write captions with your voice via OpenAI, Groq, or a self-hosted Whisper-compatible server.
- **Visual guide editor.** Reorder steps, delete mistakes mid-recording, add arrows or redactions, and manage guides in the side panel or full-page dashboard.
- **Interactive Guide Me replay.** Replay saved guides directly on live web pages to walk teammates through a workflow.
- **Seven interface languages:** English, Bahasa Indonesia, 简体中文, Español, Português (BR), Français, and Deutsch.

## 📤 Export formats

Every export is generated inside your browser—no server upload required.

| Format | Best for |
| :--- | :--- |
| **HTML** | Single self-contained file with embedded images—double-click to open anywhere |
| **PDF** | Print-ready A4 handouts and formal SOPs with automatic page breaks |
| **DOCX** | Editing and sharing in Microsoft Word or Google Docs |
| **Markdown** | Pasting into Notion, GitHub wikis, or documentation sites |
| **Video (MP4 / WebM)** | Smooth zoom-and-pan walkthrough clips generated with WebCodecs |
| **GIF** | Quick animated previews for chat, tickets, and email (Small / Medium / Large presets) |

## 🔒 Privacy

- **Zero backend, zero tracking.** No accounts, no analytics, and no cloud sync.
- **Local storage only.** Guides and screenshots stay inside your browser's IndexedDB.
- **Opt-in network calls.** Nothing leaves your device unless you configure an AI caption or voice narration provider with your own API key or local server.
- **Host permission.** The extension asks for `<all_urls>` so it can record whichever site you choose. You can review the entire source code in this repository before installing.

## 🛠️ For Developers

```mermaid
flowchart LR
  A["Content script<br/>click / typing / SPA nav"] -->|captureStep| B["Background service worker<br/>xstate machine"]
  B -->|captureVisibleTab| C[("IndexedDB<br/>Dexie")]
  B -->|DOM context text| D["Optional AI<br/>step caption"]
  C --> E["Side panel / Full view editor"]
  E --> F["HTML · PDF · Markdown · DOCX · Video · GIF"]
```

### Codebase at a glance

- `src/core/capture/`: recording pipeline, xstate machine, DOM context extraction, AI captions, and voice transcription.
- `src/core/export/`: client-side generators for HTML, PDF, Markdown, DOCX, Video, and GIF.
- `src/core/blur/`: regex presets, DOM scanner, and manual element picker.
- `src/core/guides/`: types, Dexie IndexedDB schema, snapshots, and CRUD service.
- `src/entrypoints/`: background service worker, content script, side panel, full view, onboarding, and options.
- `src/ui/`: React 19, Tailwind CSS v4, and shadcn/ui components.

**Stack:** WXT (MV3), TypeScript, React 19, Zustand, XState, Dexie, Vercel AI SDK, Vitest, Biome.

### Development commands

```bash
pnpm lint         # Biome check
pnpm typecheck    # tsc --noEmit
pnpm test         # Vitest suite
pnpm test:cov     # Vitest with coverage
```

GitHub Actions (`pr-test.yml`) runs lint, typecheck, test coverage, and both Chrome and Firefox builds on every push and pull request to `main`.

## 🗺️ Scope and limits

- Capture uses `captureVisibleTab`, so only the visible browser viewport is recorded per step.
- Cross-origin iframes cannot be highlighted or scanned by Smart Blur.
- Video and GIF export depend on browser WebCodecs support and available memory.
- Mimik-Plus creates human-readable guides; it is not an automated browser test runner.

## 🤝 Contributing

Contributions, bug reports, and translations are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request. Report security issues privately via [SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).

Engineered by [@MasterPandaa](https://github.com/MasterPandaa) (Muhammad Luthfi Abdillah) &bull; [Portfolio](https://portofolio-luthfi.up.railway.app) &bull; [LinkedIn](https://www.linkedin.com/in/luthfiabdl/)

*Disclaimer: Mimik-Plus is an independent open-source project and is not affiliated with or endorsed by OpenAI, Anthropic, Google, or Mozilla.*
