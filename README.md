<p align="center">
  <a href="https://github.com/MasterPandaa/Mimik-Plus">
    <img src="assets/banner.svg" alt="Mimik-Plus: record a workflow, get a step-by-step guide" width="100%">
  </a>
</p>

<h3 align="center">Click Record. Do the task once. Get an illustrated step-by-step guide.</h3>

<p align="center">
  Open-source Chrome extension that turns any browser workflow into an annotated tutorial.<br>
  No backend. No account. Your screenshots never leave the browser.
</p>

<p align="center">
  <a href="https://github.com/MasterPandaa/Mimik-Plus/actions/workflows/pr-test.yml"><img src="https://github.com/MasterPandaa/Mimik-Plus/actions/workflows/pr-test.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/MasterPandaa/Mimik-Plus?style=flat-square" alt="License"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/github/package-json/v/MasterPandaa/Mimik-Plus?style=flat-square&label=version" alt="Version"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-4F46E5?style=flat-square" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Chrome-118%2B-4F46E5?style=flat-square" alt="Chrome 118+">
  <img src="https://img.shields.io/badge/Firefox-supported-4F46E5?style=flat-square" alt="Firefox">
</p>

<p align="center">
  <a href="#-quickstart"><b>Quickstart</b></a> &bull;
  <a href="#-screenshots"><b>Screenshots</b></a> &bull;
  <a href="#-features"><b>Features</b></a> &bull;
  <a href="#-how-it-works"><b>How it works</b></a> &bull;
  <a href="#-export-formats"><b>Export</b></a> &bull;
  <a href="#-codebase-at-a-glance"><b>Codebase</b></a> &bull;
  <a href="#-contributing"><b>Contributing</b></a>
</p>

<p align="center">
  <a href="README.id.md">Bahasa Indonesia</a> &bull;
  <a href="README.zh-CN.md">简体中文</a> &bull;
  <a href="README.es.md">Español</a> &bull;
  <a href="README.fr.md">Français</a> &bull;
  <a href="README.pt-BR.md">Português (BR)</a>
</p>

---

## Why Mimik-Plus

Writing a how-to means screenshotting every click, cropping, annotating, and typing captions. A 10-step process costs an hour.

| Without Mimik-Plus | With Mimik-Plus |
| :--- | :--- |
| Take a screenshot after every click, then crop and annotate by hand | Every click and typed field becomes a step with an auto-cropped, highlighted screenshot |
| Write each caption yourself | Captions are generated from the page's DOM context (optional AI, or rule-based fallback) |
| Upload recordings to a SaaS and hope the data is safe | Everything is stored in your browser's IndexedDB. Nothing is uploaded |
| Pay per seat for a guide tool | MIT licensed, bring your own API key or use none |
| Re-record when the guide goes stale | Edit steps in place, blur sensitive data, re-export |

## Who it is for

| You are | You use it to |
| :--- | :--- |
| Support or customer-success engineer | Answer "how do I...?" with a guide instead of a call |
| Developer or technical writer | Produce docs and onboarding walkthroughs in minutes |
| IT, ops, or QA | Document internal procedures without sending screens to a third party |
| Educator or trainer | Hand out illustrated lessons as PDF, DOCX, or video |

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
      <br><sub><b>Smart Blur</b> — Automatic regex redaction for emails, phones, cards, and custom elements</sub>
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

- **Automatic capture.** Clicks, typing sessions, and SPA navigation are recorded as steps, each with a screenshot.
- **Pause and resume** while you prepare the next action (v1.3.4).
- **Smart blur.** Regex presets, a DOM scanner, and a manual element picker redact emails, tokens, and other sensitive text before export.
- **Optional AI captions.** Connect OpenAI, Gemini, Anthropic, DeepSeek, OpenRouter, or any custom OpenAI-compatible endpoint (Ollama, LM Studio, vLLM). The model receives roughly 50 to 100 tokens of DOM text per step, not screenshots.
- **Voice narration.** Narrate steps live while recording via OpenAI, Groq, or a custom Whisper-compatible server.
- **Editor.** Reorder, edit, annotate, and re-blur steps in the side panel or the full-page dashboard.
- **Seven UI languages:** en, id, zh-CN, es, pt-BR, fr, de.
- **Chrome and Firefox builds** from one codebase ([WXT](https://wxt.dev)).

## ⚡ Quickstart

Requires Node.js 22 and pnpm 10.

```bash
git clone https://github.com/MasterPandaa/Mimik-Plus.git
cd Mimik-Plus
pnpm install
pnpm build            # Chrome build is written to .output/chrome-mv3
```

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select `.output/chrome-mv3`.
3. Open the side panel, press **Start Capture**, do your workflow, then stop.

Firefox: `pnpm build:firefox`. Live development: `pnpm dev`.

## 🔬 How it works

```mermaid
flowchart LR
  A["Content script<br/>click / typing / SPA nav"] -->|captureStep| B["Background service worker<br/>xstate machine"]
  B -->|captureVisibleTab| C[("IndexedDB<br/>Dexie")]
  B -->|DOM context text| D["Optional AI<br/>step caption"]
  C --> E["Side panel / Full view editor"]
  E --> F["HTML · PDF · Markdown · DOCX · Video · GIF"]
```

- Capture work runs through a single-concurrency queue, and the hover ring is hidden before each screenshot so it never appears in the result.
- A typing session on one field collapses into one step.
- The capture state machine survives service-worker restarts through a persisted snapshot.

## 📤 Export formats

| Format | Notes |
| :--- | :--- |
| HTML | Self-contained, base64 images, inline CSS |
| PDF | A4 portrait, automatic page breaks |
| Markdown | Images embedded as data URLs |
| DOCX | Word-compatible, lazy-loaded |
| Video | MP4 (H.264) via WebCodecs, WebM (VP9) fallback |
| GIF | Small, Medium, or Large presets to keep file size sane |

All exports are generated client-side.

## 🔒 Privacy

- No backend, no account, no analytics.
- Guides and screenshots live in browser-local IndexedDB.
- The only outbound requests are the optional AI caption or voice narration calls, sent to the provider you configure with your own key or local server. AI captions send DOM text rather than screenshots.
- The extension requests `<all_urls>` host access so it can record on any page you choose. Review the source before granting it.

## 📂 Codebase at a glance

- `src/core/capture/`: recording pipeline, xstate machine, DOM context extraction, AI caption code.
- `src/core/export/`: one generator per export format.
- `src/core/blur/`: redaction presets, scanner, element picker.
- `src/core/guides/`: types, Dexie schema, CRUD service.
- `src/entrypoints/`: background worker, content script, side panel, full view, onboarding, options.
- `src/ui/`: React 19, Tailwind CSS v4, shadcn/ui components.

Stack: WXT, TypeScript, React, Zustand, Dexie, Vercel AI SDK, Vitest, Biome.

## 🧪 Development

```bash
pnpm lint         # Biome
pnpm typecheck    # tsc --noEmit
pnpm test         # Vitest
pnpm test:cov     # with coverage
```

CI (`pr-test.yml`) runs lint, typecheck, coverage, and both Chrome and Firefox builds on every push and pull request to `main`. The badge above reflects the live status.

## 🗺️ Scope and limits

- Capture uses `captureVisibleTab`, so only the visible viewport is recorded per step.
- Content inside cross-origin iframes is not highlighted.
- Video and GIF export depend on browser WebCodecs and available memory.
- Mimik-Plus builds guides; it is not a test-automation runner.

## 🤝 Contributing

Contributions, feedback, and issue reports are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), then open an issue or a pull request. Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).

Engineered by [@MasterPandaa](https://github.com/MasterPandaa) (Muhammad Luthfi Abdillah) &bull; [Portfolio](https://portofolio-luthfi.up.railway.app) &bull; [LinkedIn](https://www.linkedin.com/in/luthfiabdl/)

*Disclaimer: Mimik-Plus is an independent open-source project and is not affiliated with or endorsed by OpenAI, Anthropic, Google, or Mozilla.*
