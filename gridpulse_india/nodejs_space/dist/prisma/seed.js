"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
const GEOJSON_BOUNDARIES = {
    NR: {
        type: 'Polygon',
        coordinates: [[
                [73.0, 26.0], [78.0, 26.0], [82.0, 26.0], [84.0, 27.0],
                [84.0, 30.0], [80.0, 32.0], [76.0, 34.0], [74.0, 34.0],
                [73.0, 32.0], [73.0, 30.0], [73.0, 26.0]
            ]]
    },
    WR: {
        type: 'Polygon',
        coordinates: [[
                [68.0, 20.0], [73.0, 15.0], [74.0, 15.0], [76.0, 16.0],
                [80.0, 18.0], [82.0, 20.0], [82.0, 24.0], [80.0, 26.0],
                [73.0, 26.0], [69.0, 24.0], [68.0, 22.0], [68.0, 20.0]
            ]]
    },
    SR: {
        type: 'Polygon',
        coordinates: [[
                [74.0, 8.0], [76.0, 8.0], [78.0, 8.0], [80.0, 10.0],
                [80.0, 13.0], [80.0, 16.0], [78.0, 18.0], [76.0, 16.0],
                [74.0, 15.0], [73.0, 12.0], [74.0, 8.0]
            ]]
    },
    ER: {
        type: 'Polygon',
        coordinates: [[
                [82.0, 20.0], [84.0, 20.0], [87.0, 21.0], [88.5, 22.0],
                [88.5, 25.0], [87.0, 27.0], [84.0, 27.0], [82.0, 26.0],
                [82.0, 24.0], [82.0, 20.0]
            ]]
    },
    NER: {
        type: 'Polygon',
        coordinates: [[
                [88.5, 22.0], [92.0, 22.0], [95.0, 24.0], [97.0, 26.0],
                [97.0, 28.0], [95.0, 29.0], [92.0, 28.0], [89.0, 27.0],
                [88.5, 25.0], [88.5, 22.0]
            ]]
    },
};
const REGIONS = [
    { code: 'NR', name: 'Northern Region', lat: 28.6139, lon: 77.209 },
    { code: 'WR', name: 'Western Region', lat: 19.076, lon: 72.8777 },
    { code: 'SR', name: 'Southern Region', lat: 13.0827, lon: 80.2707 },
    { code: 'ER', name: 'Eastern Region', lat: 22.5726, lon: 88.3639 },
    { code: 'NER', name: 'North-Eastern Region', lat: 26.1445, lon: 91.7362 },
];
async function main() {
    for (const r of REGIONS) {
        await prisma.gridRegion.upsert({
            where: { code: r.code },
            update: { name: r.name, lat: r.lat, lon: r.lon, geojsonBoundary: GEOJSON_BOUNDARIES[r.code] },
            create: { code: r.code, name: r.name, lat: r.lat, lon: r.lon, geojsonBoundary: GEOJSON_BOUNDARIES[r.code] },
        });
    }
    console.log('Seeded 5 RLDC grid regions');
    const testPw = await bcrypt.hash('C5lVO$t0IL', 12);
    await prisma.user.upsert({
        where: { email: 'moni-3455edc1@example.com' },
        update: { password: testPw, name: 'Test Admin', role: client_1.Role.admin, isActive: true },
        create: { email: 'moni-3455edc1@example.com', password: testPw, name: 'Test Admin', role: client_1.Role.admin, isActive: true },
    });
    const adminPw = await bcrypt.hash('GridPulseAdmin123!', 12);
    await prisma.user.upsert({
        where: { email: 'admin@gridpulse.in' },
        update: { password: adminPw, name: 'GridPulse Admin', role: client_1.Role.admin, isActive: true },
        create: { email: 'admin@gridpulse.in', password: adminPw, name: 'GridPulse Admin', role: client_1.Role.admin, isActive: true },
    });
    console.log('Seeded admin accounts');
    const now = new Date();
    for (const r of REGIONS) {
        const mix = generateMockMix(now.getUTCHours() + 5.5);
        const intensity = computeIntensity(mix);
        await prisma.carbonIntensity.upsert({
            where: { regionCode_timestamp_source: { regionCode: r.code, timestamp: now, source: 'seed' } },
            update: { intensityGco2Kwh: intensity, generationMix: mix },
            create: { regionCode: r.code, timestamp: now, intensityGco2Kwh: intensity, generationMix: mix, source: 'seed' },
        });
    }
    console.log('Seeded initial carbon intensity data');
}
function generateMockMix(hourIST) {
    const h = ((hourIST % 24) + 24) % 24;
    const solarBase = h >= 6 && h <= 18 ? Math.sin(((h - 6) / 12) * Math.PI) * 25 : 0;
    const windBase = 8 + Math.random() * 8;
    const hydroBase = 10 + Math.random() * 5;
    const nuclearBase = 3 + Math.random() * 2;
    const gasBase = 3 + Math.random() * 4;
    const biomassBase = 2 + Math.random() * 3;
    const importsBase = 1 + Math.random() * 2;
    const total = solarBase + windBase + hydroBase + nuclearBase + gasBase + biomassBase + importsBase;
    const coalBase = 100 - total;
    const mix = {
        solar: Math.round(solarBase * 10) / 10,
        wind: Math.round(windBase * 10) / 10,
        hydro: Math.round(hydroBase * 10) / 10,
        nuclear: Math.round(nuclearBase * 10) / 10,
        coal: Math.round(Math.max(0, coalBase) * 10) / 10,
        gas: Math.round(gasBase * 10) / 10,
        biomass: Math.round(biomassBase * 10) / 10,
        imports: Math.round(importsBase * 10) / 10,
    };
    const sum = Object.values(mix).reduce((a, b) => a + b, 0);
    if (sum !== 100) {
        mix.coal = Math.round((mix.coal + (100 - sum)) * 10) / 10;
    }
    return mix;
}
function computeIntensity(mix) {
    const factors = {
        solar: 20, wind: 11, hydro: 24, nuclear: 12,
        coal: 1000, gas: 450, biomass: 230, imports: 500,
    };
    let intensity = 0;
    for (const [fuel, pct] of Object.entries(mix)) {
        intensity += (pct / 100) * (factors[fuel] ?? 500);
    }
    return Math.round(intensity * 10) / 10;
}
main()
    .then(() => prisma.$disconnect())
    .catch((e) => { console.error(e); prisma.$disconnect(); process.exit(1); });
//# sourceMappingURL=seed.js.map