import { Box } from "@mantine/core";
import { EntityBrowser } from "@vela-tools/ngsi";

const DEFAULT_COLUMNS = ["id", "type"];

export function EntityGrid() {
    return (
        <Box style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, overflow: "auto" }}>
            <EntityBrowser defaultColumns={DEFAULT_COLUMNS} detailsHeight={200} autoGenerateTypeColors />
        </Box>
    );
}
