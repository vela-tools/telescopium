import { createFileRoute } from "@tanstack/react-router";
import { EntityGrid } from "@/components/EntityGrid";

export const Route = createFileRoute("/")({
    component: EntityGrid,
});
