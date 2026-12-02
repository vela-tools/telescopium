import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { cleanup, render, screen } from "@testing-library/react";
import { createMockNgsiAdapter } from "@vela-tools/ngsi/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routeTree } from "../../src/routeTree.gen";
import { TelescopiumProviders } from "../../src/TelescopiumProviders";

const config = { brokerName: "Test broker", brokerUrl: "https://broker.example/ngsi-ld/v1" };

function renderApp() {
    const createAdapters = vi.fn(() => createMockNgsiAdapter());
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: ["/"] }) });
    render(
        <TelescopiumProviders config={config} createAdapters={createAdapters} queryClient={queryClient}>
            <RouterProvider router={router} />
        </TelescopiumProviders>,
    );
    return { createAdapters };
}

afterEach(() => {
    cleanup();
    localStorage.clear();
});

describe("Telescopium", () => {
    it("connects to the configured broker", async () => {
        const { createAdapters } = renderApp();
        expect(await screen.findAllByText("Test broker")).not.toHaveLength(0);
        expect(createAdapters).toHaveBeenCalledWith(
            expect.objectContaining({ name: "Test broker", url: "https://broker.example/ngsi-ld/v1" }),
        );
    });

    it("lists the entity types from the broker", async () => {
        renderApp();
        expect(await screen.findAllByText("Camera")).not.toHaveLength(0);
    });

    it("lists the saved queries from the broker", async () => {
        renderApp();
        expect(await screen.findByText("Busy crowd sensors near the centre")).toBeTruthy();
    });
});
