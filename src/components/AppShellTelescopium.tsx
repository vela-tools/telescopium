import { Box } from "@mantine/core";
import { Binoculars } from "@phosphor-icons/react";
import { Outlet } from "@tanstack/react-router";
import { BrokerConnector } from "@vela-tools/ngsi";
import { AppFrame, Masthead, ToolBar } from "@vela-tools/ui";
import { Navigator } from "./Navigator";
import { StatusBar } from "./StatusBar";

export function AppShellTelescopium() {
    return (
        <AppFrame
            masthead={
                <Masthead
                    icon={<Binoculars color="white" weight="fill" />}
                    appName="Telescopium"
                    edition="FOSS"
                    version={__APP_VERSION__}
                />
            }
            toolbar={
                <ToolBar>
                    <BrokerConnector style={{ flexShrink: 0 }} />
                </ToolBar>
            }
            statusBar={<StatusBar />}
        >
            <Box style={{ flex: 1, display: "flex", flexDirection: "row", minHeight: 0, overflow: "hidden" }}>
                <Navigator />
                <Box style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
                    <Outlet />
                </Box>
            </Box>
        </AppFrame>
    );
}
