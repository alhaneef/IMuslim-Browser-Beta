# IMuslim Browser — Alpha Preview 0.00001

Bismillah Ar-Rahman Ar-Raheem. Astaghfirullaaha wa atoobu ilayh.

This folder holds the consumable release artifacts. Alpha Preview 0.00001 was **built and signed locally** (not by CI): each artifact is a single-file executable embedding the complete application and its runtime (Node.js SEA), serving the app on `127.0.0.1` only and opening your browser. Every byte of the app is embedded; no network beyond the HTTPS allow-listed providers you choose to query in Search.

## Contents

| File | Meaning |
| --- | --- |
| `IMuslim-Browser-AlphaPreview-0.00001-<os>-x64.part00/.part01` | The executable, split into parts (see Rejoin) |
| `…linux-x64.sig`, `…windows-x64.exe.sig`, `…macos-x64.sig` | Ed25519 detached signatures over the rejoined executable |
| `SHA256SUMS.txt` | SHA-256 checksums of the rejoined executables |
| `IMuslimSign.pub` | Public key to verify the signatures |

## Rejoin (one command per platform artifact)

```sh
cat IMuslim-Browser-AlphaPreview-0.00001-linux-x64.part* > IMuslim-Browser-AlphaPreview-0.00001-linux-x64
chmod +x IMuslim-Browser-AlphaPreview-0.00001-linux-x64
```

(Do the same for the `-windows-x64.exe` and `-macos-x64` parts.) The rejoin is verified: the checksums of the rejoined files match `SHA256SUMS.txt` byte-for-byte.

## Verify before running

```sh
sha256sum -c SHA256SUMS.txt
openssl pkeyutl -verify -pubin -inkey IMuslimSign.pub -rawin \
  -in IMuslim-Browser-AlphaPreview-0.00001-linux-x64 \
  -sigfile IMuslim-Browser-AlphaPreview-0.00001-linux-x64.sig
```

`Verified OK` proves the artifact is exactly the signed build.

## Run

```sh
./IMuslim-Browser-AlphaPreview-0.00001-linux-x64        # Linux
./IMuslim-Browser-AlphaPreview-0.00001-macos-x64        # macOS (right-click > Open if Gatekeeper asks)
IMuslim-Browser-AlphaPreview-0.00001-windows-x64.exe    # Windows (double-click)
```

The app binds `127.0.0.1` (first free port from 14210), prints the URL, and opens your default browser. `IMUSLIM_NO_OPEN=1` disables auto-open; `IMUSLIM_PORT` picks a specific port. Nothing is written outside your browser's own localStorage; deleting the executable removes the app (data lives in the browser profile you used).

## Free-signing scope (honest)

- These artifacts: **Ed25519 detached signatures + SHA-256 checksums** — fully free, verifiable with OpenSSL against `IMuslimSign.pub`. Linux requires no OS-level signature; Windows/macOS binaries are not Authenticode/notarized (both require paid programs), so OS warnings are expected on first run.
- The GitHub workflow channel additionally builds the native Tauri installers (NSIS exe with self-signed Authenticode, Android keystore-signed APK, macOS ad-hoc DMG) on runners, because this sandbox lacks WebKitGTK (no sudo) and the ~5 GB Android NDK exceeds local disk — stated plainly rather than pretended. iOS has no free device-install path at all.

## What this Alpha Preview is

The complete application as built on `main`: dashboard with Hijri date and live prayer countdown, Qur'an (6236 verified ayat), Hadith (Bukhari, Muslim, Nawawi, Hisn al-Muslim), Adhkar with reminders, Salah Mode, Khatm/Azm, Projects/Todos/Notes, and privacy-first IMuslim Search — all local-first, integrity-manifest-verified, XSS-hardened (DOM-proven). Astaghfirullaaha wa atoobu ilayh.
