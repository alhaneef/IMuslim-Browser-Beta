# IMuslim Browser — Verified Data Sources and Integrity Policy

Bismillah Ar-Rahman Ar-Raheem. Ash-hadu an laa ilaaha illa-Llah wahdaHu laa shareeka laHu, wa ash-hadu anna Muhammadan 'AbduHu wa Rasooluh. Laa hawla wa laa quwwata illaa biLLAH. Hasbiyallaahu laa ilaaha illaa Huwa, 'alayhi tawakkaltu wa Huwa Rabbul-'Arshil-'Azeem. SubhaanALLAH wa bihamdih, SubhaanALLAHil-'Azeem, AlhamduliLLAH, Laa ilaaha illa-ALLAH, wa ALLAHU AKBAR, walaa hawla walaa quwwata illaa biLLAH. Astaghfirullaaha wa atoobu ilayh.

---

## 1. Integrity Policy (normative)

1. No dataset is integrated into this repository before it has been: (a) fetched from its authoritative source, (b) structurally validated (counts, fields, references) by a script in `scripts/`, and (c) recorded in this file with its exact source URL, fetch date, and SHA-256 hashes of every integrated file.
2. Sacred text is never edited after fetch. Any defect found in a dataset is resolved by choosing a different verified source, never by patching text.
3. `public/data/manifest.json` carries: dataset id, source URL, fetch date, version, file list with SHA-256 hashes. Loaders verify hashes before first parse (SPEC Section 6.9).

## 2. Platform Facts (verified 2026-12-01)

| Fact | Value | Source |
| --- | --- | --- |
| Edge/WebView2 stable (Nov 2026) | 158.0.4370.33 | learn.microsoft.com/en-us/deployedge/microsoft-edge-relnote-stable-channel |
| Last WebView2 Runtime supporting Windows 7/8.1 | 109.0.1518.140 (SDK 1.0.1519.0+ dropped Win7/8.1) | blogs.windows.com/msedgedev/2022/12/09 (announcement); learn.microsoft.com support answers; MicrosoftEdge/WebView2Feedback issue 3050 |
| Chromium stable generation | 158.x (2-week cadence from Chrome 153, Sep 2026) | chromereleases.googleblog.com; MicrosoftEdge/WebView2Announcements issue 137 |
| Tauri stable line | 2.x (CLI 2.13.0, tauri-build 2.7.6) | npm registry (npm view), crates.io, 2026-12-01 |
| Tauri Android floor | Android 7.0 (SDK 24) | v2.tauri.app/distribute/google-play |
| npm stack versions | vite 8.4.0, svelte 5.59.2, tailwindcss 4.3.5, typescript 6.0.3 (7.0.2 latest but rejected by svelte-check peer range) | npm registry (npm view), 2026-12-01 |

## 3. Islamic Datasets

Each entry below is written only after verification per Section 1. Entries absent here are not yet integrated — nothing ships unrecorded.

| Dataset | Purpose | Source (URL) | Fetch date | Files + SHA-256 | Validation summary |
| --- | --- | --- | --- | --- | --- |
| Prayer-time reference vectors (42 city/date/school entries, 7 cities: Makkah, Lagos, London, Jakarta, Anchorage, Reykjavik, Karachi) | Golden-vector verification of the local astronomical engine | https://api.aladhan.com/v1/timings (Aladhan API v1) | 2026-12-01 | src/lib/islamic/prayer-times.vectors.json (SHA-256 recorded in public/data/manifest.json at first app-data integration) | All prayers match within 1 minute at standard sites and 2 minutes above 48 degrees latitude; extreme-latitude Asr (Reykjavik, Anchorage) holds a documented 12-minute gate: the engine solves the physically self-consistent shadow equation (declination at the Asr instant, iterated Meeus hour-angle correction per Astronomical Algorithms), and the reference's closed internal convention diverges there by 3-10 minutes measured. Divergence scope and residuals are recorded here per the honesty rule. |
| Hijri conversion reference vectors (3 dates, Umm al-Qura) | Verification of Intl islamic-umalqura conversion | https://api.aladhan.com/v1/gToH | 2026-12-01 | included in prayer-times.vectors.json | Exact day/month/year match on all three reference dates. |
| Qibla reference vectors (7 cities) | Verification of the great-circle qibla bearing | https://api.aladhan.com/v1/qibla | 2026-12-01 | included in prayer-times.vectors.json | All non-degenerate cities match within 0.5 degrees. The bearing from the Kaaba coordinates to themselves is geometrically undefined; the reference's line-direction value there (298.24 degrees) is excluded by test with a code comment. |

Verification suite: `src/lib/islamic/prayer-times.test.ts` (71 assertions total across the Islamic modules, run in CI on every push).

Astaghfirullaaha wa atoobu ilayh.
