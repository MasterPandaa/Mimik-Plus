# Changelog

All notable changes to Mimik-plus will be documented in this file.

```mermaid
flowchart LR
    v11["v1.1 - v1.2<br/>Gemini & Custom AI"] --> v13["v1.3.x<br/>Live Edit, Opera & Brand"] --> v17["v1.7.0 (Latest)<br/>Dark Mode, .mimik, TTS & Hardening"]
```

## [1.7.0] - 2026-12-15

### Added
- **Dark Mode**: System, Light, and Dark theme selector in Settings with synchronous `localStorage` cache and `BroadcastChannel('mimik-ui-theme')` sync across Sidepanel, Fullview, Options, and Onboarding.
- **Global Keyboard Shortcuts**: Registered `Alt+Shift+1` (Start/Stop Recording), `Alt+Shift+2` (Pause/Resume), and `Alt+Shift+3` (Capture Step Now) with a reference card in Settings.
- **Discard Recording**: Stop and permanently delete an active draft recording from the Sidepanel or Floating Recording Card without opening the dashboard.
- **Guide & Step Productivity**: Duplicate guides, duplicate individual steps, copy selected steps into a new or existing guide, edit/replace hostnames across all steps, and reorder steps from the compact **Contents** panel.
- **Portable `.mimik` Export & Import**: Share sanitized `.mimik` archives with baked/redacted screenshots (Smart Blur permanently flattened and typed values stripped) and import them from the Library with strict schema validation.
- **Video & GIF Step Number Badges**: Render consistent guide-wide step numbers (`N / Total`) on every screenshot frame in video and GIF exports.
- **Custom AI Prompts & Granular AI Toggles**: Toggle AI auto-generation separately for step descriptions and guide title/summary, plus add custom AI instructions.
- **Video Voice-Over (TTS)**: Synthesize per-step narration for video exports via OpenAI TTS, ElevenLabs, or custom OpenAI-compatible TTS servers with a **Test voice** button in Settings.
- **Floating Recording Card**: Optional draggable on-page recording controls (Pause/Resume, Stop, Discard) as an alternative to the Side Panel.
- **Local Voice Transcript Recovery**: Persist spoken narration transcripts locally per guide with one-click step restoration and independent transcript deletion.
- **Capture Options**: Settings toggles to enable or disable recording keyboard shortcuts and typed text.

### Fixed & Optimized
- **Lazy Screenshot Rendering**: Render `ScreenshotView` canvases via `IntersectionObserver` (`400px` pre-load margin) to keep 30+ step guides fast and memory-light.
- **Smart Blur Security**: Restrict click-to-peek strictly to when the Smart Blur panel is open and re-blur all peeked fields automatically on close so recording clicks never expose redacted text.
- **Capture Hardening**: Prevent selector generation freezes on attribute-heavy inputs, preserve native drag on `draggable="true"` elements, snapshot menu/dropdown items on `pointerdown`, send right-click actions to AI, filter internal framework IDs from DOM context, and block content script injection on Chrome Web Store URLs.
- **Guide Me Manual Input**: Focus input steps and wait for user typing (`change`, `Enter`, or `blur` after input) instead of auto-filling values.

## [1.3.4] - 2026-12-15

### Added & Optimized
- **Pause & Resume Recording**: Added `CaptureState.PAUSED`, `pauseRecording`/`resumeRecording` messaging, content script listener suspension, sidepanel Pause/Resume toggle, amber status pill, and 7-locale translations.
- **Custom Voice Narration Servers & Models**: Added `custom` provider (`baseUrl`), per-provider model overrides, and `VOICE_CUSTOM_PROVIDER` validation across onboarding Step 2, Settings, and the transcription pipeline.
- **Rebranded Mascot & Icon Identity**: Centered default Mimik over a bold `+` backdrop across `mascot.svg`, `icon*.png`, `mimik-mark.png`, `pin-screenshot.png`, hero banner, and UI components.
- **Repository Craft & Community Health**: Rebuilt `README.md` with workspace/onboarding screenshots, added `SECURITY.md` and `CODE_OF_CONDUCT.md`, and updated `CONTRIBUTING.md`.

### Fixed & Cleaned
- **Onboarding Test Suite**: Added missing `useLocale`, `useI18n`, and `UI_LANGUAGES` exports to the `#i18n` mock in `vitest.setup.ts`, restoring 100% test pass rate across all 88 test files.
- **Shared UI Components**: Removed duplicated local mascot SVG in `sidepanel/App.tsx` and unified voice endpoint fields into `VoiceEndpointFields.tsx`.

## [1.3.3] - 2026-10-20

### Added
- **Top-Level Interface Language (UI Language)**:
  - Added Interface Language dropdown setting placed at the very top of the Settings view, above AI Descriptions.
  - Supports all 7 languages matching the AI Description Language (`en`, `id`, `zh-CN`, `es`, `pt-BR`, `fr`, `de`), plus Auto (System / Browser).
  - Reactive dynamic i18n engine using `useSyncExternalStore` for instantaneous UI updates without requiring page reload.
  - Synchronous `localStorage` cache (`mimik-ui-language`) eliminating any language flash or layout jump on load.
  - Cross-context synchronization via `BroadcastChannel('mimik-ui-locale')` across active sidepanels, fullviews, and tabs.
  - Added unit test suite for dynamic i18n system and 100% locale translation coverage for all 7 languages.
- **Mimik-plus Branding & Visual Identity**:
  - Redesigned mascot with metallic corner brackets, gold plus-lock latch on the seam, glowing plus-sparkler antenna, and blush cheeks.
  - Redesigned extension icon with high-contrast electric-cyan `+` badge and gold corner rivets.
  - Rendered high-resolution transparent PNG icon assets (`icon16.png`, `icon32.png`, `icon48.png`, `icon128.png`, `mimik-mark.png`).
  - Standardized extension naming to Mimik-plus across `package.json`, WXT manifest titles, HTML entrypoints, downloaded screenshots, and locales.
- **Chrome & Opera Production Distribution**:
  - Verified MV3 builds and zip packaging for both Google Chrome and Opera / Opera GX.
- **Comprehensive Documentation Rebuild**:
  - Rebuilt `README.md` and `README.id.md` reflecting Mimik-plus brand identity, with clear demo asset attribution captions.

## [1.3.1] - 2026-10-19

### Fixed
- **Mid-Recording Step Deletion Reliability**:
  - Eliminated the 800ms polling race condition that caused deleted steps to temporarily flicker back into view before database operations completed by introducing persistent client-side tracking (`deletedStepIdsRef`).
  - Added concurrent deletion support so multiple steps can be removed in sequence without blocking clicks or freezing the interface.
  - Wrapped delete button inside Radix UI Tooltip with a layout span and stop-propagation to ensure flawless click registration.
  - Guarded against jsdom/embedded scroll crashes with safe optional chaining on `scrollIntoView`.
  - Added automatic snapshot creation before single step deletion in dashboard view for full undo/redo history support.
  - Broadcasted `notifyGuidesChanged({ type: 'mutated' })` upon step deletion across all open tabs and sidepanels.

## [1.3.0] - 2026-10-19

### Added
- **Live Step Deletion**: Delete steps directly in the side panel during active recording without having to finish or stop the recording session. Includes automatic re-indexing, clean step numbering badges, and responsive optimistic UI.
- **Dynamic Model Selection**: Model dropdown now dynamically queries and displays available models from the provider's `/models` endpoint only after the API key is verified.
- **Reordered Settings Fields**: AI Settings layout updated to an intuitive flow: Provider → API Key → Dynamic Model Selection → Language.
- **Indonesian AI Captions Optimization**: Added few-shot natural Indonesian prompt guidelines and imperative tone enforcement to ensure high quality descriptions even with low-cost/free AI models.
- **Opera MV3 Support**: Added verified build scripts (`npm run build:opera`) and automated zip distribution packaging (`npm run zip:opera`).

### Fixed
- **Shadow DOM Piercing Selectors**: Resolved `CssSelectorGenerator: shadow root inferred` errors on complex enterprise web portals (such as Mazda systems) by introducing multi-level `host >>> inner` selector chaining.
- **InputSession Mid-Record Race Conditions**: Guarded `handleUpdateInputStep` and `handleFinalizeInputStep` in background service worker to prevent orphaned screenshots or lingering AI jobs if a step is removed while typing is active.
- **Client Input State Auto-Reset**: Content script `InputSession` automatically resets when a step deletion is acknowledged by the background, allowing seamless typing continuation.
- **Locale Test Coverage**: Added missing `settings.modelConnectFirst` translation to Chinese (`zh-CN.yml`) maintaining 100% test coverage across all supported locales.

## [1.2.0] - 2026-10-06

### Added
- **Google Gemini Provider**: Added support for Google Gemini as a built-in AI provider using Google's official OpenAI-compatible REST endpoint (`https://generativelanguage.googleapis.com/v1beta/openai`).
  - Supported models: `gemini-3.8-flash`, `gemini-3.7-flash`, `gemini-3.6-flash`.
  - Support for custom model input selection.

### Fixed
- **Custom Provider Key Check & Inference Fallback**:
  - Fixed logic bug where valid custom provider servers failed validation if inference probing returned HTTP 400/500, even when the model was present in the `/models` catalog.
  - Added inference probe fallback retry without `max_tokens` (resolves issues with reasoning and modern OpenAI-compatible endpoints).
  - Fixed custom provider state synchronization in `SettingsView.tsx` where API keys were wiped or not saved during provider switching or form editing.
  - Fixed error when initializing custom providers without API keys (e.g. local Ollama / LM Studio instances).
  - Enabled API key checking in onboarding wizard for custom providers.
