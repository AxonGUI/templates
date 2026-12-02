#!/usr/bin/env node
/**
 * lockfile 与 package.json 对齐检查。
 *
 * 起因：`web/package.json` 抬到 `^1.5.2` 时 `package-lock.json` 还锁着 1.5.1，
 * 而 CI 里 `npm install` 会照 lock 装 —— 于是 CI 与本地跑的不是同一个版本，
 * 靠人肉 grep 才发现，为此多开了一个 PR。这里把它变成红灯。
 *
 * 用法：node tools/check_lockfile.cjs <模板目录>   （模板目录下有 package.json 与 package-lock.json）
 */
const fs = require("fs");
const path = require("path");

function fail(msg) {
  console.error(`[lockfile] ${msg}`);
  process.exit(1);
}

/**
 * 够用的 semver 子集：`||` 分支、空格连接的合取、`^ ~ >= > <= < =` 与精确版本。
 * 模板里的写法都在这之内；遇到不认识的形状直接报错退出，不静默放过。
 */
function parseVer(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(v);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}
function cmp(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  return 0;
}
function satisfyOne(version, token) {
  const m = /^(\^|~|>=|<=|>|<|=)?\s*(\d+\.\d+\.\d+.*)$/.exec(token);
  if (!m) fail(`不支持的版本范围写法：${token}`);
  const [, op = "=", raw] = m;
  const V = parseVer(version);
  const R = parseVer(raw);
  if (!V || !R) return false;
  if (op === "=") return cmp(V, R) === 0;
  if (op === ">=") return cmp(V, R) >= 0;
  if (op === ">") return cmp(V, R) > 0;
  if (op === "<=") return cmp(V, R) <= 0;
  if (op === "<") return cmp(V, R) < 0;
  if (op === "~") return V[0] === R[0] && V[1] === R[1] && cmp(V, R) >= 0;
  // ^
  if (cmp(V, R) < 0) return false;
  if (R[0] > 0) return V[0] === R[0];
  if (R[1] > 0) return V[0] === 0 && V[1] === R[1];
  return cmp(V, R) === 0;
}
function satisfies(version, range) {
  const r = (range || "").trim();
  if (!r || r === "*" || r === "latest") return true;
  if (/[<>]/.test(r) === false && !r.startsWith("^") && !r.startsWith("~") && !/^\d/.test(r)) {
    fail(`不支持的版本范围写法：${r}`);
  }
  return r.split("||").some((alt) => {
    const toks = alt.trim().split(/\s+/).filter(Boolean);
    return toks.every((t) => satisfyOne(version, t));
  });
}

const dir = path.resolve(process.argv[2] || ".");
const pkgPath = path.join(dir, "package.json");
const lockPath = path.join(dir, "package-lock.json");
for (const p of [pkgPath, lockPath]) {
  if (!fs.existsSync(p)) fail(`缺文件：${p}`);
}
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
const lockRoot = (lock.packages && lock.packages[""]) || {};
const lockDeps = { ...(lockRoot.dependencies || {}) };

const problems = [];
for (const [name, range] of Object.entries(deps)) {
  const declared = lockDeps[name];
  if (declared && declared !== range) {
    problems.push(`${name}: package.json ${range} != lockfile 声明 ${declared}`);
  }
  const entry = lock.packages && lock.packages[`node_modules/${name}`];
  if (!entry) {
    problems.push(`${name}: lockfile 里没有该依赖`);
    continue;
  }
  if (!satisfies(entry.version, range)) {
    problems.push(`${name}: lock 解析 ${entry.version} 不满足 ${range}`);
  }
}

if (problems.length) {
  console.error("[lockfile] 不一致（跑 npm install --package-lock-only 修）：");
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`[lockfile] ok（${Object.keys(deps).length} 个直接依赖）`);
