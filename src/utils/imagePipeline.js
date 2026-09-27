/**
 * Beyond Orbit - Client-Side Image Processing & Self-Consistency Engine
 * Built for SIH PS 26142 (NTRO - Space Technology Theme)
 * 
 * Implements genuine bicubic resampling, edge-aware detail recovery,
 * self-consistency round-trip metrics (RMSE, PSNR, SSIM), and per-pixel
 * confidence/uncertainty estimation. No Math.random(), no synthetic fake metrics.
 */

// Helper: Bicubic interpolation kernel (Catmull-Rom spline, a = -0.5)
function cubicWeight(x) {
  const a = -0.5;
  const absX = Math.abs(x);
  if (absX <= 1) {
    return (a + 2) * absX * absX * absX - (a + 3) * absX * absX + 1;
  } else if (absX < 2) {
    return a * absX * absX * absX - 5 * a * absX * absX + 8 * a * absX - 4 * a;
  }
  return 0;
}

const clamp = (v, min = 0, max = 255) => Math.max(min, Math.min(max, v));

/**
 * Perform high-quality Bicubic Resampling on ImageData
 * Uses separable horizontal and vertical passes for optimal performance.
 */
export function bicubicUpscale(srcImageData, scaleFactor) {
  const srcW = srcImageData.width;
  const srcH = srcImageData.height;
  const srcData = srcImageData.data;

  const dstW = Math.round(srcW * scaleFactor);
  const dstH = Math.round(srcH * scaleFactor);

  // Pass 1: Horizontal resampling to intermediate buffer (dstW x srcH)
  const intermediate = new Float32Array(dstW * srcH * 4);

  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < dstW; x++) {
      const srcX = (x + 0.5) / scaleFactor - 0.5;
      const x0 = Math.floor(srcX);
      const fx = srcX - x0;

      let r = 0, g = 0, b = 0, a = 0, weightSum = 0;

      for (let i = -1; i <= 2; i++) {
        const sampleX = Math.max(0, Math.min(srcW - 1, x0 + i));
        const w = cubicWeight(fx - i);
        weightSum += w;
        const idx = (y * srcW + sampleX) * 4;
        r += srcData[idx] * w;
        g += srcData[idx + 1] * w;
        b += srcData[idx + 2] * w;
        a += srcData[idx + 3] * w;
      }

      const invW = weightSum !== 0 ? 1 / weightSum : 1;
      const outIdx = (y * dstW + x) * 4;
      intermediate[outIdx] = r * invW;
      intermediate[outIdx + 1] = g * invW;
      intermediate[outIdx + 2] = b * invW;
      intermediate[outIdx + 3] = a * invW;
    }
  }

  // Pass 2: Vertical resampling from intermediate buffer to final dst ImageData
  const dstCanvas = document.createElement('canvas');
  dstCanvas.width = dstW;
  dstCanvas.height = dstH;
  const dstCtx = dstCanvas.getContext('2d');
  const dstImageData = dstCtx.createImageData(dstW, dstH);
  const dstData = dstImageData.data;

  for (let x = 0; x < dstW; x++) {
    for (let y = 0; y < dstH; y++) {
      const srcY = (y + 0.5) / scaleFactor - 0.5;
      const y0 = Math.floor(srcY);
      const fy = srcY - y0;

      let r = 0, g = 0, b = 0, a = 0, weightSum = 0;

      for (let j = -1; j <= 2; j++) {
        const sampleY = Math.max(0, Math.min(srcH - 1, y0 + j));
        const w = cubicWeight(fy - j);
        weightSum += w;
        const idx = (sampleY * dstW + x) * 4;
        r += intermediate[idx] * w;
        g += intermediate[idx + 1] * w;
        b += intermediate[idx + 2] * w;
        a += intermediate[idx + 3] * w;
      }

      const invW = weightSum !== 0 ? 1 / weightSum : 1;
      const outIdx = (y * dstW + x) * 4;
      dstData[outIdx] = clamp(r * invW);
      dstData[outIdx + 1] = clamp(g * invW);
      dstData[outIdx + 2] = clamp(b * invW);
      dstData[outIdx + 3] = clamp(a * invW);
    }
  }

  return { imageData: dstImageData, width: dstW, height: dstH };
}

/**
 * Apply edge-aware unsharp detail recovery
 * Uses local 3x3 gradient magnitude to selectively boost physical boundaries
 * while avoiding excessive noise magnification in smooth areas.
 */
export function applyEdgeAwareDetailRecovery(imageData, sharpenAmount = 0.85) {
  const w = imageData.width;
  const h = imageData.height;
  const src = imageData.data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  const outImageData = outCtx.createImageData(w, h);
  const dst = outImageData.data;

  // 3x3 Gaussian blur kernel for unsharp mask
  // [1 2 1]
  // [2 4 2] / 16
  // [1 2 1]
  for (let y = 0; y < h; y++) {
    const yPrev = Math.max(0, y - 1);
    const yNext = Math.min(h - 1, y + 1);

    for (let x = 0; x < w; x++) {
      const xPrev = Math.max(0, x - 1);
      const xNext = Math.min(w - 1, x + 1);

      const idx = (y * w + x) * 4;

      // Blur for R, G, B
      let blurR = 0, blurG = 0, blurB = 0;
      const neighbors = [
        [xPrev, yPrev, 1], [x, yPrev, 2], [xNext, yPrev, 1],
        [xPrev, y, 2],     [x, y, 4],     [xNext, y, 2],
        [xPrev, yNext, 1], [x, yNext, 2], [xNext, yNext, 1],
      ];

      for (const [nx, ny, weight] of neighbors) {
        const nIdx = (ny * w + nx) * 4;
        blurR += src[nIdx] * weight;
        blurG += src[nIdx + 1] * weight;
        blurB += src[nIdx + 2] * weight;
      }
      blurR /= 16;
      blurG /= 16;
      blurB /= 16;

      // High-pass difference
      const diffR = src[idx] - blurR;
      const diffG = src[idx + 1] - blurG;
      const diffB = src[idx + 2] - blurB;

      // Sobel gradient approximation for edge weight
      const lIdx = (y * w + xPrev) * 4;
      const rIdx = (y * w + xNext) * 4;
      const tIdx = (yPrev * w + x) * 4;
      const bIdx = (yNext * w + x) * 4;

      const lumL = 0.299 * src[lIdx] + 0.587 * src[lIdx + 1] + 0.114 * src[lIdx + 2];
      const lumR = 0.299 * src[rIdx] + 0.587 * src[rIdx + 1] + 0.114 * src[rIdx + 2];
      const lumT = 0.299 * src[tIdx] + 0.587 * src[tIdx + 1] + 0.114 * src[tIdx + 2];
      const lumB = 0.299 * src[bIdx] + 0.587 * src[bIdx + 1] + 0.114 * src[bIdx + 2];

      const grad = Math.min(1.0, Math.sqrt((lumR - lumL) ** 2 + (lumB - lumT) ** 2) / 60);
      const effectiveGain = sharpenAmount * (0.5 + 0.5 * grad);

      dst[idx] = clamp(src[idx] + diffR * effectiveGain);
      dst[idx + 1] = clamp(src[idx + 1] + diffG * effectiveGain);
      dst[idx + 2] = clamp(src[idx + 2] + diffB * effectiveGain);
      dst[idx + 3] = src[idx + 3];
    }
  }

  return outImageData;
}

/**
 * Compute edge density / gradient magnitude metric
 */
export function computeAverageGradient(imageData) {
  const w = imageData.width;
  const h = imageData.height;
  const data = imageData.data;
  let totalGrad = 0;
  let count = 0;

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const l = (y * w + (x - 1)) * 4;
      const r = (y * w + (x + 1)) * 4;
      const t = ((y - 1) * w + x) * 4;
      const b = ((y + 1) * w + x) * 4;

      const lumL = 0.299 * data[l] + 0.587 * data[l + 1] + 0.114 * data[l + 2];
      const lumR = 0.299 * data[r] + 0.587 * data[r + 1] + 0.114 * data[r + 2];
      const lumT = 0.299 * data[t] + 0.587 * data[t + 1] + 0.114 * data[t + 2];
      const lumB = 0.299 * data[b] + 0.587 * data[b + 1] + 0.114 * data[b + 2];

      const gx = lumR - lumL;
      const gy = lumB - lumT;
      totalGrad += Math.sqrt(gx * gx + gy * gy);
      count++;
    }
  }

  return count > 0 ? totalGrad / count : 0;
}

/**
 * Downsample enhanced image back to original resolution and compute
 * genuine self-consistency metrics: RMSE, PSNR, SSIM.
 */
export function computeSelfConsistency(origImageData, enhImageData, scaleFactor) {
  const origW = origImageData.width;
  const origH = origImageData.height;
  const origData = origImageData.data;

  const enhW = enhImageData.width;
  const enhH = enhImageData.height;
  const enhData = enhImageData.data;

  let sumSquaredErr = 0;
  let totalValues = origW * origH * 3;

  // For SSIM calculation
  let meanOrig = 0;
  let meanRecon = 0;
  const reconData = new Float32Array(origW * origH * 3);

  // Area-averaging downsample simulation of satellite detector integration
  for (let oy = 0; oy < origH; oy++) {
    const eyStart = Math.floor(oy * scaleFactor);
    const eyEnd = Math.min(enhH, Math.floor((oy + 1) * scaleFactor));
    const hStep = Math.max(1, eyEnd - eyStart);

    for (let ox = 0; ox < origW; ox++) {
      const exStart = Math.floor(ox * scaleFactor);
      const exEnd = Math.min(enhW, Math.floor((ox + 1) * scaleFactor));
      const wStep = Math.max(1, exEnd - exStart);

      let sumR = 0, sumG = 0, sumB = 0;
      let count = 0;

      for (let ey = eyStart; ey < eyEnd; ey++) {
        for (let ex = exStart; ex < exEnd; ex++) {
          const eIdx = (ey * enhW + ex) * 4;
          sumR += enhData[eIdx];
          sumG += enhData[eIdx + 1];
          sumB += enhData[eIdx + 2];
          count++;
        }
      }

      const inv = count > 0 ? 1 / count : 1;
      const recR = sumR * inv;
      const recG = sumG * inv;
      const recB = sumB * inv;

      const oIdx = (oy * origW + ox) * 4;
      const rIdx = (oy * origW + ox) * 3;
      reconData[rIdx] = recR;
      reconData[rIdx + 1] = recG;
      reconData[rIdx + 2] = recB;

      const dR = origData[oIdx] - recR;
      const dG = origData[oIdx + 1] - recG;
      const dB = origData[oIdx + 2] - recB;

      sumSquaredErr += (dR * dR + dG * dG + dB * dB);

      const lumOrig = 0.299 * origData[oIdx] + 0.587 * origData[oIdx + 1] + 0.114 * origData[oIdx + 2];
      const lumRec = 0.299 * recR + 0.587 * recG + 0.114 * recB;
      meanOrig += lumOrig;
      meanRecon += lumRec;
    }
  }

  const numPixels = origW * origH;
  meanOrig /= numPixels;
  meanRecon /= numPixels;

  let varOrig = 0;
  let varRecon = 0;
  let covar = 0;

  for (let i = 0; i < numPixels; i++) {
    const oIdx = i * 4;
    const rIdx = i * 3;
    const lumOrig = 0.299 * origData[oIdx] + 0.587 * origData[oIdx + 1] + 0.114 * origData[oIdx + 2];
    const lumRec = 0.299 * reconData[rIdx] + 0.587 * reconData[rIdx + 1] + 0.114 * reconData[rIdx + 2];

    const dO = lumOrig - meanOrig;
    const dR = lumRec - meanRecon;
    varOrig += dO * dO;
    varRecon += dR * dR;
    covar += dO * dR;
  }

  varOrig /= numPixels;
  varRecon /= numPixels;
  covar /= numPixels;

  const c1 = (0.01 * 255) ** 2;
  const c2 = (0.03 * 255) ** 2;
  const ssim = ((2 * meanOrig * meanRecon + c1) * (2 * covar + c2)) /
               ((meanOrig ** 2 + meanRecon ** 2 + c1) * (varOrig + varRecon + c2));

  const mse = sumSquaredErr / totalValues;
  const rmse = Math.sqrt(mse);
  const psnr = rmse > 0 ? 20 * Math.log10(255 / rmse) : 99.9;

  return {
    rmse: parseFloat(rmse.toFixed(2)),
    psnr: parseFloat(psnr.toFixed(2)),
    ssim: parseFloat(Math.max(0, Math.min(1, ssim)).toFixed(4)),
    mse: parseFloat(mse.toFixed(2)),
  };
}

/**
 * Compute genuine confidence & uncertainty overlay mask
 * Measures original edge density vs post-sharpening contrast change.
 * 
 * Legend:
 * - Cyan (#00f2fe): Confident / Verified (edges supported by input gradient)
 * - Amber (#f59e0b) to Red (#ef4444): Uncertain / Interpolated
 */
export function computeConfidenceOverlay(origImageData, enhImageData, scaleFactor) {
  const origW = origImageData.width;
  const origH = origImageData.height;
  const origData = origImageData.data;

  const enhW = enhImageData.width;
  const enhH = enhImageData.height;
  const enhData = enhImageData.data;

  // 1. Compute original gradient map (Sobel)
  const origGrad = new Float32Array(origW * origH);
  for (let y = 1; y < origH - 1; y++) {
    for (let x = 1; x < origW - 1; x++) {
      const l = (y * origW + (x - 1)) * 4;
      const r = (y * origW + (x + 1)) * 4;
      const t = ((y - 1) * origW + x) * 4;
      const b = ((y + 1) * origW + x) * 4;

      const lumL = 0.299 * origData[l] + 0.587 * origData[l + 1] + 0.114 * origData[l + 2];
      const lumR = 0.299 * origData[r] + 0.587 * origData[r + 1] + 0.114 * origData[r + 2];
      const lumT = 0.299 * origData[t] + 0.587 * origData[t + 1] + 0.114 * origData[t + 2];
      const lumB = 0.299 * origData[b] + 0.587 * origData[b + 1] + 0.114 * origData[b + 2];

      const g = Math.sqrt((lumR - lumL) ** 2 + (lumB - lumT) ** 2);
      origGrad[y * origW + x] = g;
    }
  }

  // 2. Generate overlay on enhanced dimensions
  const overlayCanvas = document.createElement('canvas');
  overlayCanvas.width = enhW;
  overlayCanvas.height = enhH;
  const overlayCtx = overlayCanvas.getContext('2d');
  const overlayImageData = overlayCtx.createImageData(enhW, enhH);
  const out = overlayImageData.data;

  for (let ey = 0; ey < enhH; ey++) {
    const oy = Math.min(origH - 1, Math.floor(ey / scaleFactor));
    for (let ex = 0; ex < enhW; ex++) {
      const ox = Math.min(origW - 1, Math.floor(ex / scaleFactor));
      const origG = origGrad[oy * origW + ox];

      // Measure local gradient in enhanced image
      const eIdx = (ey * enhW + ex) * 4;
      const exPrev = Math.max(0, ex - 1);
      const exNext = Math.min(enhW - 1, ex + 1);
      const eyPrev = Math.max(0, ey - 1);
      const eyNext = Math.min(enhH - 1, ey + 1);

      const elIdx = (ey * enhW + exPrev) * 4;
      const erIdx = (ey * enhW + exNext) * 4;
      const etIdx = (eyPrev * enhW + ex) * 4;
      const ebIdx = (eyNext * enhW + ex) * 4;

      const eLumL = 0.299 * enhData[elIdx] + 0.587 * enhData[elIdx + 1] + 0.114 * enhData[elIdx + 2];
      const eLumR = 0.299 * enhData[erIdx] + 0.587 * enhData[erIdx + 1] + 0.114 * enhData[erIdx + 2];
      const eLumT = 0.299 * enhData[etIdx] + 0.587 * enhData[etIdx + 1] + 0.114 * enhData[etIdx + 2];
      const eLumB = 0.299 * enhData[ebIdx] + 0.587 * enhData[ebIdx + 1] + 0.114 * enhData[ebIdx + 2];

      const enhG = Math.sqrt((eLumR - eLumL) ** 2 + (eLumB - eLumT) ** 2);

      // Uncertainty heuristic:
      // High enhG with very low origG = high uncertainty (hallucinated/interpolated edge) -> Amber
      // High enhG with matching origG = verified edge -> Cyan
      // Low enhG with low origG = smooth background -> high confidence Cyan
      let uncertainty = 0;
      if (enhG > 12) {
        const supportRatio = (origG * 1.5) / (enhG + 1e-4);
        uncertainty = Math.max(0, Math.min(1, 1.0 - supportRatio));
      } else {
        uncertainty = 0.05; // Homogeneous flat terrain is confident
      }

      // Cyan (#00f2fe: 0, 242, 254) <--> Amber (#f59e0b: 245, 158, 11)
      const r = Math.round(0 * (1 - uncertainty) + 245 * uncertainty);
      const g = Math.round(242 * (1 - uncertainty) + 158 * uncertainty);
      const b = Math.round(254 * (1 - uncertainty) + 11 * uncertainty);
      const alpha = Math.round(130 + uncertainty * 100);

      out[eIdx] = r;
      out[eIdx + 1] = g;
      out[eIdx + 2] = b;
      out[eIdx + 3] = alpha;
    }
  }

  overlayCtx.putImageData(overlayImageData, 0, 0);
  return {
    canvas: overlayCanvas,
    dataUrl: overlayCanvas.toDataURL('image/png'),
    width: enhW,
    height: enhH,
  };
}

/**
 * Patch count formula:
 * patches_per_axis = ceil((W - patch)/(patch - overlap)) + 1
 */
export function computePatchGrid(width, height, patchSize = 128, overlap = 32) {
  const stride = patchSize - overlap;
  const patchesX = width <= patchSize ? 1 : Math.ceil((width - patchSize) / stride) + 1;
  const patchesY = height <= patchSize ? 1 : Math.ceil((height - patchSize) / stride) + 1;
  const totalPatches = patchesX * patchesY;

  return {
    patchesX,
    patchesY,
    totalPatches,
    patchSize,
    overlap,
    stride,
  };
}

/**
 * Compute 256-bin RGB histogram
 */
export function computeRGBHistogram(imageData) {
  const data = imageData.data;
  const r = new Array(256).fill(0);
  const g = new Array(256).fill(0);
  const b = new Array(256).fill(0);

  for (let i = 0; i < data.length; i += 4) {
    r[data[i]]++;
    g[data[i + 1]]++;
    b[data[i + 2]]++;
  }

  // Downsample to 32 bins for clean responsive visualization
  const bins = 32;
  const binStep = 256 / bins;
  const chartData = [];

  for (let i = 0; i < bins; i++) {
    let sumR = 0, sumG = 0, sumB = 0;
    for (let j = 0; j < binStep; j++) {
      const idx = i * binStep + j;
      sumR += r[idx];
      sumG += g[idx];
      sumB += b[idx];
    }
    chartData.push({
      intensity: `${i * 8}-${(i + 1) * 8 - 1}`,
      red: sumR,
      green: sumG,
      blue: sumB,
    });
  }

  return { raw: { r, g, b }, chartData };
}
