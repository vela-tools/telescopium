import { NGSI_LD_CORE_CONTEXT, type NgsiBroker, type NgsiBrokerInput } from "@vela-tools/ngsi";
import { createNgsiLdAdapter } from "@vela-tools/ngsi-client";
import type { TelescopiumConfig } from "@/config";

export const BROKER_STORAGE_KEY = "telescopium.brokers";

export const defaultBrokers = (config: TelescopiumConfig): NgsiBrokerInput[] => [
    {
        name: config.brokerName,
        url: config.brokerUrl,
        contextUrl: NGSI_LD_CORE_CONTEXT,
    },
];

export const createAdapters = (broker: NgsiBroker) =>
    createNgsiLdAdapter({
        url: broker.url,
        context: broker.contextUrl,
        tenant: broker.tenant,
        features: { subscriptions: false, notifications: false, savedQueries: true },
        savedQueryEntityType: "TelescopiumQuery",
    });
