/**
 * Sculpts the 3D body as one smooth surface: a signed distance field of blended
 * ellipsoids and tapered limbs, turned into triangles with marching cubes.
 * Each vertex also carries how much of each muscle group lies under it, so the
 * shader can light the trained groups without seams.
 *
 * Units: about 1.8 tall, feet on y = 0, facing +z. Muscles are given for the
 * right side (x > 0) and mirrored.
 */

type Vec3 = [number, number, number];

/** Muscle groups in the order the shader reads them. */
export const BODY_GROUPS = ['Peito', 'Costas', 'Ombros', 'Braços', 'Pernas'] as const;

type Ellipsoid = { kind: 'e'; at: Vec3; r: Vec3; turn?: Vec3; k: number; group?: number; centre?: boolean };
type Limb = { kind: 'l'; a: Vec3; b: Vec3; ra: number; rb: number; k: number };
type Shape = Ellipsoid | Limb;

const P = 0; // Peito
const C = 1; // Costas
const O = 2; // Ombros
const B = 3; // Braços
const L = 4; // Pernas

const BODY_K = 0.045;
const MUSCLE_K = 0.018;

const base: Shape[] = [
  // Head and neck
  { kind: 'e', at: [0, 1.668, 0.002], r: [0.077, 0.1, 0.092], k: 0.02, centre: true },
  { kind: 'e', at: [0, 1.605, 0.026], r: [0.058, 0.05, 0.064], k: 0.03, centre: true },
  { kind: 'l', a: [0, 1.46, -0.012], b: [0, 1.6, -0.004], ra: 0.056, rb: 0.048, k: 0.03 },
  // Trunk
  { kind: 'e', at: [0, 1.325, 0], r: [0.158, 0.19, 0.1], k: BODY_K, centre: true },
  { kind: 'e', at: [0, 1.11, 0.004], r: [0.128, 0.16, 0.086], k: BODY_K, centre: true },
  { kind: 'e', at: [0, 0.955, -0.004], r: [0.152, 0.1, 0.098], k: BODY_K, centre: true },
  { kind: 'l', a: [0.04, 1.44, -0.014], b: [0.17, 1.43, -0.012], ra: 0.056, rb: 0.05, k: BODY_K },
  // Arms
  { kind: 'l', a: [0.2, 1.418, -0.006], b: [0.262, 1.138, -0.02], ra: 0.047, rb: 0.037, k: 0.03 },
  { kind: 'l', a: [0.262, 1.138, -0.02], b: [0.296, 0.9, 0.014], ra: 0.039, rb: 0.025, k: 0.025 },
  { kind: 'e', at: [0.305, 0.832, 0.022], r: [0.022, 0.058, 0.038], turn: [0.08, 0, 0.1], k: 0.02 },
  // Legs
  { kind: 'l', a: [0.088, 0.93, 0], b: [0.094, 0.5, 0.012], ra: 0.084, rb: 0.05, k: BODY_K },
  { kind: 'l', a: [0.094, 0.5, 0.012], b: [0.09, 0.085, -0.012], ra: 0.05, rb: 0.03, k: 0.03 },
  { kind: 'e', at: [0.094, 0.5, 0.046], r: [0.03, 0.034, 0.02], k: 0.02 },
  { kind: 'l', a: [0.09, 0.04, -0.03], b: [0.097, 0.028, 0.1], ra: 0.034, rb: 0.026, k: 0.03 },
];

const muscles: Shape[] = [
  // Chest
  { kind: 'e', at: [0.074, 1.355, 0.078], r: [0.082, 0.058, 0.036], turn: [0.12, 0.16, 0.2], k: MUSCLE_K, group: P },
  // Abs and obliques (not part of any group in the plan)
  { kind: 'e', at: [0.029, 1.25, 0.083], r: [0.027, 0.028, 0.018], k: 0.012 },
  { kind: 'e', at: [0.03, 1.19, 0.084], r: [0.027, 0.027, 0.018], k: 0.012 },
  { kind: 'e', at: [0.031, 1.13, 0.081], r: [0.026, 0.028, 0.018], k: 0.012 },
  { kind: 'e', at: [0.029, 1.062, 0.075], r: [0.025, 0.036, 0.018], k: 0.012 },
  { kind: 'e', at: [0.104, 1.15, 0.026], r: [0.034, 0.085, 0.042], turn: [0, 0.4, -0.1], k: 0.035 },
  // Shoulders
  { kind: 'e', at: [0.205, 1.408, -0.002], r: [0.056, 0.074, 0.064], turn: [0, 0, 0.26], k: MUSCLE_K, group: O },
  // Back
  { kind: 'e', at: [0.066, 1.47, -0.036], r: [0.085, 0.034, 0.05], turn: [0, 0, -0.42], k: MUSCLE_K, group: C },
  { kind: 'e', at: [0, 1.365, -0.078], r: [0.068, 0.09, 0.03], k: MUSCLE_K, group: C, centre: true },
  { kind: 'e', at: [0.098, 1.27, -0.05], r: [0.074, 0.14, 0.024], turn: [0.06, -0.42, 0.3], k: 0.04, group: C },
  { kind: 'e', at: [0.03, 1.1, -0.072], r: [0.027, 0.1, 0.024], k: MUSCLE_K, group: C },
  // Arms
  { kind: 'e', at: [0.234, 1.27, 0.018], r: [0.033, 0.08, 0.031], turn: [0, 0, 0.2], k: MUSCLE_K, group: B },
  { kind: 'e', at: [0.238, 1.282, -0.03], r: [0.035, 0.088, 0.031], turn: [0, 0, 0.2], k: MUSCLE_K, group: B },
  { kind: 'e', at: [0.272, 1.05, -0.002], r: [0.036, 0.085, 0.034], turn: [0, 0, 0.13], k: MUSCLE_K, group: B },
  // Legs
  { kind: 'e', at: [0.072, 0.92, -0.062], r: [0.074, 0.084, 0.047], turn: [0.15, 0, 0], k: 0.03, group: L },
  { kind: 'e', at: [0.1, 0.72, 0.028], r: [0.064, 0.17, 0.05], turn: [0, 0, -0.03], k: MUSCLE_K, group: L },
  { kind: 'e', at: [0.066, 0.57, 0.034], r: [0.034, 0.058, 0.034], k: MUSCLE_K, group: L },
  { kind: 'e', at: [0.05, 0.78, 0], r: [0.038, 0.11, 0.044], k: MUSCLE_K, group: L },
  { kind: 'e', at: [0.096, 0.72, -0.028], r: [0.06, 0.16, 0.046], k: MUSCLE_K, group: L },
  { kind: 'e', at: [0.093, 0.37, -0.024], r: [0.045, 0.1, 0.04], k: MUSCLE_K, group: L },
  { kind: 'e', at: [0.099, 0.33, 0.021], r: [0.021, 0.1, 0.021], k: MUSCLE_K },
];

/** Both sides of every shape. */
function mirrored(shapes: Shape[]): Shape[] {
  const out: Shape[] = [];
  for (const s of shapes) {
    out.push(s);
    if (s.kind === 'e') {
      if (s.centre) continue;
      const turn = s.turn ? ([s.turn[0], -s.turn[1], -s.turn[2]] as Vec3) : undefined;
      out.push({ ...s, at: [-s.at[0], s.at[1], s.at[2]], turn });
    } else {
      if (s.a[0] === 0 && s.b[0] === 0) continue;
      out.push({ ...s, a: [-s.a[0], s.a[1], s.a[2]], b: [-s.b[0], s.b[1], s.b[2]] });
    }
  }
  return out;
}

/** Rotation matrix (rows) for Euler XYZ, inverted so it maps world into the shape's frame. */
function inverseRotation(turn: Vec3 = [0, 0, 0]): number[] {
  const [x, y, z] = turn;
  const cx = Math.cos(x),
    sx = Math.sin(x),
    cy = Math.cos(y),
    sy = Math.sin(y),
    cz = Math.cos(z),
    sz = Math.sin(z);
  // R = Rz · Ry · Rx (Three's default XYZ order); its inverse is the transpose.
  const r = [
    cy * cz,
    sx * sy * cz - cx * sz,
    cx * sy * cz + sx * sz,
    cy * sz,
    sx * sy * sz + cx * cz,
    cx * sy * sz - sx * cz,
    -sy,
    sx * cy,
    cx * cy,
  ];
  return [r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]];
}

type Compiled =
  | { kind: 'e'; at: Vec3; r: Vec3; m: number[]; k: number; group?: number; reach: number }
  | { kind: 'l'; a: Vec3; ab: Vec3; abLen2: number; ra: number; rb: number; k: number; reach: number; mid: Vec3 };

function compile(s: Shape): Compiled {
  if (s.kind === 'e') {
    return { kind: 'e', at: s.at, r: s.r, m: inverseRotation(s.turn), k: s.k, group: s.group, reach: Math.max(...s.r) };
  }
  const ab: Vec3 = [s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]];
  const abLen2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
  const mid: Vec3 = [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2, (s.a[2] + s.b[2]) / 2];
  return {
    kind: 'l',
    a: s.a,
    ab,
    abLen2,
    ra: s.ra,
    rb: s.rb,
    k: s.k,
    mid,
    reach: Math.sqrt(abLen2) / 2 + Math.max(s.ra, s.rb),
  };
}

/** Approximate distance to an ellipsoid (Inigo Quilez's bound), and to a tapered capsule. */
function distance(c: Compiled, x: number, y: number, z: number): number {
  if (c.kind === 'e') {
    const px = x - c.at[0],
      py = y - c.at[1],
      pz = z - c.at[2];
    const m = c.m;
    const lx = (m[0] * px + m[1] * py + m[2] * pz) / c.r[0];
    const ly = (m[3] * px + m[4] * py + m[5] * pz) / c.r[1];
    const lz = (m[6] * px + m[7] * py + m[8] * pz) / c.r[2];
    const k0 = Math.sqrt(lx * lx + ly * ly + lz * lz);
    const k1 = Math.sqrt((lx / c.r[0]) ** 2 + (ly / c.r[1]) ** 2 + (lz / c.r[2]) ** 2);
    return k1 === 0 ? -Math.min(...c.r) : (k0 * (k0 - 1)) / k1;
  }
  const px = x - c.a[0],
    py = y - c.a[1],
    pz = z - c.a[2];
  let t = (px * c.ab[0] + py * c.ab[1] + pz * c.ab[2]) / c.abLen2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = px - c.ab[0] * t,
    dy = py - c.ab[1] * t,
    dz = pz - c.ab[2] * t;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (c.ra + (c.rb - c.ra) * t);
}

function centre(c: Compiled): Vec3 {
  return c.kind === 'e' ? c.at : c.mid;
}

/** Polynomial smooth minimum: blends two surfaces over a band of width k. */
function smin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

export type BodyMesh = {
  positions: Float32Array;
  normals: Float32Array;
  /** Weights of Peito, Costas, Ombros, Braços per vertex. */
  w1: Float32Array;
  /** Weight of Pernas per vertex. */
  w2: Float32Array;
  indices: Uint32Array;
};

let cached: BodyMesh | undefined;

export function sculptBody(edgeTable: Uint16Array, triTable: Int8Array): BodyMesh {
  if (cached) return cached;

  const shapes = [...mirrored(base), ...mirrored(muscles)].map(compile);
  const groupShapes = shapes.filter((s) => s.kind === 'e' && s.group !== undefined);

  // Grid over the body.
  const cell = 0.0095;
  const min: Vec3 = [-0.37, -0.02, -0.19];
  const max: Vec3 = [0.37, 1.8, 0.2];
  const nx = Math.ceil((max[0] - min[0]) / cell) + 1;
  const ny = Math.ceil((max[1] - min[1]) / cell) + 1;
  const nz = Math.ceil((max[2] - min[2]) / cell) + 1;
  const field = new Float32Array(nx * ny * nz).fill(1);
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);

  // Each shape only touches the cells around it.
  for (const s of shapes) {
    const [cx, cy, cz] = centre(s);
    const reach = s.reach + s.k + cell * 2;
    const i0 = Math.max(0, Math.floor((cx - reach - min[0]) / cell));
    const i1 = Math.min(nx - 1, Math.ceil((cx + reach - min[0]) / cell));
    const j0 = Math.max(0, Math.floor((cy - reach - min[1]) / cell));
    const j1 = Math.min(ny - 1, Math.ceil((cy + reach - min[1]) / cell));
    const k0 = Math.max(0, Math.floor((cz - reach - min[2]) / cell));
    const k1 = Math.min(nz - 1, Math.ceil((cz + reach - min[2]) / cell));
    for (let k = k0; k <= k1; k++) {
      const z = min[2] + k * cell;
      for (let j = j0; j <= j1; j++) {
        const y = min[1] + j * cell;
        let idx = at(i0, j, k);
        for (let i = i0; i <= i1; i++, idx++) {
          const d = distance(s, min[0] + i * cell, y, z);
          field[idx] = smin(field[idx], d, s.k);
        }
      }
    }
  }

  const gradient = (i: number, j: number, k: number, out: number[], o: number) => {
    const f = (a: number, b: number, c: number) =>
      field[at(Math.min(nx - 1, Math.max(0, a)), Math.min(ny - 1, Math.max(0, b)), Math.min(nz - 1, Math.max(0, c)))];
    out[o] = f(i + 1, j, k) - f(i - 1, j, k);
    out[o + 1] = f(i, j + 1, k) - f(i, j - 1, k);
    out[o + 2] = f(i, j, k + 1) - f(i, j, k - 1);
  };

  // Marching cubes, one shared vertex per crossed grid edge.
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const edgeVertex = new Int32Array(nx * ny * nz * 3).fill(-1);
  const g0 = [0, 0, 0];
  const g1 = [0, 0, 0];

  // Corner offsets and, per cube edge, its start corner offset and axis.
  const corner = [
    [0, 0, 0],
    [1, 0, 0],
    [1, 1, 0],
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
    [1, 1, 1],
    [0, 1, 1],
  ];
  const edgeStart: [number, number, number, number][] = [
    [0, 0, 0, 0],
    [1, 0, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 1, 0],
    [1, 0, 1, 1],
    [0, 1, 1, 0],
    [0, 0, 1, 1],
    [0, 0, 0, 2],
    [1, 0, 0, 2],
    [1, 1, 0, 2],
    [0, 1, 0, 2],
  ];

  const vertexOn = (i: number, j: number, k: number, axis: number) => {
    const key = at(i, j, k) * 3 + axis;
    const known = edgeVertex[key];
    if (known >= 0) return known;
    const i2 = i + (axis === 0 ? 1 : 0);
    const j2 = j + (axis === 1 ? 1 : 0);
    const k2 = k + (axis === 2 ? 1 : 0);
    const v0 = field[at(i, j, k)];
    const v1 = field[at(i2, j2, k2)];
    const t = v0 / (v0 - v1);
    positions.push(
      min[0] + (i + (axis === 0 ? t : 0)) * cell,
      min[1] + (j + (axis === 1 ? t : 0)) * cell,
      min[2] + (k + (axis === 2 ? t : 0)) * cell,
    );
    gradient(i, j, k, g0, 0);
    gradient(i2, j2, k2, g1, 0);
    const n0 = g0[0] + (g1[0] - g0[0]) * t;
    const n1 = g0[1] + (g1[1] - g0[1]) * t;
    const n2 = g0[2] + (g1[2] - g0[2]) * t;
    const len = Math.hypot(n0, n1, n2) || 1;
    normals.push(n0 / len, n1 / len, n2 / len);
    const index = positions.length / 3 - 1;
    edgeVertex[key] = index;
    return index;
  };

  const cubeEdges = new Array<number>(12);
  for (let k = 0; k < nz - 1; k++) {
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        let cube = 0;
        for (let c = 0; c < 8; c++) {
          if (field[at(i + corner[c][0], j + corner[c][1], k + corner[c][2])] < 0) cube |= 1 << c;
        }
        const edges = edgeTable[cube];
        if (edges === 0) continue;
        for (let e = 0; e < 12; e++) {
          if (edges & (1 << e)) {
            const [di, dj, dk, axis] = edgeStart[e];
            cubeEdges[e] = vertexOn(i + di, j + dj, k + dk, axis);
          }
        }
        const row = cube * 16;
        for (let t = 0; triTable[row + t] !== -1; t += 3) {
          indices.push(
            cubeEdges[triTable[row + t]],
            cubeEdges[triTable[row + t + 2]],
            cubeEdges[triTable[row + t + 1]],
          );
        }
      }
    }
  }

  // How much of each muscle group sits under every vertex.
  const count = positions.length / 3;
  const w1 = new Float32Array(count * 4);
  const w2 = new Float32Array(count);
  const weights = [0, 0, 0, 0, 0];
  for (let v = 0; v < count; v++) {
    weights.fill(0);
    const x = positions[v * 3],
      y = positions[v * 3 + 1],
      z = positions[v * 3 + 2];
    for (const s of groupShapes) {
      if (s.kind !== 'e' || s.group === undefined) continue;
      const dx = x - s.at[0],
        dy = y - s.at[1],
        dz = z - s.at[2];
      if (dx * dx + dy * dy + dz * dz > (s.reach + 0.03) ** 2) continue;
      const d = distance(s, x, y, z);
      // Full colour on the muscle, fading out over ~3 cm into the body around it.
      const t = Math.min(1, Math.max(0, (d + 0.002) / 0.03));
      const w = 1 - t * t * (3 - 2 * t);
      if (w > weights[s.group]) weights[s.group] = w;
    }
    const sum = weights[0] + weights[1] + weights[2] + weights[3] + weights[4];
    const scale = sum > 1 ? 1 / sum : 1;
    w1[v * 4] = weights[0] * scale;
    w1[v * 4 + 1] = weights[1] * scale;
    w1[v * 4 + 2] = weights[2] * scale;
    w1[v * 4 + 3] = weights[3] * scale;
    w2[v] = weights[4] * scale;
  }

  // Blur the weights over neighbouring vertices so colour edges are soft, not stepped by the grid.
  const neighbours = new Float32Array(count * 5);
  const degree = new Float32Array(count);
  for (let pass = 0; pass < 3; pass++) {
    neighbours.fill(0);
    degree.fill(0);
    for (let f = 0; f < indices.length; f += 3) {
      for (let e = 0; e < 3; e++) {
        const a = indices[f + e];
        const b = indices[f + ((e + 1) % 3)];
        for (let g = 0; g < 4; g++) {
          neighbours[a * 5 + g] += w1[b * 4 + g];
          neighbours[b * 5 + g] += w1[a * 4 + g];
        }
        neighbours[a * 5 + 4] += w2[b];
        neighbours[b * 5 + 4] += w2[a];
        degree[a]++;
        degree[b]++;
      }
    }
    for (let v = 0; v < count; v++) {
      if (degree[v] === 0) continue;
      for (let g = 0; g < 4; g++) w1[v * 4 + g] = 0.5 * w1[v * 4 + g] + (0.5 * neighbours[v * 5 + g]) / degree[v];
      w2[v] = 0.5 * w2[v] + (0.5 * neighbours[v * 5 + 4]) / degree[v];
    }
  }

  cached = {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    w1,
    w2,
    indices: new Uint32Array(indices),
  };
  return cached;
}

export type MuscleShapes = {
  /** Three rows per ellipsoid: (row of rotation ÷ radius, row · centre), so local = row.xyz · p − row.w. */
  rows: Float32Array;
  /** [first, end) ellipsoid range for each group, in BODY_GROUPS order. */
  ranges: [number, number][];
};

/** The muscle ellipsoids grouped by muscle group, for the shader to colour each pixel exactly. */
export function muscleShapes(): MuscleShapes {
  const all = mirrored(muscles)
    .map(compile)
    .filter((s): s is Extract<Compiled, { kind: 'e' }> => s.kind === 'e' && s.group !== undefined);
  const rows: number[] = [];
  const ranges: [number, number][] = [];
  for (let g = 0; g < BODY_GROUPS.length; g++) {
    const start = rows.length / 12;
    for (const s of all) {
      if (s.group !== g) continue;
      for (let r = 0; r < 3; r++) {
        const x = s.m[r * 3] / s.r[r],
          y = s.m[r * 3 + 1] / s.r[r],
          z = s.m[r * 3 + 2] / s.r[r];
        rows.push(x, y, z, x * s.at[0] + y * s.at[1] + z * s.at[2]);
      }
    }
    ranges.push([start, rows.length / 12]);
  }
  return { rows: new Float32Array(rows), ranges };
}
