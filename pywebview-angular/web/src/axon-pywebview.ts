// pywebview 的通道要等宿主 start() 之后才注入页面，晚于脚本执行；
// 所以先等 pywebview.api.axon_handle 出现，再设传输、再 AxonInit。
import { PyWebviewTransport, setTransport } from "axon-gui";

export async function bootstrapPywebview(timeoutMs = 15000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const api = (window as unknown as { pywebview?: { api?: Record<string, unknown> } }).pywebview?.api;
    if (api && typeof api["axon_handle"] === "function") {
      setTransport(new PyWebviewTransport());
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("宿主通道在 15 秒内没有出现（pywebview.api.axon_handle）");
}
