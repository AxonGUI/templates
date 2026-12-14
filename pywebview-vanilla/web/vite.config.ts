import { defineConfig } from "vite";

export default defineConfig({
  // 相对路径：打包后既能用 http:// 服务，也能直接 file:// 打开
  base: "./",
  build: { outDir: "dist", emptyOutDir: true },
});
