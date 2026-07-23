# AGENTS.md

## Cursor Cloud specific instructions

### What this repo is
This repository contains a single product: **`chrome-t-click-scroll/`**, a Chrome
**Manifest V3** browser extension ("T+Click Scroll Up"). Holding the `T` key and
left-clicking scrolls the nearest scrollable container up by ~1000px. It is a
content-script-only extension (`content.js`) injected into all pages at
`document_start`.

There is **no build system, no package manager, no dependencies, no tests, and no
lint tooling** — it is plain vanilla JS loaded directly by the browser. There is
nothing to install; the startup update script is intentionally a no-op.
(The root file `260108.txt` is unrelated non-code text and can be ignored.)

### Running / testing the extension (important, non-obvious)
Manual load via `chrome://extensions` → "Load unpacked" is the documented human
workflow (see `chrome-t-click-scroll/README.md`, in Korean). For automated/headless
loading in this cloud VM, note these gotchas:

- **`--load-extension` does NOT work.** Branded Chrome 137+ removed the
  `--load-extension` CLI switch, and the old `--disable-features=DisableLoadExtensionCommandLineSwitch`
  workaround also stopped working in Chrome 142+. The VM ships branded Google Chrome,
  so these flags silently load nothing.
- **Load via CDP instead.** Launch Chrome with `--remote-debugging-pipe` and
  `--enable-unsafe-extension-debugging`, then send the `Extensions.loadUnpacked`
  DevTools command (with `{"path": "/workspace/chrome-t-click-scroll"}`) over the
  pipe. `Extensions.loadUnpacked` is only available over the pipe transport, not the
  `--remote-debugging-port` websocket.
- **Chrome exits when the pipe closes.** The process launched with
  `--remote-debugging-pipe` shuts down as soon as the controlling pipe is closed, so
  the loader process must stay alive (e.g. keep it running in a tmux session) for the
  browser to remain open for GUI testing.
- **Content scripts need http(s), not `file://`.** The content script will not inject
  on `file://` URLs unless "Allow access to file URLs" is enabled. Serve the test page
  over http (e.g. `python3 -m http.server`) when verifying behavior.
- The GUI display for manual/`computerUse` testing is `DISPLAY=:1`; the `google-chrome`
  wrapper already adds `--remote-debugging-port=9222`, a fixed user-data-dir, and
  window sizing.

### Verifying behavior
Load an http test page with a tall scrollable body, scroll to the bottom, then
simulate keydown `T` → left mouse click → keyup `T` (via CDP `Input.dispatchKeyEvent`/
`Input.dispatchMouseEvent`, or real xdotool events). `document.scrollingElement.scrollTop`
should decrease by ~1000px per T+click.
