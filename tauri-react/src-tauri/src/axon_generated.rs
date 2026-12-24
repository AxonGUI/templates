//! 由 `axon-gui types` 生成，请勿手改。
//!
//! 调用前端控制器：`let api = axon_generated::connect(); api.docs_js().mirror(...)?;`
#![allow(dead_code, unused_imports, clippy::all)]

use serde_json::json;

/// 前端调用默认超时（毫秒）。
pub const DEFAULT_TIMEOUT_MS: u64 = 10_000;

#[derive(Debug, Clone, Default)]
pub struct AxonJsApi;

impl AxonJsApi {
    pub fn new() -> Self {
        Self
    }
    pub fn page(&self) -> Page {
        Page
    }
}

pub fn connect() -> AxonJsApi {
    AxonJsApi
}

#[derive(Debug, Clone, Default)]
pub struct Page;

impl Page {
    /// 调用前端方法 `setTitle`。
    pub fn set_title(&self, title: String) -> Result<String, String> {
        let mut args: Vec<serde_json::Value> = Vec::new();
        args.push(json!(title));
        let value = axon_controller::js::call("Page", "setTitle", args, DEFAULT_TIMEOUT_MS)?;
        serde_json::from_value::<String>(value).map_err(|e| format!("Page.setTitle: {e}"))
    }
}
