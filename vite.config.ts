import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import browserslistToEsbuild from "browserslist-to-esbuild";
import pkg from "./package.json" with { type: "json" };

export default defineConfig({
    plugins: [
        tanstackRouter({
            target: "react",
            autoCodeSplitting: true,
            routeFileIgnorePattern: "\\.(js|jsx)$",
        }),
        react(),
    ],
    define: {
        __APP_VERSION__: JSON.stringify(pkg.version),
    },
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
        },
        dedupe: ["react", "react-dom", "react/jsx-runtime", "@mantine/core", "@mantine/hooks", "@tanstack/react-query"],
    },
    build: {
        target: browserslistToEsbuild(),
        license: { fileName: "licenses/third-party.md" },
    },
    server: {
        port: 3001,
        open: false,
        proxy: {
            "/ngsi-ld": {
                target: "http://localhost:9090",
                changeOrigin: true,
            },
        },
    },
    preview: {
        port: 3001,
        strictPort: true,
    },
    test: {
        environment: "jsdom",
        include: ["test/**/*.test.{ts,tsx}"],
        setupFiles: ["./test/setup.ts"],
        css: false,
    },
});
