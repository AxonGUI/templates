import { Axon, AxonInit, PyWebviewTransport, setTransport } from "axon-gui";
import "./style.css";

// 启动失败时把原因留在窗口里：契约测试只读这个对象，不用翻浏览器控制台。
const ready = (value: unknown) => {
  (window as unknown as { __axonReady?: unknown }).__axonReady = value;
};
window.addEventListener("error", (event) => ready({ error: String(event.error ?? event.message) }));

// pywebview 的通道：上行 window.pywebview.api.axon_handle，下行宿主 evaluate_js 推回。
ready({ phase: "begin" });
try {
  ready({ phase: "setTransport" });
  setTransport(new PyWebviewTransport());
  ready({ phase: "init" });
  const status = await AxonInit();
  ready({ phase: "inited", status });
  // 诊断：宿主暴露了哪些 api；再手发一条原始请求看宿主是否回包。
  const api = (window as unknown as { pywebview?: { api?: Record<string, unknown> } }).pywebview?.api;
  (window as unknown as { __axonApiKeys?: string[] }).__axonApiKeys = api ? Object.keys(api) : [];
  if (api && typeof api.axon_handle === "function") {
    const prev = (window as unknown as { __axonSignal?: (k: string, p: string) => void }).__axonSignal;
    (window as unknown as { __axonSignal?: (k: string, p: string) => void }).__axonSignal = (k, p) => {
      (window as unknown as { __axonProbe?: unknown }).__axonProbe = { kind: k, payload: p };
      if (prev) prev(k, p);
    };
    const raw = JSON.stringify({
      type: "call",
      web_name: "MainView",
      call_id: "probe-1",
      controller_id: "Greeter",
      func: "greet",
      args: ["probe"],
      kwargs: {},
    });
    (api.axon_handle as (s: string) => Promise<unknown>)(raw).then(
      (r) => ready({ phase: "probe-sent", returned: r }),
      (e) => ready({ phase: "probe-error", error: String(e) }),
    );
  }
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
