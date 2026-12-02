import { Group, Text, Box, Anchor } from "@mantine/core";
import { CheckCircle, Question } from "@phosphor-icons/react";
import { useEntities } from "@vela-tools/ngsi";
import { StatusBar as Bar } from "@vela-tools/ui";

export function StatusBar() {
    const entities = useEntities();
    const entityCount = entities.data?.entities.length ?? 0;

    return (
        <Bar>
            <Group gap={5}>
                <CheckCircle size={11} color="var(--vela-color-success)" weight="fill" />
                <Text size="xs" c="var(--vela-color-text3)">
                    <Text component="span" size="xs" fw={600} c="var(--vela-color-text)">
                        {entityCount}
                    </Text>{" "}
                    entities
                </Text>
            </Group>

            {entities.isFetching && (
                <>
                    <Text size="xs" c="var(--vela-color-text4)" style={{ userSelect: "none" }}>
                        ·
                    </Text>
                    <Text size="xs" c="var(--vela-color-text4)">
                        Fetching…
                    </Text>
                </>
            )}

            <Box style={{ flex: 1 }} />

            <Group gap={4}>
                <Question size={11} color="var(--vela-color-text4)" />
                <Anchor size="xs" c="var(--vela-color-text4)" href="#" style={{ fontSize: 11 }}>
                    Help
                </Anchor>
            </Group>
        </Bar>
    );
}
