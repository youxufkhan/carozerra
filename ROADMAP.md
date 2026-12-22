# Carozerra Roadmap

This document outlines the planned features, requested enhancements, and future direction for the Carozerra project, ordered roughly by priority and effort.

## 🟢 High Priority / Quick Wins

*   **Windows Build** — *shipped as beta in v1.3.0-beta.1*
    *   *Details:* Package and release the desktop visualizer for Windows users, allowing the floating widget to run natively on Windows desktops.
    *   *Done:* `packaging/carozerra.spec` builds a single 46.7 MB `carozerra.exe` (PyInstaller, onefile, no console), with the icon generated from the faceplate art at build time. `.github/workflows/windows-check.yml` builds and smoke-tests it on every relevant change; `release.yml` runs the same build+smoke and attaches the `.exe` to tagged releases. CI's screenshot confirms DWM composites the frameless translucent window correctly and a clip plays from inside the frozen exe — and the author has now run it by hand on a real Windows machine (resize and HiDPI included).
    *   *Open — needed before a stable (non-beta) release:* confirm the **volume knob** by hand on a real Windows machine. It did nothing up to v1.3.0-beta.2 because it only drove `wpctl`/`pactl`; it now controls the default output device through `pycaw` (fixed on `main`, unreleased).
    *   *Open — inherent to an unsigned binary:* SmartScreen warns on first launch, and PyInstaller output draws antivirus false positives (UPX is deliberately off in the spec for that reason). Code signing costs money; until then this stays labelled beta with the warning documented in the README.
*   **Android App for Head Units** — *shipped as beta in v1.3.0-beta.2*
    *   *Details:* A native Android application for modern Android-based aftermarket head units, bringing the retro Pioneer aesthetic back to the dashboard.
    *   *Done:* A Kotlin app (`android/`, `minSdk 29`) with 17 live faceplate controls, each mapped to the function the DEH-P7600MP owner's manual prints against it — versus 5 in `carozerra.py`. Landscape-locked, immersive fullscreen, and `FLAG_KEEP_SCREEN_ON` so the display doesn't blank mid-clip. `.github/workflows/android-check.yml` builds, unit-tests, and instrumented-tests it on every relevant push/PR; `release.yml` now attaches a `carozerra_<version>_android.apk` to tagged releases alongside the `.deb` and `.exe`. Built and verified on an Android emulator (API 29, landscape, both a generic Pixel profile and an Automotive profile).
    *   *Open — needed before a stable (non-beta) release:* **untested on real head-unit hardware** — emulator-only so far, same caveat the Windows build carries. **Debug-signed** — no release keystore yet, so a newer build must be uninstalled before reinstalling; same open item as the Windows build's missing code signing. **The level meters don't work on real hardware yet** — on a Redmi Note 14 (Android 16) playing YouTube Music, with the permission granted, the legacy `Visualizer(0)` output-mix capture still gets no signal, so the app falls back to `NO SIGNAL` with the meter zone hidden (the emulator, with no audio HAL, fails the same way). The fix is migrating to Android's playback-capture API (`AudioPlaybackCaptureConfiguration` via `MediaProjection`), which needs a capture-consent dialog and a foreground service; ~1–2 days.

## 🟡 Medium Priority / Platform Expansion

*   **Multiple Head-Unit Skins**
    *   *Details:* Support switching the faceplate/display style — e.g. a Kenwood/Alpine green-VFD skin, an amber hi-fi VFD skin, a modern-LCD skin — alongside the existing Pioneer OEL faceplate. Motivated by a similar community gallery project ([jonaudi.xyz/units](https://www.jonaudi.xyz/units/)) and by the "Color" clip category (genuinely full-color content currently shown through the cyan-OEL cosmetic overlay it wasn't designed for) — a natural first real use case for a second skin. The web player's ↑↓ keys are reserved for switching between skins; ←→ already browse animations.
*   **Windows Screensaver**
    *   *Details:* Ship the Windows app as a `.scr` screensaver, requested in [#5](https://github.com/youxufkhan/carozerra/issues/5). A `.scr` is a renamed `.exe` that handles `/s` (run), `/p` (preview) and `/c` (settings). Needs a fullscreen mode that exits on mouse or keyboard input, multi-monitor support, and a small settings window to pick clips.
    *   *Open question:* show the whole faceplate, or just the blue display filling the monitor? Asked in the issue.
*   **Additional Linux Distributions**
    *   *Details:* Expand Linux packaging beyond just the current Debian (`.deb`) releases. Look into supporting Arch, RPM-based distros, or universal formats like Flatpak/AppImage.
*   **Reverse-Engineer the `.lka` Container Format**
    *   *Details:* Community-contributed discs also included `ent_disp.lka` and `Default_all.LKA` — neither matches the `zLKD` magic bytes our decoder expects, and their format is currently unknown. Needs its own investigation before any content inside them can be extracted.
*   **Back-Port the Android Hitboxes to the Desktop App**
    *   *Details:* The Android app measures hitboxes for ten controls the desktop app never wired — `TA`, `DISPLAY`, `TEXT`, `AUDIO`, the nav knob's centre press, `OPEN`, `ENTERTAINMENT`, `EQ-EX`, `EQ` and `SOURCE` — giving that faceplate 17 live controls versus 5 in `carozerra.py`, each mapped to the function the DEH-P7600MP manual prints against it. Fold those entries back into `carozerra.py`'s `G` dict and wire the desktop equivalents, so Linux, Windows and Android share one geometry table instead of two that can drift. Deliberately deferred: it doesn't block the Android work, and doing it after the Android measurements are verified against a debug overlay means porting numbers that are already known good.

## 🔴 Long-Term / New Ecosystems

*   **Android Live Wallpaper & Widget**
    *   *Details:* Develop an Android animated background (Live Wallpaper) that plays the `.lkd` clips, and a homescreen media control widget styled like the classic head unit.
