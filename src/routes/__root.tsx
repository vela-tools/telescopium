import { createRootRoute } from "@tanstack/react-router";
import { AppShellTelescopium } from "@/components/AppShellTelescopium";

export const Route = createRootRoute({
    component: AppShellTelescopium,
    notFoundComponent: () => (
        <div style={{ padding: 24, color: "var(--vela-color-text3)", fontSize: 13 }}>Route not found.</div>
    ),
});
