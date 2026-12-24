import { defineConfig } from "vite";
import { axonTypes } from "axon-gui/vite-plugin";

export default defineConfig({
  plugins: [axonTypes()],
  // 相对路径：打包后既能用 http:// 服务，也能直接 file:// 打开
  base: "./",
  build: { outDir: "dist", emptyOutDir: true },
});
