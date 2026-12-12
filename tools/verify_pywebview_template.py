"""pywebview 模板的契约测试：真的开一个系统 WebView 窗口，断言「页面 → Python → 页面」。

    python tools/verify_pywebview_template.py

前提：模板的 web 依赖已安装、前端已构建（web/dist 里有 index.html）；
需要 GUI 环境（CI 上用 xvfb-run）与 WebKitGTK（Linux）。
退出码 0/1，最后一行打印 PASS / FAIL 与页面读到的那句话。
"""

from __future__ import annotations

import sys
import time

import webview

from axon.hosts.pywebview import PyWebviewHost

EXPECT = "你好，pywebview！这句话来自 Python。"


def main() -> int:
    try:
        import webview  # noqa: F401  确认可选依赖在
    except Exception as exc:  # noqa: BLE001
        print(f"SKIP: 无法导入 pywebview（{exc}）")
        return 1

    sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent.parent / "pywebview"))
    import main as app  # noqa: PLC0415  模板入口

    url = app.build_url()
    host: PyWebviewHost = app.create_host()
    window = host.open_window(app.WEB_NAME, url)

    outcome: dict[str, object] = {}

    def driver() -> None:
        try:
            window.events.loaded.wait(20)
            deadline = time.time() + 30
            ready = None
            while time.time() < deadline:
                ready = window.evaluate_js("window.__axonReady || null")
                diag = window.evaluate_js("window.__axonDiag || null")
                if diag:
                    outcome["diag"] = diag
                if isinstance(ready, dict) and ("greeting" in ready or "error" in ready):
                    break
                time.sleep(0.2)
            outcome["ready"] = ready
            outcome["api"] = window.evaluate_js(
                "JSON.stringify({pw: typeof window.pywebview, api: window.pywebview ? Object.keys(window.pywebview.api||{}) : null})"
            )
            outcome["probe"] = window.evaluate_js("window.__axonProbe || null")
        except Exception as exc:  # noqa: BLE001
            outcome["error"] = f"{type(exc).__name__}: {exc}"
        finally:
            try:
                window.destroy()
            except Exception:  # noqa: BLE001
                pass

    import threading

    threading.Thread(target=driver, daemon=True).start()
    webview.start(debug=False)

    ready = outcome.get("ready")
    greeting = ready.get("greeting") if isinstance(ready, dict) else None
    if greeting == EXPECT:
        print(f"PASS: {greeting}")
        return 0
    print(f"FAIL: {outcome}")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
