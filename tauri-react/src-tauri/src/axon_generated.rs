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
    // 没有在前端源码里找到 AxonController.register(...)
}

pub fn connect() -> AxonJsApi {
    AxonJsApi
}
