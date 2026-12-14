"""模板应用入口：起一个本地静态服务，用 pywebview 开一个系统 WebView 窗口。

    python main.py              # 用 web/dist
    WEB_ENV=dev python main.py  # 用 Vite 开发服务器 (127.0.0.1:5173)

不装 Qt：窗口与 WebView 都由 pywebview 交给系统（Linux 是 WebKitGTK，
macOS 是 WKWebView，Windows 是 WebView2）。前端代码与 Qt 模板完全一样，
差别只在 `axon.hosts.pywebview` 这一层。
"""

from __future__ import annotations

import http.server
import os
import socketserver
import sys
import threading
from pathlib import Path

import webview

from axon.hosts.pywebview import PyWebviewHost

import controller  # noqa: F401  确保装饰器执行, 把 Controller 注册进来

BASE_DIR = Path(__file__).resolve().parent
WEB_NAME = "MainView"
DEV_URL = "http://127.0.0.1:5173/"


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:  # noqa: A003
        sys.stderr.write("[axon] %s\n" % (fmt % args))


def start_server(directory: Path, port: int = 0, host: str = "127.0.0.1"):
    """本地静态服务（只在 dist 模式下用；dev 模式直接连 Vite）。"""
    handler = __import__("functools").partial(_QuietHandler, directory=str(directory))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer((host, port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def build_url() -> str:
    if os.environ.get("WEB_ENV") == "dev":
        return DEV_URL
    dist_dir = BASE_DIR / "web" / "dist" / "browser"
    if not (dist_dir / "index.html").is_file():
        print(f"[axon] 找不到前端构建产物: {dist_dir}", file=sys.stderr)
        print("[axon] 先执行: cd web && npm install && npm run build", file=sys.stderr)
        raise SystemExit(1)
    httpd = start_server(dist_dir)
    return f"http://127.0.0.1:{httpd.server_address[1]}/"


def create_host() -> PyWebviewHost:
    """注册控制器、返回宿主；契约测试也复用这个函数。"""
    host = PyWebviewHost()
    host.register_controller(controller.Greeter())
    return host


def main() -> int:
    # 想调试前端就设 AXON_DEBUGGER_PORT=9222（WebKitGTK 只监听 127.0.0.1）
    if port := os.environ.get("AXON_DEBUGGER_PORT"):
        os.environ["WEBKIT_INSPECTOR_SERVER"] = f"127.0.0.1:{port}"

    url = build_url()
    host = create_host()
    host.open_window(WEB_NAME, url, {"frameless": False})
    webview.start(debug=False)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
