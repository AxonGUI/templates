# Axon 模板：MyGo + Angular 22

窗口与通道由 Go 宿主（`axon-mygo-host`）提供，控制器写在 `host/main.go`。

```bash
cd web && npm install && npm run build && cd ..
cd host && go run .
```

需要 Go 1.27+ 与系统 WebView（Linux 为 WebKitGTK 4.1，macOS 为 WKWebView，Windows 为 WebView2）。
