// MyGo 的通道：宿主在页面加载后注入 window.mygo 与 window.__axonHostEnv，
// 页面脚本可能先跑，所以等两者都出现再 setTransport + AxonInit。
import { setTransport, MyGoTransport } from "axon-gui";

export async function bootstrapMyGo(timeoutMs = 20000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const mygo = (window as unknown as { mygo?: { call?: unknown } }).mygo;
    const env = (window as unknown as { __axonHostEnv?: unknown }).__axonHostEnv;
    if (typeof mygo?.call === "function" && env) {
      setTransport(new MyGoTransport());
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("MyGo 通道在 20 秒内没有出现（window.mygo.call / __axonHostEnv）");
}
