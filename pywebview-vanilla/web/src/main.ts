import { Axon, AxonController, AxonInit, PyWebviewTransport, setTransport } from "axon-gui";
import "./style.css";

// 前端控制器示例：`axon-gui types` 据此生成 controller/js_controllers.py 与宿主客户端。
AxonController.register("Page", {
  setTitle(title: string): string {
    document.title = title;
    return document.title;
  },
});

// 启动失败时把原因留在窗口里：契约测试只读这个对象，不用翻浏览器控制台。
const ready = (value: unknown) => {
  (window as unknown as { __axonReady?: unknown }).__axonReady = value;
};
window.addEventListener("error", (event) => ready({ error: String(event.error ?? event.message) }));

// pywebview 的通道：上行 window.pywebview.api.axon_handle，下行宿主 evaluate_js 推回。
ready({ phase: "begin" });

// pywebview 的 js_api 要等宿主 start() 之后才注入页面，晚于脚本执行。
async function waitForBridge(timeoutMs = 15000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const api = (window as unknown as { pywebview?: { api?: Record<string, unknown> } }).pywebview?.api;
    if (api && typeof api.axon_handle === "function") return true;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return false;
}

try {
  if (!(await waitForBridge())) throw new Error("宿主通道在 15 秒内没有出现（pywebview.api.axon_handle）");
  ready({ phase: "setTransport" });
  setTransport(new PyWebviewTransport());
  ready({ phase: "init" });
  const status = await AxonInit();
  ready({ phase: "inited", status });
} catch (error) {
  ready({ error: `${(error as Error)?.name}: ${(error as Error)?.message ?? error}` });
  throw error;
}

const call = document.querySelector<HTMLButtonElement>("#call")!;
const greeting = document.querySelector<HTMLParagraphElement>("#greeting")!;

async function sayHello(): Promise<void> {
  // 控制器名是类名（Greeter），方法名 greet；不需要任何注册表。
  const text = await Axon.Greeter.greet("pywebview");
  greeting.textContent = text;
  ready({ greeting: text });
}

call.addEventListener("click", () => void sayHello());
// 看门狗：主线程若卡在某个 await 上，6 秒后把阶段写出来（契约测试会打印）。
setTimeout(() => {
  const w = window as unknown as { __axonReady?: { phase?: string } };
  if (!w.__axonReady || w.__axonReady.phase) {
    (window as unknown as { __axonDiag?: unknown }).__axonDiag = {
      phase: "watchdog",
      last: w.__axonReady ?? null,
    };
  }
}, 6000);
// 启动即调一次，契约测试直接等 __axonReady
try {
  await sayHello();
} catch (error) {
  ready({ error: `${(error as Error)?.name}: ${(error as Error)?.message ?? error}` });
}
