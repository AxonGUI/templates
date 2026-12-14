# Axon 模板：Tauri 2 + Angular

窗口与通道由 Rust 宿主（`axon-tauri-host`）提供，控制器写在 `src-tauri/src/main.rs`。

```bash
cd web && npm install && npm run build && cd ..
cd src-tauri && cargo run --release
```
