# IMuslim Browser — Alpha Preview 0.00001

Bismillah Ar-Rahman Ar-Raheem. Astaghfirullaaha wa atoobu ilayh.

This folder holds the **consumable artifacts** — each one is a finished installer / application file: download it, install or run it on the matching OS, and it works. No build steps, no other downloads, nothing else to do first.

## Artifacts

| File | Platform | What it is |
| --- | --- | --- |
| `IMuslim-Browser-AlphaPreview-0.00001-android-arm64.apk` | Android 7+ (arm64) | Standard Android application package, keystore-signed; sideload and open |
| `IMuslim-Browser-AlphaPreview-0.00001-windows-x64-portable.exe` | Windows 10/11 x64 | Portable single-file application: double-click and the app opens in your browser; delete the file to remove it |
| `IMuslim-Browser-AlphaPreview-0.00001-linux-x64-portable` | Linux x64 | Same portable application for Linux |
| `IMuslim-Browser-AlphaPreview-0.00001-macos-x64-portable` | macOS (Intel; Apple Silicon via Rosetta) | Same portable application for macOS |

Every portable file embeds the **complete application and its runtime** (~32 MB). On first run it serves the app on `127.0.0.1` (localhost only, first free port from 14210), prints the URL, and opens your default browser. `IMUSLIM_NO_OPEN=1` disables auto-open; `IMUSLIM_PORT` picks a fixed port. Nothing is written outside your browser's own localStorage.

## Verify before installing (free signing)

| Artifact | Signature |
| --- | --- |
| Android APK | Real keystore signature (`apksigner`, RSA-2048; keystore committed as `imuslim-alpha.keystore` for a stable upgrade identity); Android verifies it at install automatically |
| Portable executables | Ed25519 detached signature + SHA-256, verifiable with OpenSSL |

```sh
sha256sum -c SHA256SUMS.txt
openssl pkeyutl -verify -pubin -inkey IMuslimSign.pub -rawin \
  -in IMuslim-Browser-AlphaPreview-0.00001-windows-x64-portable.exe \
  -sigfile IMuslim-Browser-AlphaPreview-0.00001-windows-x64-portable.exe.sig
# → "Signature Verified Successfully"
```

APK self-verification with the build tools: `apksigner verify --print-certs IMuslim-Browser-AlphaPreview-0.00001-android-arm64.apk`. The keystore password is documented intentionally for this free alpha (`imuslim-alpha-00001`) so the signing identity stays stable across releases; a production identity would move to secrets.

## Honest notes

- Windows/macOS portable files carry the Ed25519 + SHA-256 signatures above, not Authenticode/notarization (paid programs) — SmartScreen/Gatekeeper may show a first-run notice ("More info → Run anyway" / right-click → Open).
- Android warns about unknown developers for any sideloaded APK; the signature itself is a real install-time signature.
- iOS has no free device-install path at all — stated plainly rather than pretended.

## What this Alpha Preview is

The complete application as built on `main`: first-run onboarding (welcome, language/theme with live Arabic RTL, prayer location with city presets and custom coordinates), mobile bottom navigation, dashboard with Hijri date and live prayer countdown, Qur'an (6236 verified ayat), Hadith (Bukhari, Muslim, Nawawi, Hisn al-Muslim), Adhkar with reminders, Salah Mode, Khatm/Azm, Projects/Todos/Notes, and privacy-first IMuslim Search — all local-first, integrity-manifest-verified, XSS-hardened (DOM-proven). Astaghfirullaaha wa atoobu ilayh.
