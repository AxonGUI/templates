// Tauri 的通道：宿主在页面 setup 时注入 window.__axonHostEnv，
// 页面脚本可能先跑，所以等两者都出现再 setTransport + AxonInit。
import { setTransport, TauriTransport } from "axon-gui";

export async function bootstrapTauri(timeoutMs = 20000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const tauri = (window as unknown as { __TAURI__?: { core?: { invoke?: unknown } } }).__TAURI__;
    const env = (window as unknown as { __axonHostEnv?: unknown }).__axonHostEnv;
    if (tauri?.core?.invoke && env) {
      setTransport(new TauriTransport());
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Tauri 通道在 20 秒内没有出现（__TAURI__.core.invoke / __axonHostEnv）");
}
