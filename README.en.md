# Axon templates

Application templates for `axon-gui init`: four hosts (PySide6 / pywebview / Tauri 2 / MyGo) × frontend frameworks, 13 templates in total.

```bash
axon-gui init --list                        # all 13 templates
axon-gui init myapp -t pyside6-vue          # default: PySide6 + Vue 3
axon-gui init myapp -t pyside6-react        # PySide6 + React 19
axon-gui init myapp -t pyside6-angular      # PySide6 + Angular 22
axon-gui init myapp -t pyside6-vue --shell  # frameless window (axon-shell)
axon-gui init myapp -t pywebview-vanilla    # no Qt: system WebView
axon-gui init myapp -t pywebview-vue        # pywebview + Vue 3
axon-gui init myapp -t pywebview-react      # pywebview + React 19
axon-gui init myapp -t pywebview-angular    # pywebview + Angular 22
```

`vue` / `react` / `angular` are aliases of `pyside6-*`; `pywebview` is an alias of `pywebview-vanilla`.

`axon-gui init` only generates the seven Python-host templates (three PySide6 + four pywebview). The three Tauri 2 templates (`tauri-*`) and the three MyGo templates (`mygo-*`) have no `template.json`, and the CLI does not generate Rust / Go projects, so `init` cannot produce them; clone this repository and build/run directly:

```bash
cd tauri-vue/web && npm install && npm run build && cd ..
cd src-tauri && cargo run --release         # needs the Rust toolchain and Tauri system deps
```

`tauri-vue` can be replaced with `tauri-react` / `tauri-angular`. The Rust controller lives in `src-tauri/src/main.rs` (`#[axon_controller::controller]`), the page still does `await AxonInit()`, and `src-tauri/Cargo.toml` pins `axon-tauri-host` / `axon-controller` by git tag (7.1.1).

The three MyGo templates (`mygo-*`) are built the same way after cloning, with Go 1.27+ and a system WebView (WebKitGTK 4.1 on Linux):

```bash
cd mygo-vue/web && npm install && npm run build && cd ..
cd host && go run .                          # Go controller lives in host/main.go
```

`mygo-vue` can be replaced with `mygo-react` / `mygo-angular`; `host/go.mod` depends on `github.com/AxonGUI/Axon/hosts/go/mygo` (`hosts/go/mygo/v0.1.0`).

Templates are not released with the framework; `axon-gui init` fetches the latest from this repository's `main`.

## Thirteen templates

| id | host | frontend | build output | entry HTML | `--shell` |
| --- | --- | --- | --- | --- | --- |
| `pyside6-vue` | PySide6 | Vue 3 + Vite + TS | `dist` | `web/index.html` | ✓ |
| `pyside6-react` | PySide6 | React 19 + Vite + TS | `dist` | `web/index.html` | ✓ |
| `pyside6-angular` | PySide6 | Angular 22 | `dist/browser` | `web/src/index.html` | ✓ |
| `pywebview-vanilla` | pywebview | vanilla TS + Vite | `dist` | `web/index.html` | — |
| `pywebview-vue` | pywebview | Vue 3 + Vite + TS | `dist` | `web/index.html` | — |
| `pywebview-react` | pywebview | React 19 + Vite + TS | `dist` | `web/index.html` | — |
| `pywebview-angular` | pywebview | Angular 22 | `dist/browser` | `web/src/index.html` | — |
| `tauri-vue` | Tauri 2 (Rust) | Vue 3 + Vite + TS | `dist` | `web/index.html` | — |
| `tauri-react` | Tauri 2 (Rust) | React 19 + Vite + TS | `dist` | `web/index.html` | — |
| `tauri-angular` | Tauri 2 (Rust) | Angular 22 | `dist/browser` | `web/src/index.html` | — |
| `mygo-vue` | MyGo (Go) | Vue 3 + Vite + TS | `dist` | `web/index.html` | — |
| `mygo-react` | MyGo (Go) | React 19 + Vite + TS | `dist` | `web/index.html` | — |
| `mygo-angular` | MyGo (Go) | Angular 22 | `dist/browser` | `web/src/index.html` | — |

Every template builds with `npm run build`.

`--shell` only applies to `pyside6-*`: it swaps the entry pair (`shell/main.py`, `shell/index.html`, a title bar plus three window buttons), adds the `axon-shell` dependency and rebuilds; frontend code stays untouched. pywebview / Tauri templates have no `shell` section and `--shell` fails with "模板 <id> 不支持 --shell（template.json 里没有 shell 段）".

## Generated types

All 13 templates ship two scripts:

```bash
npm run types        # regenerate web/src/axon.generated.ts (and the Rust/Go client)
npm run types:check  # verify only (CI fails when the file is stale)
```

- PySide6 / pywebview (7 templates) read Python controllers. All 9 Vite templates (Vue / React / vanilla) wire `axon-gui/vite-plugin`; the 4 Angular templates use a `npm run dev` / `npm start` wrapper (`web/scripts/axon-dev.mjs`) that regenerates on start and on save. `npm run build` never runs the generator.
- Every template entry registers a sample frontend controller `Page` (`AxonController.register("Page", { setTitle(...) })`), so both directions are non-empty out of the box; delete it and regenerate for empty shells.
- Tauri (3 templates) read the Rust controller in `src-tauri/src/main.rs` and generate `web/src/axon.generated.ts` plus `src-tauri/src/axon_generated.rs` (frontend controller → typed Rust client).
- MyGo (3 templates) read the Go controller in `host/main.go` and generate `web/src/axon.generated.ts` plus `host/axon_generated.go` (frontend controller → typed Go client).

## Contract

`templates.json` (repo root, `schema: 1`) is the index: each `templates[]` entry is `{id, title, dir, description?, aliases?}`; `aliases` are resolved by `axon-gui init -t`.

Every Python-host template directory has a `template.json` — its contract with the CLI (`tauri-*` have none):

```json
{
  "id": "pyside6-vue",
  "title": "Vue 3 + Vite + TypeScript",
  "description": "…",
  "web": {
    "dir": "web",              // frontend project dir
    "install": "npm install",  // install deps
    "build": "npm run build",  // build
    "dist": "dist",            // build output dir (relative to web.dir; Angular: dist/browser)
    "index": "index.html",     // entry HTML (relative to web.dir; Angular: src/index.html)
    "dev": "npm run dev"       // dev server
  },
  "shell": {
    "main": "shell/main.py",   // frameless window entry
    "index": "shell/index.html", // replacement entry HTML
    "deps": ["axon-shell>=0.6.2"] // extra deps written to pyproject when --shell is used
  }
}
```

A top-level `"deps"` (optional) lists the template's own runtime deps; `init` merges them into the generated `pyproject.toml` (`pywebview-*` use it for `"pywebview>=6.2"`; they have no `shell` section).

Three more conventions:

1. `main.py` serves `web/<dist>` locally, then mounts the UI on the host: on PySide6 `AxonGUI(WEB_NAME, url)` (`AxonShellWindow(...)` with `--shell`), on pywebview `PyWebviewHost().open_window(WEB_NAME, url, ...)`.
2. Mount the UI first in the page, then `await AxonInit()` (do not block first paint on the channel handshake).
3. Controllers live in `controller/`; the window name in `@AxonController("TemplateView")` must match `WEB_NAME` in `main.py`.

## Adding a template

1. Create a directory and put the frontend project under `web/`.
2. Write `template.json` (fields above; not needed for non-`init` templates such as `tauri-*`), and add an index row to `templates.json` (`aliases` optional).
3. Write `main.py` and `controller/Greeter.py` (`greet(name)` returns a sentence with a Python fingerprint).
4. For `--shell`, add `shell/main.py` + `shell/index.html` (title bar uses `data-axon-drag`, buttons use `data-axon-window="min|max|close"`) and a `shell` section in `template.json`.
5. Run `python tools/verify_template.py --template <id>` (add `--shell` to run both; pywebview: `tools/verify_pywebview_template.py <template dir>`).

## Verify

```bash
python tools/verify_template.py --template pyside6-vue
python tools/verify_template.py --template pyside6-react --shell
python tools/verify_template.py --template pyside6-angular --shell
```

`--template` accepts the full id only (no aliases). It copies the template into a temp dir, builds it, opens a real window, clicks the page button and asserts the Python round-trip (`你好，Axon！这句来自 Python。`); `--shell` additionally asserts frameless, `window.AxonShell` present and a non-empty drag region.

The pywebview templates are covered by `tools/verify_pywebview_template.py <dir>` (defaults to `pywebview`; CI passes full ids like `pywebview-vue`); it needs a system WebView and a GUI environment (`xvfb-run` on Linux).
