# IMuslim Browser — Technical Architecture

Bismillah Ar-Rahman Ar-Raheem. Ash-hadu an laa ilaaha illa-Llah wahdaHu laa shareeka laHu, wa ash-hadu anna Muhammadan 'AbduHu wa Rasooluh. Laa hawla wa laa quwwata illaa biLLAH. Hasbiyallaahu laa ilaaha illaa Huwa, 'alayhi tawakkaltu wa Huwa Rabbul-'Arshil-'Azeem. SubhaanALLAH wa bihamdih, SubhaanALLAHil-'Azeem, AlhamduliLLAH, Laa ilaaha illa-ALLAH, wa ALLAHU AKBAR, walaa hawla walaa quwwata illaa biLLAH. Astaghfirullaaha wa atoobu ilayh.

---

## 1. Stack (versions verified 2026-12-01)

| Layer | Technology | Version | Verification source |
| --- | --- | --- | --- |
| Native core | Rust + Tauri 2 | Tauri 2.x stable (CLI 2.13.0, tauri-build 2.7.6 line) | crates.io / npm registry, 2026-12-01 |
| Windows engine | WebView2 (Chromium) | Evergreen 158.x line; 109.0.1518.140 final on Win7 | Microsoft Edge release notes; WebView2 support announcement |
| macOS/iOS engine | WKWebView (WebKit) | System engine | Apple platform |
| Linux engine | WebKitGTK | Distribution engine | Distribution |
| Android engine | System WebView (Chromium) | System-updated; platform floor Android 7.0 (SDK 24) | Tauri v2 platform docs |
| UI framework | Svelte 5 (runes) | 5.59.2 | npm registry, 2026-12-01 |
| Bundler | Vite | 8.4.0 | npm registry, 2026-12-01 |
| Styling | Tailwind CSS | 4.3.5 | npm registry, 2026-12-01 |
| Language | TypeScript | 6.0.3 (latest line supported by the svelte-check 4.7.9 toolchain; TypeScript 7.0.2 is current but not yet accepted by the type-checking tooling) | npm registry, 2026-12-01; npm ERESOLVE peer check |
| Unit tests | Vitest | Current 3.x line | npm registry, pinned at scaffold |

Rationale: the native core must be small and memory-lean (Rust), the UI must compile to minimal JavaScript (Svelte), and the engines must come from the platform (Tauri 2 system-webview model) so the product is genuinely multi-engine and lightweight instead of shipping a full bundled Chromium. This directly serves the 1 GB-RAM goal in `docs/SPECIFICATIONS.md` Section 14.

## 2. Repository Layout

```
IMuslim-Browser-Beta/
  Core_Working_Protocol.md        binding protocol for all agents
  README.md
  docs/
    SPECIFICATIONS.md             product specification (authoritative)
    ARCHITECTURE.md               this document
    UI_UX_DESIGN_STANDARD.md      binding UI/UX standard
    DATA_SOURCES.md               verified data sources + integrity hashes
    BENCHMARKS.md                 executed performance measurements
  release/                        final consumable artifacts for tagged releases
  src/                            Svelte application (UI + apps + services)
    lib/
      core/                       engine-capability layer, security, ipc bridge
      islamic/                    prayer times, hijri, qibla, khatm math
      data/                       dataset loaders + integrity verification
      apps/                       quran, hadith, adhkar, salah, khatm, pm, notes, search
      dashboard/                  new-tab dashboard widget system
      i18n/                       translation layers (en, ar)
      stores/                     Svelte state (settings, session, tabs)
  src-tauri/                      Rust core (shell, webviews, IPC, notifications)
    src/
    capabilities/                 least-privilege permission grants
  public/data/                    bundled Islamic datasets (integrity-hashed)
  scripts/                        build, data-pipeline, and benchmark scripts
  .github/workflows/              CI: test, build matrix, release
```

## 3. Frontend Architecture

1. **Svelte 5 runes** for state; one store per domain (`settings`, `tabs`, `khatm`, `salah`, `adhkar`, `pm`, `notes`); stores are plain, serializable state kept in a versioned persistence layer (Section 7).
2. **Pure TypeScript domain modules** (`src/lib/islamic/`, `src/lib/core/`): zero UI imports, fully unit-testable. The prayer-time engine, Hijri conversion, qibla bearing, and khatm plan arithmetic live here and carry golden-vector test suites.
3. **Data access** (`src/lib/data/`): dataset loaders stream per-surah / per-collection files on demand (never whole-corpus at startup); every loader verifies the file's SHA-256 against the manifest before first parse, then caches the parsed index in memory with an LRU bound.
4. **i18n**: string catalog per locale (`en`, `ar`), typed keys, RTL directionality set at root; no raw literals in components.
5. **Routing**: internal apps are Svelte routes inside the shell webview (`internal://dashboard`, `internal://quran`, `internal://salah`, and so on); external pages load in separate tab webviews.

## 4. Native Core (Rust / Tauri 2) Design

1. **Shell window** hosts the chrome UI webview plus N tab webviews (Tauri 2 multi-webview). The chrome never shares a webview with remote content.
2. **Tab webview policy**: per-webview isolated configuration; remote tabs get remote-capable config with strict defaults; internal tabs get CSP-locked config pointing at bundled assets only.
3. **Suspension manager** (Rust): enforces the live-webview budget (SPEC Section 4.1); suspending a tab captures its session record via the web layer, destroys the webview, and keeps an O(KB) record; restore rebuilds the webview and replays the record.
4. **Command surface** (the only bridge): `tab_*`, `window_*`, `notify_*`, `storage_*`, `audio_*`, `download_*` command families, each with typed, bounds-checked arguments. No `eval`, no arbitrary-command pass-through, no shell execution commands exist.
5. **Capabilities**: least-privilege grants declared per webview (`src-tauri/capabilities/`); the chrome webview gets notification + storage + audio commands; remote tabs get none of them.
6. **Notifications**: native notifications via the Tauri notification plugin only; adhkar/salah schedulers in the web layer send content through the validated `notify_*` family.
7. **Single instance**: enforced; secondary launches focus the existing window.

## 5. Tab Lifecycle State Machine

```
created -> loading -> live -> (a) active | (b) background
background --[budget pressure or user close-keep]--> suspended (record kept)
suspended --[focus]--> loading (restore) -> live
any state --[user close]--> closed (undoable 25-deep stack)
```

1. Suspension triggers: live budget exceeded (LRU eviction), user action, low-memory OS signal (platform-permitting), private-window close.
2. A suspended tab record contains: URL, title, favicon hash, scroll offsets, history stack (bounded), draft-text snapshot (bounded to 64 KB), per-tab zoom, pinned flag, opened-at timestamp. Draft snapshots are plaintext-safe (sanitized) and never persisted in private tabs.
3. Restore replays history position exactly; form drafts are re-injected only for same-origin URLs.

## 6. IMuslim Search Client Design

1. `SearchAdapter` interface: `id`, `name`, `endpoint builder (query) -> Request`, `responseSchema` (JSON Schema), `normalizer (raw) -> Result[]`, `rateLimit`, `timeoutMs`. Adapters are declaratively defined and schema-validated at runtime; a malformed provider response yields zero results plus a visible adapter health state, never a crash or injected markup.
2. Candidate pipeline: fan-out adapters (max 3 concurrent) -> normalize -> dedupe by normalized URL -> score (title/body term overlap, source class, freshness) -> render. Scores are deterministic and logged locally per query for transparency (clearable).
3. Islamic instant-answer layer runs before web rendering: bundled datasets answer `ayah <ref>`, `hadith <collection> <n>`, `salah <city>`, `hijri <date>` intents from on-device data with zero network.
4. The Layer 5 index service (SPEC Section 5.1) is a separate future deliverable; the client's `SearchAdapter` interface is its integration point (an `imuslim-index` adapter is spec'd, not yet implemented — no stub code ships).

## 7. Persistence Schema

1. Location: platform app-data directory; JSON files with a `schemaVersion` envelope; writes are atomic (temp file + rename); stores: `settings.json`, `session.json`, `khatm.json`, `pm.json`, `notes/` (one file per note + `notes.index.json`), `bookmarks.json`, `history.json` (append + compaction), `adhkar-progress.json`.
2. Migration: every store load runs versioned migrations forward-only; an unknown future schema version is refused (no silent downgrade); a corrupted store is quarantined to `<store>.corrupt-<timestamp>` and rebuilt empty with a user-visible notice.
3. Size bounds: history compaction at 50 MB; notes attachments live outside JSON; session records bounded per SPEC Section 5.2.

## 8. Testing Strategy

1. **Golden-vector unit tests** for: prayer times (test cities: Makkah, Lagos, London, Jakarta, Reykjavik midsummer, Anchorage winter; methods: MWL, ISNA, Umm al-Qura, Karachi; Asr both madhhabs), Hijri conversions (known-date vectors across the Umm al-Qura supported range, plus offset behavior), qibla bearings (known cities), khatm plan arithmetic (pace, debt, queue continuity), sanitizers (XSS payload corpus), storage migrations.
2. Component tests for dashboard widgets and the salah-countdown logic (time-fake driven, never real-clock flaky).
3. CI: `test` job (frontend unit + component), `build-web` job, platform build matrix (Section 10), each gating merge-to-main commits.

## 9. Security Layering (summary; normative detail in SPEC Section 15)

1. Remote content: separate webviews, no bridge capabilities, strict per-webview config.
2. Internal UI: CSP default-deny, bundle-only scripts, sanitized-only HTML paths, typed IPC with bounds checks.
3. Storage: atomic versioned stores; optional app-lock; notes payload encryption (Argon2id + XChaCha20-Poly1305).
4. Supply chain: dependencies pinned; lockfile committed; dataset integrity hashes enforced at load.

## 10. CI/CD

1. Workflows: `ci.yml` (test + web build on every push), `build.yml` (platform matrix on tag or manual dispatch: windows-latest exe, ubuntu-latest AppImage + Android APK, macos-latest dmg + iOS archive), `release.yml` (tagged: artifacts + SHA-256 checksums attached to the GitHub Release).
2. The Rust desktop/mobile builds run on GitHub runners (this sandbox cannot install the Linux WebKitGTK development libraries; no sudo). Frontend build + tests run locally on every milestone before commit, per the Core Working Protocol build gate.

Astaghfirullaaha wa atoobu ilayh.
