const broker = process.argv[2] ?? `http://localhost:${process.env.SCORPIO_PORT ?? "9090"}/ngsi-ld/v1`;

const prop = (value, unitCode) => ({ type: "Property", value, ...(unitCode && { unitCode }) });
const rel = (object) => ({ type: "Relationship", object });
const point = (lon, lat) => ({ type: "GeoProperty", value: { type: "Point", coordinates: [lon, lat] } });
const near = (i, spread = 0.03) =>
    point(14.5058 + ((((i * 37) % 11) - 5) * spread) / 5, 46.0514 + ((((i * 53) % 13) - 6) * spread) / 6);
const pick = (arr, i) => arr[i % arr.length];
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
const pad = (i) => String(i).padStart(3, "0");

const districts = ["Center", "Bezigrad", "Siska", "Moste", "Vic", "Trnovo", "Rudnik", "Polje"];

const buildings = range(8, (i) => ({
    id: `urn:ngsi-ld:Building:b${pad(i)}`,
    type: "Building",
    name: prop(`${pick(districts, i)} Hall ${i}`),
    category: prop(pick(["office", "school", "residential", "hospital"], i)),
    floorsAboveGround: prop(2 + (i % 9)),
    district: prop(pick(districts, i)),
    location: near(i),
}));

const airQuality = range(24, (i) => ({
    id: `urn:ngsi-ld:AirQualityObserved:aq${pad(i)}`,
    type: "AirQualityObserved",
    name: prop(`AQ station ${pick(districts, i)} ${i}`),
    pm10: prop(10 + ((i * 7) % 60), "GQ"),
    pm25: prop(5 + ((i * 5) % 35), "GQ"),
    no2: prop(8 + ((i * 11) % 50), "GQ"),
    district: prop(pick(districts, i)),
    location: near(i),
}));

const water = range(12, (i) => ({
    id: `urn:ngsi-ld:WaterQualityObserved:wq${pad(i)}`,
    type: "WaterQualityObserved",
    name: prop(`${pick(["Ljubljanica", "Sava", "Gradascica"], i)} probe ${i}`),
    pH: prop(Number((6.2 + ((i * 3) % 25) / 10).toFixed(1))),
    temperature: prop(Number((8 + ((i * 13) % 140) / 10).toFixed(1)), "CEL"),
    dissolvedOxygen: prop(Number((6 + ((i * 7) % 50) / 10).toFixed(1)), "M1"),
    location: near(i, 0.05),
}));

const noise = range(10, (i) => ({
    id: `urn:ngsi-ld:NoiseLevelObserved:nl${pad(i)}`,
    type: "NoiseLevelObserved",
    LAeq: prop(45 + ((i * 9) % 35), "2N"),
    LAmax: prop(60 + ((i * 7) % 30), "2N"),
    district: prop(pick(districts, i)),
    location: near(i),
}));

const parking = range(15, (i) => {
    const total = 20 + ((i * 17) % 180);
    return {
        id: `urn:ngsi-ld:ParkingSpot:ps${pad(i)}`,
        type: "ParkingSpot",
        name: prop(`P+R ${pick(districts, i)} ${i}`),
        status: prop(pick(["free", "occupied", "closed", "unknown"], i)),
        totalSpotNumber: prop(total),
        availableSpotNumber: prop(Math.floor(total * (((i * 29) % 100) / 100))),
        category: prop(pick(["onStreet", "offStreet", "underground"], i)),
        location: near(i),
    };
});

const devices = range(30, (i) => ({
    id: `urn:ngsi-ld:Device:dev${pad(i)}`,
    type: "Device",
    name: prop(`Sensor ${pad(i)}`),
    deviceCategory: prop(pick(["sensor", "meter", "gateway", "actuator"], i)),
    batteryLevel: prop(Number((((i * 31) % 100) / 100).toFixed(2))),
    deviceState: prop(pick(["ok", "ok", "ok", "lowBattery", "offline"], i)),
    serialNumber: prop(`VB-${2400 + i}`),
    installedIn: rel(pick(buildings, i).id),
    location: near(i),
}));

const streetlights = range(18, (i) => ({
    id: `urn:ngsi-ld:Streetlight:sl${pad(i)}`,
    type: "Streetlight",
    status: prop(pick(["ok", "ok", "ok", "defectiveLamp", "columnIssue"], i)),
    powerState: prop(pick(["on", "off", "bootingUp"], i)),
    illuminanceLevel: prop(Number((((i * 19) % 100) / 100).toFixed(2))),
    lampWattage: prop(pick([35, 50, 70, 100], i), "WTT"),
    location: near(i),
}));

const weather = range(6, (i) => ({
    id: `urn:ngsi-ld:WeatherObserved:wo${pad(i)}`,
    type: "WeatherObserved",
    temperature: prop(Number((-2 + ((i * 23) % 300) / 10).toFixed(1)), "CEL"),
    relativeHumidity: prop(Number((0.3 + ((i * 11) % 60) / 100).toFixed(2))),
    windSpeed: prop(Number((((i * 17) % 120) / 10).toFixed(1)), "MTS"),
    precipitation: prop(Number((((i * 7) % 40) / 10).toFixed(1)), "MMT"),
    location: near(i, 0.08),
}));

const all = [...buildings, ...airQuality, ...water, ...noise, ...parking, ...devices, ...streetlights, ...weather];

async function upsert(batch) {
    const res = await fetch(`${broker}/entityOperations/upsert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(batch),
    });
    if (![200, 201, 204, 207].includes(res.status)) throw new Error(`upsert: ${res.status} ${await res.text()}`);
    if (res.status === 207) console.warn("partial:", await res.text());
}

for (let i = 0; i < all.length; i += 25) await upsert(all.slice(i, i + 25));

const counts = Object.entries(Object.groupBy(all, (e) => e.type)).map(([t, l]) => `${t}=${l.length}`);
console.log(`Upserted ${all.length} entities on ${broker}: ${counts.join(", ")}`);
