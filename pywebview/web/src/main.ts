import { Axon, AxonInit, PyWebviewTransport } from "axon-gui";
import "./style.css";

// pywebview 的通道：上行 window.pywebview.api.axon_handle，下行宿主 evaluate_js 推回。
Axon.setTransport(new PyWebviewTransport());

await AxonInit();

const call = document.querySelector<HTMLButtonElement>("#call")!;
const greeting = document.querySelector<HTMLParagraphElement>("#greeting")!;

async function sayHello(): Promise<void> {
  // 控制器名是类名（Greeter），方法名 greet；不需要任何注册表。
  const text = await Axon.Greeter.greet("pywebview");
  greeting.textContent = text;
  (window as unknown as { __axonReady?: unknown }).__axonReady = { greeting: text };
}

call.addEventListener("click", () => void sayHello());
// 启动即调一次，契约测试直接等 __axonReady
await sayHello();
