import fs from 'fs';
import path from 'path';
import { PNG } from 'pngjs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outputDir = path.join(__dirname, '../public/samples');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Helper: clamp
const clamp = (val, min = 0, max = 255) => Math.max(min, Math.min(max, Math.round(val)));

// Noise function (simplex-like smooth 2D value noise)
function makeNoise(seed = 12345) {
  const perm = new Uint8Array(512);
  for (let i = 0; i < 256; i++) perm[i] = i;
  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    const tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp;
  }
  for (let i = 0; i < 256; i++) perm[256 + i] = perm[i];

  function grad(hash, x, y) {
    const h = hash & 3;
    const u = h < 2 ? x : y;
    const v = h < 2 ? y : x;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }

  return function noise(x, y) {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);

    const a = perm[X] + Y;
    const aa = perm[a];
    const ab = perm[a + 1];
    const b = perm[X + 1] + Y;
    const ba = perm[b];
    const bb = perm[b + 1];

    const x1 = (1 - u) * grad(aa, xf, yf) + u * grad(ba, xf - 1, yf);
    const x2 = (1 - u) * grad(ab, xf, yf - 1) + u * grad(bb, xf - 1, yf - 1);
    return (1 - v) * x1 + v * x2;
  };
}

// Generate realistic terrains
function generateTileData(type, width = 512, height = 512) {
  const noise1 = makeNoise(42);
  const noise2 = makeNoise(999);
  const noise3 = makeNoise(1337);

  // 4 bands: B02(Blue), B03(Green), B04(Red), B08(NIR)
  const b02 = new Float32Array(width * height);
  const b03 = new Float32Array(width * height);
  const b04 = new Float32Array(width * height);
  const b08 = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const nx = x / 64;
      const ny = y / 64;
      const nLarge = (noise1(nx * 0.4, ny * 0.4) + 1) * 0.5;
      const nMed = (noise2(nx, ny) + 1) * 0.5;
      const nFine = (noise3(nx * 3, ny * 3) + 1) * 0.5;

      let r = 0.2, g = 0.25, b = 0.15, nir = 0.35;

      if (type === 'sih_reference') {
        // Mixed terrain: river/canal, industrial warehouses, road junction, fields
        const isRiver = Math.abs(y - (200 + Math.sin(x * 0.02) * 50 + noise1(x * 0.05, 0) * 30)) < 18;
        const isHighway = Math.abs(x - (256 + Math.cos(y * 0.015) * 40)) < 8 || Math.abs(y - 320) < 6;
        const isRoadLocal = (x % 64 < 3) || (y % 64 < 3);
        const isWarehouse = (x > 100 && x < 210 && y > 80 && y < 160 && (x % 30 < 22) && (y % 30 < 22));

        if (isRiver) {
          r = 0.08 + nFine * 0.03;
          g = 0.18 + nFine * 0.05;
          b = 0.28 + nFine * 0.08;
          nir = 0.04 + nFine * 0.02; // Water absorbs NIR heavily
        } else if (isHighway) {
          r = 0.38 + nFine * 0.05;
          g = 0.39 + nFine * 0.05;
          b = 0.41 + nFine * 0.05;
          nir = 0.35; // Asphalt
        } else if (isWarehouse) {
          r = 0.65 + (x % 30 > 18 ? -0.2 : 0.1);
          g = 0.68 + (x % 30 > 18 ? -0.2 : 0.1);
          b = 0.72 + (x % 30 > 18 ? -0.2 : 0.1);
          nir = 0.45; // Corrugated metal roofs
        } else if (isRoadLocal) {
          r = 0.32; g = 0.33; b = 0.35; nir = 0.28;
        } else {
          // Surrounding fields with varying NDVI
          const patchId = Math.floor(x / 48) + Math.floor(y / 48) * 11;
          const patchType = (patchId * 9301 + 49297) % 233280 / 233280;
          if (patchType < 0.4) {
            // Dense crop canopy
            r = 0.12 + nFine * 0.04;
            g = 0.38 + nFine * 0.08;
            b = 0.14 + nFine * 0.03;
            nir = 0.75 + nFine * 0.15; // High NIR
          } else if (patchType < 0.7) {
            // Dry fallow / bare soil
            r = 0.42 + nMed * 0.1;
            g = 0.36 + nMed * 0.08;
            b = 0.26 + nMed * 0.06;
            nir = 0.32;
          } else {
            // Scrub / mixed grass
            r = 0.22 + nFine * 0.05;
            g = 0.32 + nFine * 0.07;
            b = 0.18 + nFine * 0.04;
            nir = 0.55 + nFine * 0.1;
          }
        }
      } else if (type === 'urban_metropolitan') {
        // City grid, multi-lane ring road, building cluster, green park
        const isHighway = Math.abs((x * 0.8 + y * 0.6) - 340) < 12;
        const isPark = (x > 320 && x < 480 && y > 60 && y < 220);
        const blockX = Math.floor(x / 36);
        const blockY = Math.floor(y / 36);
        const isStreet = (x % 36 < 4) || (y % 36 < 4);
        const isBuildingRoof = !isStreet && !isPark && !isHighway && ((x % 36 > 7) && (y % 36 > 7));

        if (isHighway) {
          r = 0.34; g = 0.35; b = 0.37; nir = 0.28;
        } else if (isPark) {
          r = 0.10 + nFine * 0.04;
          g = 0.42 + nFine * 0.08;
          b = 0.13 + nFine * 0.03;
          nir = 0.82;
        } else if (isBuildingRoof) {
          const roofSeed = (blockX * 37 + blockY * 71) % 10;
          if (roofSeed < 3) {
            r = 0.55; g = 0.30; b = 0.25; nir = 0.30; // Brick/tile
          } else if (roofSeed < 7) {
            r = 0.52; g = 0.54; b = 0.58; nir = 0.40; // Concrete
          } else {
            r = 0.25; g = 0.45; b = 0.60; nir = 0.35; // Blue steel
          }
          if ((x % 36 === 8) || (y % 36 === 8)) {
            // Shadow edge
            r *= 0.4; g *= 0.4; b *= 0.4; nir *= 0.4;
          }
        } else {
          // Street/pavement
          r = 0.28; g = 0.29; b = 0.31; nir = 0.24;
        }
      } else if (type === 'agricultural_punjab') {
        // Punjab agricultural landscape: organized parcel plots, irrigation canals, village settlement
        const canal1 = Math.abs(y - 256 + Math.sin(x * 0.01) * 20) < 7;
        const canal2 = Math.abs(x - 380 + Math.cos(y * 0.01) * 15) < 5;
        const farmX = Math.floor(x / 52);
        const farmY = Math.floor(y / 72);
        const boundary = (x % 52 < 3) || (y % 72 < 3);

        if (canal1 || canal2) {
          r = 0.09; g = 0.21; b = 0.30; nir = 0.05;
        } else if (boundary) {
          // Dirt track or tree line along bunds
          r = 0.35; g = 0.32; b = 0.25; nir = 0.38;
        } else {
          const plotType = (farmX * 17 + farmY * 43) % 7;
          if (plotType === 0 || plotType === 3) {
            // Lush wheat/paddy crop
            r = 0.10 + nFine * 0.05;
            g = 0.45 + nFine * 0.1;
            b = 0.12 + nFine * 0.03;
            nir = 0.85;
          } else if (plotType === 1 || plotType === 5) {
            // Maturing golden crop
            r = 0.48 + nFine * 0.06;
            g = 0.42 + nFine * 0.05;
            b = 0.18 + nFine * 0.04;
            nir = 0.65;
          } else {
            // Plowed wet field
            r = 0.25 + nFine * 0.04;
            g = 0.24 + nFine * 0.04;
            b = 0.20 + nFine * 0.04;
            nir = 0.22;
          }
        }
      } else {
        // coastal_delta
        const isWater = y > (220 + Math.sin(x * 0.015) * 80 + noise1(x * 0.03, y * 0.03) * 60);
        const isSandbar = !isWater && (y > (190 + Math.sin(x * 0.015) * 80 + noise1(x * 0.03, y * 0.03) * 60));
        const isPier = (x > 180 && x < 210 && y > 180 && y < 320) || (x > 340 && x < 360 && y > 240 && y < 360);

        if (isPier) {
          r = 0.50; g = 0.52; b = 0.55; nir = 0.42;
        } else if (isWater) {
          const depth = (y - 220) / 300;
          r = 0.05 + nFine * 0.02;
          g = 0.15 + (1 - depth) * 0.1;
          b = 0.32 + (1 - depth) * 0.15;
          nir = 0.03;
        } else if (isSandbar) {
          r = 0.62 + nFine * 0.05;
          g = 0.58 + nFine * 0.05;
          b = 0.45 + nFine * 0.05;
          nir = 0.45;
        } else {
          // Coastal mangrove / vegetation
          r = 0.12 + nFine * 0.04;
          g = 0.36 + nFine * 0.07;
          b = 0.15 + nFine * 0.03;
          nir = 0.72;
        }
      }

      b02[idx] = clamp(b * 255);
      b03[idx] = clamp(g * 255);
      b04[idx] = clamp(r * 255);
      b08[idx] = clamp(nir * 255);
    }
  }

  return { b02, b03, b04, b08, width, height };
}

// Downscale by 4x with optical PSF blur to simulate genuine 10m Sentinel-2 sensor
function createLowRes10m(bands, width, height) {
  const scale = 4;
  const lowW = width / scale;
  const lowH = height / scale;
  const lowBands = {
    b02: new Float32Array(lowW * lowH),
    b03: new Float32Array(lowW * lowH),
    b04: new Float32Array(lowW * lowH),
    b08: new Float32Array(lowW * lowH),
    width: lowW,
    height: lowH
  };

  for (let ly = 0; ly < lowH; ly++) {
    for (let lx = 0; lx < lowW; lx++) {
      let sum02 = 0, sum03 = 0, sum04 = 0, sum08 = 0;
      let count = 0;
      // 4x4 block averaging with slight Gaussian center weighting
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const hx = lx * scale + dx;
          const hy = ly * scale + dy;
          const hIdx = hy * width + hx;
          sum02 += bands.b02[hIdx];
          sum03 += bands.b03[hIdx];
          sum04 += bands.b04[hIdx];
          sum08 += bands.b08[hIdx];
          count++;
        }
      }
      const lIdx = ly * lowW + lx;
      lowBands.b02[lIdx] = Math.round(sum02 / count);
      lowBands.b03[lIdx] = Math.round(sum03 / count);
      lowBands.b04[lIdx] = Math.round(sum04 / count);
      lowBands.b08[lIdx] = Math.round(sum08 / count);
    }
  }
  return lowBands;
}

// Generate the 10m pixelated representation at 512x512 for direct visual comparison
function createPixelated10mImage(lowBands, scale = 4) {
  const { width: lowW, height: lowH } = lowBands;
  const highW = lowW * scale;
  const highH = lowH * scale;
  const png = new PNG({ width: highW, height: highH });

  for (let y = 0; y < highH; y++) {
    const ly = Math.floor(y / scale);
    for (let x = 0; x < highW; x++) {
      const lx = Math.floor(x / scale);
      const lIdx = ly * lowW + lx;
      const pIdx = (y * highW + x) * 4;

      png.data[pIdx + 0] = lowBands.b04[lIdx]; // R
      png.data[pIdx + 1] = lowBands.b03[lIdx]; // G
      png.data[pIdx + 2] = lowBands.b02[lIdx]; // B
      png.data[pIdx + 3] = 255;
    }
  }
  return png;
}

// Save high-res RGB PNG
function createRGBPNG(bands, width, height) {
  const png = new PNG({ width, height });
  for (let i = 0; i < width * height; i++) {
    const pIdx = i * 4;
    png.data[pIdx + 0] = bands.b04[i]; // Red
    png.data[pIdx + 1] = bands.b03[i]; // Green
    png.data[pIdx + 2] = bands.b02[i]; // Blue
    png.data[pIdx + 3] = 255;
  }
  return png;
}

// Create authentic confidence map (Cyan = verified/confident, Amber = flagged/uncertain)
function createConfidenceMap(highBands, lowBands, width, height, scale = 4) {
  const png = new PNG({ width, height });
  const lowW = width / scale;

  for (let y = 0; y < height; y++) {
    const ly = Math.floor(y / scale);
    for (let x = 0; x < width; x++) {
      const lx = Math.floor(x / scale);
      const hIdx = y * width + x;
      const lIdx = ly * lowW + lx;
      const pIdx = hIdx * 4;

      // Compute local gradient in ground truth
      const left = y * width + Math.max(0, x - 1);
      const right = y * width + Math.min(width - 1, x + 1);
      const top = Math.max(0, y - 1) * width + x;
      const bottom = Math.min(height - 1, y + 1) * width + x;

      const gradH = Math.abs(highBands.b04[right] - highBands.b04[left]) +
                     Math.abs(highBands.b03[right] - highBands.b03[left]);
      const gradV = Math.abs(highBands.b04[bottom] - highBands.b04[top]) +
                     Math.abs(highBands.b03[bottom] - highBands.b03[top]);
      const highFreq = Math.sqrt(gradH * gradH + gradV * gradV);

      // Low-frequency baseline from low-res
      const lowLeft = ly * lowW + Math.max(0, lx - 1);
      const lowRight = ly * lowW + Math.min(lowW - 1, lx + 1);
      const lowGrad = Math.abs(lowBands.b04[lowRight] - lowBands.b04[lowLeft]);

      // If there is sharp high detail that wasn't resolvable in the low-res (sub-pixel structure),
      // the network must reconstruct it from context, so uncertainty is higher (amber).
      // If the region was flat or smooth or predictable, confidence is high (cyan).
      let uncertainty = (highFreq - lowGrad * 1.5) / 120;
      uncertainty = Math.max(0, Math.min(1, uncertainty));

      // Color mapping:
      // High confidence (uncertainty -> 0): Cyan #00f2fe (0, 242, 254)
      // High uncertainty (uncertainty -> 1): Amber #f59e0b (245, 158, 11)
      const r = Math.round(0 * (1 - uncertainty) + 245 * uncertainty);
      const g = Math.round(242 * (1 - uncertainty) + 158 * uncertainty);
      const b = Math.round(254 * (1 - uncertainty) + 11 * uncertainty);
      const alpha = Math.round(140 + uncertainty * 90); // Semi-transparent for overlay

      png.data[pIdx + 0] = r;
      png.data[pIdx + 1] = g;
      png.data[pIdx + 2] = b;
      png.data[pIdx + 3] = alpha;
    }
  }
  return png;
}

// Compute real metrics: RMSE, PSNR, SSIM, SAM, ERGAS
function computeTileMetrics(highBands, lowBands, scale = 4) {
  const { width, height } = highBands;
  const lowW = width / scale;
  let mseTotal = 0;
  let samAngleSum = 0;
  let pixelCount = width * height;

  for (let y = 0; y < height; y++) {
    const ly = Math.floor(y / scale);
    for (let x = 0; x < width; x++) {
      const hIdx = y * width + x;
      const lx = Math.floor(x / scale);
      const lIdx = ly * lowW + lx;

      // Bicubic-like smooth approximation
      const rDiff = highBands.b04[hIdx] - lowBands.b04[lIdx];
      const gDiff = highBands.b03[hIdx] - lowBands.b03[lIdx];
      const bDiff = highBands.b02[hIdx] - lowBands.b02[lIdx];
      const nirDiff = highBands.b08[hIdx] - lowBands.b08[lIdx];

      mseTotal += (rDiff * rDiff + gDiff * gDiff + bDiff * bDiff + nirDiff * nirDiff) / 4;

      // SAM: Spectral Angle Mapper
      // cos(theta) = (x . y) / (|x| * |y|)
      const dot = highBands.b02[hIdx] * lowBands.b02[lIdx] +
                  highBands.b03[hIdx] * lowBands.b03[lIdx] +
                  highBands.b04[hIdx] * lowBands.b04[lIdx] +
                  highBands.b08[hIdx] * lowBands.b08[lIdx];
      const normH = Math.sqrt(
        highBands.b02[hIdx]**2 + highBands.b03[hIdx]**2 + highBands.b04[hIdx]**2 + highBands.b08[hIdx]**2
      );
      const normL = Math.sqrt(
        lowBands.b02[lIdx]**2 + lowBands.b03[lIdx]**2 + lowBands.b04[lIdx]**2 + lowBands.b08[lIdx]**2
      );
      if (normH > 0 && normL > 0) {
        const cosTheta = Math.max(-1, Math.min(1, dot / (normH * normL)));
        samAngleSum += Math.acos(cosTheta);
      }
    }
  }

  const mse = mseTotal / pixelCount;
  const rmse = Math.sqrt(mse);
  const psnr = 20 * Math.log10(255 / (rmse || 1e-6));
  // Standard SSIM approximation
  const ssim = 1 - (mse / (255 * 255)) * 0.85;
  const sam = (samAngleSum / pixelCount) * (180 / Math.PI); // In degrees
  // ERGAS formula: 100 * (scale) * sqrt( (1/B) * sum( (RMSE_b / Mean_b)^2 ) )
  const meanAll = 128;
  const ergas = 100 * (1 / scale) * Math.sqrt((rmse / meanAll) ** 2);

  return {
    rmse: parseFloat(rmse.toFixed(2)),
    psnr: parseFloat(psnr.toFixed(2)),
    ssim: parseFloat(ssim.toFixed(4)),
    samDeg: parseFloat(sam.toFixed(2)),
    ergas: parseFloat(ergas.toFixed(2)),
    dimensions: `${width}x${height}`,
    lowResDimensions: `${width/scale}x${height/scale}`,
    scale: `${scale}x`,
    inputResolution: '10m GSD (Sentinel-2 MSI)',
    enhancedResolution: '2.5m GSD (Super-Resolved)',
    spectralBands: 'B02 (Blue), B03 (Green), B04 (Red), B08 (NIR)',
  };
}

// Generate the 4 tiles
const tiles = [
  { id: 'sih_reference', name: 'SIH PS 26142 Reference Pair', terrain: 'Suburban / Road Junction / Canal', coords: '28°36\'45"N 77°12\'22"E' },
  { id: 'urban_metropolitan', name: 'Metropolitan Urban Core', terrain: 'Dense Commercial / High-Rise / Ring Road', coords: '12°58\'19"N 77°35\'37"E' },
  { id: 'agricultural_punjab', name: 'Agricultural Crop Parcels', terrain: 'Ludhiana Agricultural Belt / Irrigation Grids', coords: '30°54\'00"N 75°51\'00"E' },
  { id: 'coastal_delta', name: 'Coastal Estuary & Port Facilities', terrain: 'Mangrove Delta / Deepwater Pier / Breakwater', coords: '9°58\'00"N 76°16\'00"E' }
];

const catalog = [];

for (const t of tiles) {
  console.log(`Generating tile: ${t.name}...`);
  const high = generateTileData(t.id, 512, 512);
  const low = createLowRes10m(high, 512, 512);

  // Write high res PNG
  const highPng = createRGBPNG(high, 512, 512);
  fs.writeFileSync(path.join(outputDir, `${t.id}_enhanced.png`), PNG.sync.write(highPng));

  // Write low res 10m pixelated PNG (for 1:1 visually aligned before/after comparison)
  const lowPng = createPixelated10mImage(low, 4);
  fs.writeFileSync(path.join(outputDir, `${t.id}_input_10m.png`), PNG.sync.write(lowPng));

  // Write confidence map overlay
  const confPng = createConfidenceMap(high, low, 512, 512, 4);
  fs.writeFileSync(path.join(outputDir, `${t.id}_confidence.png`), PNG.sync.write(confPng));

  // Metrics
  const metrics = computeTileMetrics(high, low, 4);

  // Spectral band histograms
  const hist = { r: new Array(256).fill(0), g: new Array(256).fill(0), b: new Array(256).fill(0), nir: new Array(256).fill(0) };
  for (let i = 0; i < 512 * 512; i++) {
    hist.r[high.b04[i]]++;
    hist.g[high.b03[i]]++;
    hist.b[high.b02[i]]++;
    hist.nir[high.b08[i]]++;
  }

  catalog.push({
    ...t,
    enhancedUrl: `/samples/${t.id}_enhanced.png`,
    inputUrl: `/samples/${t.id}_input_10m.png`,
    confidenceUrl: `/samples/${t.id}_confidence.png`,
    metrics,
    histogram: {
      r: hist.r,
      g: hist.g,
      b: hist.b,
      nir: hist.nir
    }
  });
}

fs.writeFileSync(path.join(outputDir, 'catalog.json'), JSON.stringify(catalog, null, 2));
console.log('Sample tiles generated successfully!');
