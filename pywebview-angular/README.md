# Axon 模板：pywebview + Angular 22

单窗口、一个控制器、系统 WebView。**不装 Qt**——窗口和 WebView 由 pywebview 交给系统：
Linux 用 WebKitGTK，macOS 用 WKWebView，Windows 用 WebView2。

## 起一个

```bash
python -m venv .venv && . .venv/bin/activate
pip install -e .          # axon-gui + pywebview

cd web && npm install && npm run build && cd ..

python main.py
```

开发时用 Vite 热更新：`cd web && npm run dev`，另开一个终端 `WEB_ENV=dev python main.py`。

## 目录

```
main.py              入口：本地静态服务 + 开窗（open_window 的名字必须和页面里的窗口名一致）
controller/Greeter.py 控制器：方法/属性直接挂给 JS
web/src/main.ts      前端：setTransport → AxonInit → await Axon.Greeter.greet(...)
```

## 和 Qt 模板的差别

前端代码与 Qt 模板完全一样；差别只在宿主层：

- 没有 `QApplication` / `QWebEngineView`，页面用 `PyWebviewTransport` 而不是 QWebChannel；
- `Axon.caps` 里没有 `sync` / `scheme.range` / `tray`（pywebview 不提供）——
  用到这些能力时，`Axon.windows()` 这类调用会抛 `AxonCapabilityError`；
- 双向通道都可用：JS 调 Python、Python 调 JS 与跨窗口调用都走同一条 `axon_handle`。

## 打包

pywebview 的应用用 PyInstaller 打包即可（没有 Qt 运行时）：

```bash
pip install pyinstaller
pyinstaller --noconfirm --windowed --add-data "web/dist/browser:web/dist/browser" main.py
```

Linux 的 WebKitGTK 依赖由系统提供，分发时在目标机装 `gir1.2-webkit2-4.1`
（Debian/Ubuntu）或对应发行版的包。
