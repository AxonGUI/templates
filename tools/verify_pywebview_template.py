"""pywebview 系模板的契约测试：真的开一个系统 WebView 窗口，断言「页面 → Python → 页面」。

    python tools/verify_pywebview_template.py <模板目录，默认 pywebview>

前提：模板的 web 依赖已安装、前端已构建（web/dist 里有 index.html）；
需要 GUI 环境（CI 上用 xvfb-run）与 WebKitGTK（Linux）。
退出码 0/1，最后一行打印 PASS / FAIL。
"""

from __future__ import annotations

import importlib.util
import sys
import threading
import time
from pathlib import Path

MARK = "这句话来自 Python"


def _load_main(template_dir: Path):
    spec = importlib.util.spec_from_file_location(f"axon_template_{template_dir.name}", template_dir / "main.py")
    if spec is None or spec.loader is None:
        raise RuntimeError(f"无法加载 {template_dir}/main.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def main(argv: list[str]) -> int:
    try:
        import webview  # noqa: F401  确认可选依赖在
    except Exception as exc:  # noqa: BLE001
        print(f"SKIP: 无法导入 pywebview（{exc}）")
        return 1

    template_dir = Path(argv[1] if len(argv) > 1 else "pywebview").resolve()
    sys.path.insert(0, str(template_dir))
    app = _load_main(template_dir)

    url = app.build_url()
    host = app.create_host()
    window = host.open_window(app.WEB_NAME, url)

    outcome: dict[str, object] = {}

    def driver() -> None:
        try:
            window.events.loaded.wait(20)
            deadline = time.time() + 40
            text = ""
            # AxonInit 与前端挂载都是异步的：反复点按钮，直到页面出现结果文字。
            while time.time() < deadline:
                window.evaluate_js(
                    "(() => { const b = document.querySelector('button'); if (b) b.click(); })()"
                )
                text = window.evaluate_js("document.body.innerText || ''") or ""
                if MARK in text:
                    break
                time.sleep(1.0)
            outcome["text"] = text[-200:]
        except Exception as exc:  # noqa: BLE001
            outcome["error"] = f"{type(exc).__name__}: {exc}"
        finally:
            try:
                window.destroy()
            except Exception:  # noqa: BLE001
                pass

    threading.Thread(target=driver, daemon=True).start()
    webview.start(debug=False)

    text = outcome.get("text")
    if isinstance(text, str) and MARK in text:
        print(f"PASS: {template_dir.name} → {MARK}")
        return 0
    print(f"FAIL: {template_dir.name} {outcome}")
    return 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
