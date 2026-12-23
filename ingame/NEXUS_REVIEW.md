# Tyria Companion — notes for Raidcore Nexus reviewers

This document describes what the Tyria Companion Nexus addon does, so that reviewers can check it against the
Raidcore Addon Policy and the ArenaNet Terms of Service. It covers the addon starting with version 0.97.0.

Tyria Companion is a fan-made companion app for Guild Wars 2 (guides, achievements, legendary armory, lore).
It is not affiliated with ArenaNet or NCSoft. The same app also exists as a Windows desktop program and an Android app;
this addon shows it inside the game.

## Summary

| Review item | Implementation |
|---|---|
| Game memory | **None.** No memory reading or writing, no signature scanning, no hooks or detours. Game state comes only from MumbleLink through the public Nexus `DataLink` API (used to detect the game window). |
| Gameplay automation | **None.** No simulated input, no skill activation, no movement, no inventory or trading actions. Since 0.97.0 the addon no longer sends any keystrokes to the game: a copied chat code goes to the clipboard and the player pastes it with Ctrl+V. |
| Game client modification | **None.** No game files are changed. |
| Reverse-engineered code | **None.** |
| Information shown | Content from the official Guild Wars 2 API (account data with the player's own API key), the official wikis and the French community site Le Bus Magique. |
| Companion process | Yes, see below: `addons\TyriaCompanion\tyria-companion-ingame.exe` runs the app's web interface in an off-screen Chromium (CEF). |
| Downloads | The Chromium engine is downloaded once, **only after the player clicks "Download and install"**, from this repository's GitHub release, and its SHA-256 is checked before installation. |
| Updates | Nexus GitHub update provider (`https://github.com/Arse14/tyria-companion`). The addon has no updater of its own for the DLL. |
| Telemetry, ads, accounts | None. No analytics, no tracking, no developer server. |
| API key | Stored in the Windows Credential Manager (service `tyria-companion`), shared with the desktop app. Never written to logs or files. |
| AI assistance | Much of the code was written with the help of Claude (Anthropic). Declared for the **AI Notice** classification. The developer reviews, tests and is responsible for everything that ships. |

## How it works

The addon has three parts, all in this repository under `ingame/`:

- `addon/` — the Nexus addon (`TyriaCompanion.dll`, Rust, built on [nexus-rs](https://github.com/zerthox/nexus-rs)).
  It registers one keybind (`ALT+SHIFT+Y` by default), one Quick Access icon, a render callback and a WndProc callback.
  It draws the app's latest frame as a texture in an ImGui window and forwards mouse and keyboard events to the
  companion process **only while that window is hovered or focused**. Otherwise all input goes to the game unchanged.
- `host/` — the companion process (`tyria-companion-ingame.exe`). It runs the app's web interface (the `src/` folder of
  this repository) in an off-screen Chromium Embedded Framework browser, served from `127.0.0.1` only, and writes each
  rendered frame to shared memory. Navigation is restricted to the local origin. Its native commands are listed in
  `host/src/server.rs` (`invoke`). Outbound HTTP made by the host itself is limited to a fixed allow-list (`fetch_text`).
- `ipc/` — the shared-memory layout between the two (`Local\TyriaCompanionInGame_<game pid>`).

The companion process is started by the addon on load, stopped on unload, and restarted at most three times in two
minutes if it crashes.

## First launch and engine download (`addon/src/runtime.rs`)

The Nexus library installs a single DLL. The engine (companion process + CEF, about 300 MB unpacked) is published next
to it in the same GitHub release as `TyriaCompanion-moteur-<version>.zip`.

1. On load, the addon checks `addons\TyriaCompanion\runtime-version.txt`. If it is missing, or does not match the DLL's
   version (for example after Nexus updated the DLL), the companion process is **not** started.
2. A window explains what is needed and how big it is, with two buttons: "Download and install" and "Later".
   Nothing is downloaded until the player clicks.
3. The download comes only from
   `https://github.com/Arse14/tyria-companion/releases/download/v<version>/TyriaCompanion-moteur-<version>.zip`
   (HTTPS through Windows Schannel), on a background thread.
4. Its SHA-256 is compared with the value compiled into the DLL by the release workflow (`TC_RUNTIME_SHA256`); local
   builds without that value read the `.sha256` file published next to the package. On mismatch the file is deleted
   and nothing is installed.
5. The package is extracted into `addons\TyriaCompanion\` only (entries whose path would leave that folder are
   rejected). `runtime-version.txt` is written last.

Players can also use the classic installer (`Tyria.Companion_<version>_en-jeu_setup.exe`) from the same release,
which installs the DLL and the engine together.

## Network surface

- Addon (DLL): `github.com` release downloads only (redirected by GitHub to its asset storage), and only after consent.
- Companion process (web interface): official Guild Wars 2 API (`api.guildwars2.com`, `render.guildwars2.com`),
  official wikis, Le Bus Magique, and embedded YouTube videos (`youtube-nocookie.com`). In game, links never open an
  external browser.

## Build

- Release workflow: [`.github/workflows/build-ingame.yml`](../.github/workflows/build-ingame.yml) (Windows runner).
- Build locally: `cd ingame && cargo build --release` (CEF is downloaded by the `cef` crate at build time).
- No compiled binaries are tracked in the repository.

## Contact

Issues: https://github.com/Arse14/tyria-companion/issues
