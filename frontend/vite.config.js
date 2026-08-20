import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    babel({
      include: [/\.[jt]sx?$/],
      exclude: [/node_modules/],
      presets: [reactCompilerPreset()],
    }),
  ],
  resolve: {
    alias: {
      "@pages": "/src/pages",
      "@components": "/src/components",
      "@assets": "/src/assets",
      "@utils": "/src/utils",
      "@stores": "/src/stores",
      "@hooks": "/src/hooks",
      "@context": "/src/context",
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (
              id.includes("react") ||
              id.includes("react-dom") ||
              id.includes("react-router") ||
              id.includes("zustand")
            ) {
              return "vendor-react";
            }
            if (
              id.includes("antd") ||
              id.includes("@ant-design") ||
              id.includes("rc-")
            ) {
              return "vendor-antd";
            }
            if (
              id.includes("recharts") ||
              id.includes("d3-") ||
              id.includes("victory-vendor")
            ) {
              return "vendor-charts";
            }
            return "vendor";
          }
        },
      },
    },
  },
  server: {
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});

