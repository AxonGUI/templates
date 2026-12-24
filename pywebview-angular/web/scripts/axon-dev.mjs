// Angular CLI 不加载 vite.config.ts，这里给 `npm run dev`/`npm start` 补上默认类型生成：
// 启动前先跑一次 `axon-gui types`，随后在 ng serve 运行期间监听源码变动并防抖重跑。
import { spawn } from "node:child_process";
import { existsSync, watch } from "node:fs";
import { resolve, sep } from "node:path";

const webRoot = process.cwd();
const projectRoot = resolve(webRoot, "..");
const extensions = [".py", ".ts", ".tsx", ".js", ".jsx", ".mts", ".vue"];
const generated = new Set(
  [
    "web/src/axon.generated.ts",
    "controller/js_controllers.py",
    "src-tauri/src/axon_generated.rs",
    "host/axon_generated.go",
  ].map((rel) => resolve(projectRoot, rel)),
);

const isSource = (abs) =>
  !generated.has(abs) &&
  !abs.includes(`${sep}node_modules${sep}`) &&
  !abs.includes(`${sep}dist${sep}`) &&
  !abs.includes(`${sep}.angular${sep}`) &&
  extensions.some((ext) => abs.endsWith(ext));

let typesRunning = false;
let typesQueued = false;
let ngStarted = false;
let ng = null;
let timer = null;
const watchers = [];

function startNg() {
  if (ngStarted) return;
  ngStarted = true;
  const command = process.platform === "win32" ? "ng.cmd" : "ng";
  ng = spawn(command, ["serve", ...process.argv.slice(2)], {
    cwd: webRoot,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  ng.on("error", (err) => {
    console.error("[axon] 启动 ng serve 失败:", err.message);
    shutdown(1);
  });
  ng.on("exit", (code, signal) => shutdown(code ?? (signal ? 1 : 0)));
}

function shutdown(code) {
  for (const w of watchers) w.close();
  watchers.length = 0;
  if (timer) clearTimeout(timer);
  if (code !== 0) process.exitCode = code;
  // 等 ng 真正退出后让进程自然结束；若由信号触发则直接退出。
  if (!ng || ng.exitCode !== null || ng.signalCode !== null) process.exit(process.exitCode ?? 0);
}

function runTypes() {
  if (typesRunning) {
    typesQueued = true;
    return;
  }
  typesRunning = true;
  const command = process.platform === "win32" ? "axon-gui.cmd" : "axon-gui";
  const child = spawn(command, ["types"], {
    cwd: webRoot,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  let finished = false;
  const finish = (code) => {
    if (finished) return;
    finished = true;
    typesRunning = false;
    if (code !== 0) console.error(`[axon] types 失败（exit ${code ?? "error"}）`);
    if (!ngStarted) startNg();
    if (typesQueued) {
      typesQueued = false;
      runTypes();
    }
  };
  child.on("error", (err) => {
    console.error("[axon] 找不到 axon-gui：先在 web/ 执行 npm install，再重试 npm run dev。", err.message);
    finish(1);
  });
  child.on("exit", (code) => finish(code));
}

for (const rel of ["web/src", "controller", "host", "src-tauri/src"]) {
  const dir = resolve(projectRoot, rel);
  if (!existsSync(dir)) continue;
  try {
    watchers.push(
      watch(dir, { recursive: true }, (_event, filename) => {
        if (!filename) return;
        const abs = resolve(dir, filename.toString());
        if (!isSource(abs)) return;
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          timer = null;
          runTypes();
        }, 200);
      }),
    );
  } catch (err) {
    console.warn(`[axon] 无法监听 ${rel}:`, err.message);
  }
}

process.on("SIGINT", () => {
  for (const w of watchers) w.close();
  if (ng) ng.kill();
  process.exit(0);
});
process.on("SIGTERM", () => {
  for (const w of watchers) w.close();
  if (ng) ng.kill();
  process.exit(0);
});

runTypes();
