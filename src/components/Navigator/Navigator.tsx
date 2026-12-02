import { useState } from "react";
import { QueryBuilder } from "@vela-tools/ngsi";
import type { QueryBuilderGeo } from "@vela-tools/ui";

const PRESET_LOCATIONS: QueryBuilderGeo[] = [
    { label: "Ljubljana centre", lat: 46.05, lon: 14.51, radiusKm: 5 },
    { label: "Bežigrad", lat: 46.07, lon: 14.52, radiusKm: 2 },
    { label: "Vič-Rudnik", lat: 46.03, lon: 14.48, radiusKm: 3 },
    { label: "Moste-Polje", lat: 46.06, lon: 14.55, radiusKm: 3 },
    { label: "Šentvid", lat: 46.09, lon: 14.47, radiusKm: 2 },
    { label: "Whole city", lat: 46.05, lon: 14.5, radiusKm: 12 },
];

export function Navigator() {
    const [presetLocations, setPresetLocations] = useState(PRESET_LOCATIONS);

    return (
        <QueryBuilder
            presetLocations={presetLocations}
            onAddPresetLocation={(preset) => setPresetLocations((list) => [...list, preset])}
        />
    );
}
