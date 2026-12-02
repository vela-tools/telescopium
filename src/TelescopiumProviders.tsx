import { useState, type ReactNode } from "react";
import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NgsiBrokersProvider, type NgsiBrokersProviderProps } from "@vela-tools/ngsi";
import { theme } from "@vela-tools/ui";
import { BROKER_STORAGE_KEY, createAdapters as createBrokerAdapters, defaultBrokers } from "@/brokers";
import type { TelescopiumConfig } from "@/config";

export type TelescopiumProvidersProps = {
    config: TelescopiumConfig;
    createAdapters?: NgsiBrokersProviderProps["createAdapters"];
    queryClient?: QueryClient;
    children: ReactNode;
};

const newQueryClient = () =>
    new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 5 * 60 * 1000,
                retry: 2,
            },
        },
    });

export function TelescopiumProviders({
    config,
    createAdapters = createBrokerAdapters,
    queryClient,
    children,
}: TelescopiumProvidersProps) {
    const [client] = useState(() => queryClient ?? newQueryClient());
    return (
        <QueryClientProvider client={client}>
            <MantineProvider theme={theme}>
                <NgsiBrokersProvider
                    defaultBrokers={defaultBrokers(config)}
                    storageKey={BROKER_STORAGE_KEY}
                    createAdapters={createAdapters}
                >
                    {children}
                </NgsiBrokersProvider>
            </MantineProvider>
        </QueryClientProvider>
    );
}
