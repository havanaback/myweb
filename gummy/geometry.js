import * as T from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';

// Builds a single, watertight smooth gummy bear surface from an analytic SDF.
// No overlapping internal shells (important for transmission refraction).
// Local origin sits near the center of mass; feet bottom is around y = -0.70.
export function buildBearGeometry(resolution = 64) {
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smin = (a, b, k) => {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * (1 - h) + a * h - k * h * (1 - h);
  };
  const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => {
    const px = x - cx, py = y - cy, pz = z - cz;
    const k0 = Math.hypot(px / rx, py / ry, pz / rz);
    const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
    return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
  };
  const cap = (x, y, z, ax, ay, az, bx, by, bz, r) => {
    const pax = x - ax, pay = y - ay, paz = z - az;
    const bax = bx - ax, bay = by - ay, baz = bz - az;
    const t = clamp((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz), 0, 1);
    return Math.hypot(pax - bax * t, pay - bay * t, paz - baz * t) - r;
  };

  function sdf(x, y0, z) {
    const y = y0 + 0.7; // helper space: feet bottom at y = 0
    const ax = Math.abs(x);
    let d = ell(ax, y, z, 0, 0.52, 0, 0.4, 0.43, 0.31);
    d = smin(d, ell(ax, y, z, 0, 0.5, 0.08, 0.35, 0.36, 0.29), 0.1);
    d = smin(d, ell(x, y, z, 0, 1.04, 0.02, 0.3, 0.28, 0.26), 0.1);
    d = smin(d, ell(x, y, z, 0, 0.99, 0.22, 0.145, 0.105, 0.105), 0.075);
    d = smin(d, ell(ax, y, z, 0.225, 1.29, 0, 0.12, 0.12, 0.085), 0.06);
    d = smin(d, cap(ax, y, z, 0.3, 0.7, 0.02, 0.43, 0.49, 0.09, 0.105), 0.085);
    d = smin(d, ell(ax, y, z, 0.19, 0.14, 0.07, 0.145, 0.15, 0.19), 0.085);
    // Molded relief eyes and nose tip so details stretch together with the candy
    d = smin(d, ell(ax, y, z, 0.095, 1.085, 0.242, 0.03, 0.032, 0.028), 0.022);
    d = smin(d, ell(x, y, z, 0, 1.015, 0.312, 0.042, 0.032, 0.03), 0.025);
    return d;
  }

  const mc = new MarchingCubes(resolution, new T.MeshBasicMaterial(), false, false, 120000);
  const size = mc.size, size2 = mc.size2, hs = mc.halfsize;
  const span = 0.92;
  for (let z = 0; z < size; z++) {
    const fz = (z - hs) / hs;
    for (let y = 0; y < size; y++) {
      const fy = (y - hs) / hs;
      for (let x = 0; x < size; x++) {
        const fx = (x - hs) / hs;
        mc.field[z * size2 + y * size + x] = -sdf(fx * span, fy * span, fz * span);
      }
    }
  }
  mc.isolation = 0;
  mc.update();

  const rawPos = mc.geometry.getAttribute('position').array;
  const count = mc.count;
  const map = new Map();
  const positions = [];
  const indices = [];
  for (let i = 0; i < count; i++) {
    const px = rawPos[i * 3] * span, py = rawPos[i * 3 + 1] * span, pz = rawPos[i * 3 + 2] * span;
    const key = Math.round(px * 8000) + ',' + Math.round(py * 8000) + ',' + Math.round(pz * 8000);
    let idx = map.get(key);
    if (idx === undefined) {
      idx = positions.length / 3;
      map.set(key, idx);
      positions.push(px, py, pz);
    }
    indices.push(idx);
  }
  const cleanIdx = [];
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2];
    if (a !== b && b !== c && a !== c) cleanIdx.push(a, b, c);
  }

  // Exact outward normals from the SDF gradient
  const normals = new Float32Array(positions.length);
  const eps = 0.0025;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2];
    const nx = sdf(x + eps, y, z) - sdf(x - eps, y, z);
    const ny = sdf(x, y + eps, z) - sdf(x, y - eps, z);
    const nz = sdf(x, y, z + eps) - sdf(x, y, z - eps);
    const len = Math.hypot(nx, ny, nz) || 1;
    normals[i] = nx / len;
    normals[i + 1] = ny / len;
    normals[i + 2] = nz / len;
  }

  // Per-vertex local optical thickness: 2x half-chord to deepest point along -normal.
  // Ears stay thin (~0.17), belly stays thick (~0.7) -> Beer-Lambert makes thick parts darker.
  const thickness = new Float32Array(positions.length / 3);
  for (let i = 0; i < positions.length; i += 3) {
    const px = positions[i], py = positions[i + 1], pz = positions[i + 2];
    const nx = normals[i], ny = normals[i + 1], nz = normals[i + 2];
    let bestT = 0.04, bestD = Infinity;
    for (let t = 0.03; t <= 0.65; t += 0.025) {
      const d = sdf(px - nx * t, py - ny * t, pz - nz * t);
      if (d < bestD) { bestD = d; bestT = t; }
    }
    thickness[i / 3] = Math.min(0.72, Math.max(0.045, bestT * 2));
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new T.BufferAttribute(normals, 3));
  geo.setAttribute('aThickness', new T.BufferAttribute(thickness, 1));
  geo.setIndex(cleanIdx);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  mc.geometry.dispose();
  mc.material.dispose();
  return geo;
}
