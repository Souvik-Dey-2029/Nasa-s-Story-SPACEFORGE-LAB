export interface NavigationPoint {
  x: number;
  z: number;
}

export interface NavigationObstacle extends NavigationPoint {
  radius: number;
}

export interface RoutePlan {
  points: NavigationPoint[];
  distanceM: number;
  energyWh: number;
}

/** Deterministic educational grid A* with obstacle inflation and slope-weighted travel cost. */
export function planRoverRoute(
  start: NavigationPoint,
  goal: NavigationPoint,
  obstacles: NavigationObstacle[],
  terrainHeight: (x: number, z: number) => number,
  options: { min?: number; max?: number; cellSize?: number; energyWhPerM?: number } = {},
): RoutePlan | null {
  const min = options.min ?? -32;
  const max = options.max ?? 32;
  const cell = options.cellSize ?? 1;
  const count = Math.floor((max - min) / cell) + 1;
  const key = (x: number, z: number) => `${x},${z}`;
  const toGrid = ({ x, z }: NavigationPoint) => ({
    x: Math.max(0, Math.min(count - 1, Math.round((x - min) / cell))),
    z: Math.max(0, Math.min(count - 1, Math.round((z - min) / cell))),
  });
  const toWorld = (x: number, z: number) => ({ x: min + x * cell, z: min + z * cell });
  const blocked = (x: number, z: number) => {
    const p = toWorld(x, z);
    return obstacles.some((o) => Math.hypot(p.x - o.x, p.z - o.z) < o.radius + 0.55);
  };
  const source = toGrid(start);
  const target = toGrid(goal);
  if (blocked(source.x, source.z) || blocked(target.x, target.z)) return null;
  const heuristic = (x: number, z: number) => Math.hypot(target.x - x, target.z - z);
  const open = new Map<string, { x: number; z: number; f: number }>();
  const cameFrom = new Map<string, string>();
  const costs = new Map<string, number>([[key(source.x, source.z), 0]]);
  open.set(key(source.x, source.z), { ...source, f: heuristic(source.x, source.z) });
  const directions = [-1, 0, 1].flatMap((dx) => [-1, 0, 1].map((dz) => ({ dx, dz }))).filter(({ dx, dz }) => dx || dz);
  let iterations = 0;
  while (open.size && iterations++ < count * count) {
    let currentKey = '';
    let current = { x: 0, z: 0, f: Infinity };
    for (const [k, node] of open) if (node.f < current.f) { currentKey = k; current = node; }
    open.delete(currentKey);
    if (current.x === target.x && current.z === target.z) {
      const path: NavigationPoint[] = [];
      let cursor = currentKey;
      while (cursor !== key(source.x, source.z)) {
        const [gx, gz] = cursor.split(',').map(Number);
        path.push(toWorld(gx, gz));
        const previous = cameFrom.get(cursor);
        if (!previous) break;
        cursor = previous;
      }
      path.reverse();
      const points = path.length ? path : [goal];
      let distanceM = 0;
      let previous = start;
      for (const point of points) { distanceM += Math.hypot(point.x - previous.x, point.z - previous.z); previous = point; }
      return { points, distanceM, energyWh: distanceM * (options.energyWhPerM ?? 3.2) };
    }
    for (const { dx, dz } of directions) {
      const nx = current.x + dx; const nz = current.z + dz;
      if (nx < 0 || nz < 0 || nx >= count || nz >= count || blocked(nx, nz)) continue;
      const here = toWorld(current.x, current.z); const next = toWorld(nx, nz);
      const distance = Math.hypot(dx, dz) * cell;
      const slope = Math.abs(terrainHeight(next.x, next.z) - terrainHeight(here.x, here.z)) / Math.max(distance, 0.001);
      const nextCost = (costs.get(currentKey) ?? Infinity) + distance * (1 + Math.min(slope, 1) * 8);
      const nextKey = key(nx, nz);
      if (nextCost >= (costs.get(nextKey) ?? Infinity)) continue;
      cameFrom.set(nextKey, currentKey);
      costs.set(nextKey, nextCost);
      open.set(nextKey, { x: nx, z: nz, f: nextCost + heuristic(nx, nz) });
    }
  }
  return null;
}
