# Release Artifacts and Free-Signing Scope

Bismillah Ar-Rahman Ar-Raheem. Astaghfirullaaha wa atoobu ilayh.

This folder holds the final consumable installation artifacts for tagged releases (SPEC Section 17.3), committed by the release workflow after every tag push. The canonical download source is the GitHub Releases page, which carries the same files with `SHA256SUMS.txt`.

## Free-signing strategy (what "free" honestly means)

| Platform | Signing | Installability | Honest limitation |
| --- | --- | --- | --- |
| Windows (NSIS exe) | Self-signed Authenticode certificate generated on the CI runner (3-year validity, timestamped) | Installs normally; SmartScreen shows an unknown-publisher notice on first run | No EV certificate (paid); users click "More info > Run anyway" |
| Android (APK) | Ephemeral keystore via `keytool`, signed with `apksigner`, verified | Fully installable | A NEW keystore is generated per build, so updates are not upgrade-compatible until a persistent keystore is supplied via CI secrets; install may warn about unknown developers |
| macOS (DMG/app) | Ad-hoc codesign (`codesign -s -`) | Launches locally; no Gatekeeper notarization | Notarization requires a paid Apple Developer account |
| Linux (AppImage/deb) | No signature required by the platform | Fully installable | — |
| iOS | Best-effort unsigned build | NOT installable on devices without an Apple developer account | There is no free iOS distribution path - this is stated plainly rather than pretended |

Upgrade note for Android: to keep a stable signing identity across releases, provide a base64-encoded keystore as the `ANDROID_KEYSTORE_B64` secret and the workflow will prefer it over the ephemeral one; without the secret, the ephemeral keystore keeps releases working but users must reinstall on upgrade.

## Verification

Every artifact is checksummed in `SHA256SUMS.txt` (`sha256sum`). Verify after download: `sha256sum -c SHA256SUMS.txt`.

## Policy

Only final consumables belong here (installers, portable executables, APK, checksums). Intermediate build outputs never enter the repository. Releases are cut from version tags only; the release workflow also publishes the same artifacts to the GitHub Release page for direct download.

Astaghfirullaaha wa atoobu ilayh.
