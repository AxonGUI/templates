# Axon 模板

`axon-gui init` 用的应用模板：四套宿主（PySide6 / pywebview / Tauri 2 / MyGo）× 前端框架，共 13 套。

```bash
axon-gui init --list                        # 列出全部 13 套
axon-gui init myapp -t pyside6-vue          # 默认：PySide6 + Vue 3
axon-gui init myapp -t pyside6-react        # PySide6 + React 19
axon-gui init myapp -t pyside6-angular      # PySide6 + Angular 22
axon-gui init myapp -t pyside6-vue --shell  # 无边框窗口版（加 axon-shell）
axon-gui init myapp -t pywebview-vanilla    # 不装 Qt，用系统 WebView
axon-gui init myapp -t pywebview-vue        # pywebview + Vue 3
axon-gui init myapp -t pywebview-react      # pywebview + React 19
axon-gui init myapp -t pywebview-angular    # pywebview + Angular 22
```

`vue` / `react` / `angular` 是 `pyside6-*` 的别名，`pywebview` 是 `pywebview-vanilla` 的别名。

`axon-gui init` 只生成 Python 宿主的 7 套（PySide6 3 套 + pywebview 4 套）。Tauri 2 的 3 套（`tauri-*`）与 MyGo 的 3 套（`mygo-*`）没有 `template.json`，CLI 也不会生成 Rust / Go 工程，所以不能用 `init` 生成；克隆本仓库后直接构建运行：

```bash
cd tauri-vue/web && npm install && npm run build && cd ..
cd src-tauri && cargo run --release         # 需要 Rust 工具链与 Tauri 系统依赖
```

`tauri-vue` 可换成 `tauri-react` / `tauri-angular`。Rust 控制器写在 `src-tauri/src/main.rs`（`#[axon_controller::controller]`），前端照常 `await AxonInit()`；`src-tauri/Cargo.toml` 用 git tag 依赖 `axon-tauri-host` / `axon-controller`（7.1.1）。

MyGo 3 套（`mygo-*`）同样克隆后构建，需要 Go 1.27+ 与系统 WebView（Linux 为 WebKitGTK 4.1）：

```bash
cd mygo-vue/web && npm install && npm run build && cd ..
cd host && go run .                          # Go 控制器写在 host/main.go
```

`mygo-vue` 可换成 `mygo-react` / `mygo-angular`；`host/go.mod` 依赖 `github.com/AxonGUI/Axon/hosts/go/mygo`（`hosts/go/mygo/v0.1.0`）。

模板不随框架发版，`axon-gui init` 每次都从本仓库 `main` 分支取最新版。

## 十三套模板

| id | 宿主 | 前端 | 构建产物 | 入口 HTML | `--shell` |
| --- | --- | --- | --- | --- | --- |
| `pyside6-vue` | PySide6 | Vue 3 + Vite + TS | `dist` | `web/index.html` | ✓ |
| `pyside6-react` | PySide6 | React 19 + Vite + TS | `dist` | `web/index.html` | ✓ |
| `pyside6-angular` | PySide6 | Angular 22 | `dist/browser` | `web/src/index.html` | ✓ |
| `pywebview-vanilla` | pywebview | 原生 TS + Vite | `dist` | `web/index.html` | — |
| `pywebview-vue` | pywebview | Vue 3 + Vite + TS | `dist` | `web/index.html` | — |
| `pywebview-react` | pywebview | React 19 + Vite + TS | `dist` | `web/index.html` | — |
| `pywebview-angular` | pywebview | Angular 22 | `dist/browser` | `web/src/index.html` | — |
| `tauri-vue` | Tauri 2（Rust） | Vue 3 + Vite + TS | `dist` | `web/index.html` | — |
| `tauri-react` | Tauri 2（Rust） | React 19 + Vite + TS | `dist` | `web/index.html` | — |
| `tauri-angular` | Tauri 2（Rust） | Angular 22 | `dist/browser` | `web/src/index.html` | — |
| `mygo-vue` | MyGo（Go） | Vue 3 + Vite + TS | `dist` | `web/index.html` | — |
| `mygo-react` | MyGo（Go） | React 19 + Vite + TS | `dist` | `web/index.html` | — |
| `mygo-angular` | MyGo（Go） | Angular 22 | `dist/browser` | `web/src/index.html` | — |

构建命令都是 `npm run build`。

`--shell` 只适用于 `pyside6-*`：把 `shell/main.py` 覆盖成入口、`shell/index.html` 覆盖成页面入口（顶栏 + 三个窗口按钮），加上 `axon-shell` 依赖，再正常构建一次；前端代码不用改。pywebview / Tauri 模板没有 `shell` 段，`--shell` 会报错「模板 <id> 不支持 --shell（template.json 里没有 shell 段）」。

## 类型补全

全部 13 套模板都带两个脚本：

```bash
npm run types        # 重新生成 web/src/axon.generated.ts（以及 Rust/Go 客户端）
npm run types:check  # 只校验（CI 用，生成物过期会失败）
```

- PySide6 / pywebview（7 套）读 Python 控制器。9 套 Vite 模板（Vue / React / vanilla）都接了 `axon-gui/vite-plugin`；4 套 Angular 由 `npm run dev` / `npm start` 的包装脚本（`web/scripts/axon-dev.mjs`）在启动和保存文件时自动重生成。`npm run build` 不跑生成器。
- 每套模板入口都注册了一个示例前端控制器 `Page`（`AxonController.register("Page", { setTitle(...) })`），所以两端类型生成开箱即非空；删掉后重新生成即可回到空壳。
- Tauri（3 套）读 `src-tauri/src/main.rs` 的 Rust 控制器，生成 `web/src/axon.generated.ts` 与 `src-tauri/src/axon_generated.rs`（前端控制器 → Rust 调用客户端）。
- MyGo（3 套）读 `host/main.go` 的 Go 控制器，生成 `web/src/axon.generated.ts` 与 `host/axon_generated.go`（前端控制器 → Go 调用客户端）。

生成物长这样（举例）：

```ts
export interface AxonRegistry {
  Greeter: {
    add(a?: number, b?: number): Promise<number>;
    greet(name?: string): Promise<string>;
  };
}
declare module "axon-gui" {
  interface AxonControllers extends AxonRegistry {}
}
```

有了它，写前端时 `Axon.Greeter.greet(` 会有参数名与类型；写错参数、调用不存在的方法会直接报编译错误。

## 接入契约

`templates.json`（仓库根，`schema: 1`）是索引：`templates[]` 每项 `{id, title, dir, description?, aliases?}`；`aliases` 供 `axon-gui init -t` 解析别名。

每套 Python 宿主模板目录里的 `template.json` 是它跟 CLI 的契约（`tauri-*` / `mygo-*` 没有这个文件）：

```json
{
  "id": "pyside6-vue",
  "title": "Vue 3 + Vite + TypeScript",
  "description": "……",
  "web": {
    "dir": "web",              // 前端工程目录
    "install": "npm install",  // 装依赖
    "build": "npm run build",  // 构建
    "dist": "dist",            // 构建产物目录（相对 web.dir，Angular 是 dist/browser）
    "index": "index.html",     // 入口 HTML（相对 web.dir，Angular 是 src/index.html）
    "dev": "npm run dev"       // 开发服务器
  },
  "shell": {
    "main": "shell/main.py",   // 无边框窗口入口
    "index": "shell/index.html", // 替换入口 HTML
    "deps": ["axon-shell>=0.6.2"] // --shell 时额外写进 pyproject 的依赖
  }
}
```

顶层还可以有 `"deps"`：模板自己的运行时依赖，`init` 会写进生成的 `pyproject.toml`（`pywebview-*` 用它加 `"pywebview>=6.2"`；`pywebview-*` 没有 `shell` 段）。

另外三条约定：

1. `main.py` 从 `web/<dist>` 起静态服务，再把界面挂到宿主：PySide6 用 `AxonGUI(WEB_NAME, url)`（`--shell` 时 `AxonShellWindow(...)`），pywebview 用 `PyWebviewHost().open_window(WEB_NAME, url, ...)`。
2. 页面里先挂载界面、再 `await AxonInit()`（别让通道初始化挡住首屏）。
3. 控制器放在 `controller/`，`@AxonController("TemplateView")` 的窗口名要和 `main.py` 里的 `WEB_NAME` 一致。

## 加一套新模板

1. 新建目录，把前端工程放 `web/`；
2. 写 `template.json`（字段同上；`tauri-*` 这类非 `init` 生成的模板不需要），往 `templates.json` 里加一行索引（`aliases` 可选）；
3. 写 `main.py`、`controller/Greeter.py`（`greet(name)` 返回带 Python 痕迹的一句话）；
4. 需要 `--shell` 就加 `shell/main.py` + `shell/index.html`（顶栏用 `data-axon-drag`，按钮用 `data-axon-window="min|max|close"`）并在 `template.json` 写 `shell` 段；
5. `python tools/verify_template.py --template <id>`（加 `--shell` 再跑一次；pywebview 用 `tools/verify_pywebview_template.py <模板目录>`）。

## 验证

```bash
python tools/verify_template.py --template pyside6-vue
python tools/verify_template.py --template pyside6-react --shell
python tools/verify_template.py --template pyside6-angular --shell
```

`--template` 只接受完整 id（不接受别名）。它在临时目录里复制模板、构建、开真窗口、点页面按钮，断言页面显示 `你好，Axon！这句来自 Python。`；`--shell` 还会断言无边框、`window.AxonShell` 存在、拖拽区非空。

pywebview 模板的契约测试是 `tools/verify_pywebview_template.py <目录>`（默认 `pywebview`，CI 里传 `pywebview-vue` 等完整 id），需要系统 WebView 与 GUI 环境（Linux 上 `xvfb-run`）。
