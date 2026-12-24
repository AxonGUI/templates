import * as AxonLib from "axon-gui";
import { AxonController, AxonInit } from "axon-gui";
import { bootstrapMyGo } from "./axon-mygo";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";

// 前端控制器示例：`axon-gui types` 据此生成 controller/js_controllers.py 与宿主客户端。
AxonController.register("Page", {
  setTitle(title: string): string {
    document.title = title;
    return document.title;
  },
});

// 先把界面挂上去：连不上后端也要能看到页面，不能白屏。
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// 再探测通道：在 AxonGUI 里 connected=true，普通浏览器里 connected=false。
void bootstrapMyGo().then(() => AxonInit())
  .then((status) => {
    if (!status.ready) {
      console.warn("[axon] 没有连上 Go 后端:", status.reason ?? status.error);
      return;
    }
    // 无边框窗口版（axon-gui init --shell）：顶栏在 index.html 里，这里只负责启用拖拽。
    // 开窗验收（CI 构建带 VITE_AXON_VERIFY=1）：AxonInit 就绪后跑一次控制器往返。
    const verifyEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
    const hostVerify = (window as unknown as { __AXON_VERIFY?: boolean }).__AXON_VERIFY === true;
    if (hostVerify || verifyEnv["VITE_AXON_VERIFY"] === "1") {
      const mygo = (window as unknown as { mygo?: { call(method: string, ...args: unknown[]): Promise<unknown> } }).mygo;
      void (async () => {
        try {
          const ok = (await AxonLib.Axon.Greeter.add(2, 3)) === 5;
          await mygo?.call("AxonHost.Command", "verify_done", JSON.stringify({ ok, detail: `add=${ok}` }));
        } catch (err) {
          await mygo?.call("AxonHost.Command", "verify_done", JSON.stringify({ ok: false, detail: String(err) }));
        }
      })();
    }
    if (document.body.dataset.shell === "1") {
      const shell = (window as unknown as { AxonShell?: { init(o: unknown): void } }).AxonShell;
      shell?.init({ axon: AxonLib });
    }
  })
  .catch((err) => console.warn("[axon] AxonInit 失败:", err));
