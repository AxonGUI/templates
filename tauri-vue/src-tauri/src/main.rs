//! 模板应用：控制器写在应用侧，窗口与通道由 axon-tauri-host 提供。

use std::path::PathBuf;

use axon_tauri_host::builder;

mod axon_generated;

struct Greeter;

#[axon_controller::controller]
impl Greeter {
    #[axon]
    fn greet(&self, name: String) -> String {
        format!("你好，{name}！这句话来自 Rust。")
    }

    #[axon]
    fn add(&self, a: i64, b: i64) -> i64 {
        a + b
    }
}

fn web_root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../web/dist")
}

fn main() {
    builder(vec![Box::new(Greeter)], web_root())
        .run(tauri::generate_context!())
        .expect("Tauri 启动失败");
}
