/**
 * RouteMaster Pathfinding Library
 * Implements BFS (Breadth-First Search) algorithm for finding shortest paths
 * in a warehouse grid environment.
 */

export interface PathfindingInput {
  grid: number[][];      // 0 = walkable, 1 = obstacle, 2 = target
  start: [number, number];
  targets: [number, number][];
}

export interface PathfindingOutput {
  total_steps: number;
  path: [number, number][];
  target_reached: boolean;
  execution_time_ms: number;
}

interface BFSNode {
  row: number;
  col: number;
  distance: number;
  parent: BFSNode | null;
}

// Direction vectors: up, down, left, right
const DIRECTIONS = [
  [-1, 0], // up
  [1, 0],  // down
  [0, -1], // left
  [0, 1],  // right
];

/**
 * BFS to find shortest path from start to end
 * Returns the path and distance, or null if no path exists
 */
function bfsShortestPath(
  grid: number[][],
  start: [number, number],
  end: [number, number]
): { path: [number, number][]; distance: number } | null {
  const rows = grid.length;
  const cols = grid[0].length;
  
  // Check bounds
  if (start[0] < 0 || start[0] >= rows || start[1] < 0 || start[1] >= cols) {
    return null;
  }
  if (end[0] < 0 || end[0] >= rows || end[1] < 0 || end[1] >= cols) {
    return null;
  }

  // Check if start or end is an obstacle
  if (grid[start[0]][start[1]] === 1) {
    return null;
  }
  if (grid[end[0]][end[1]] === 1) {
    return null;
  }

  // Already at destination
  if (start[0] === end[0] && start[1] === end[1]) {
    return { path: [start], distance: 0 };
  }

  // BFS
  const visited: boolean[][] = Array.from({ length: rows }, () => 
    Array(cols).fill(false)
  );
  
  const queue: BFSNode[] = [];
  queue.push({ row: start[0], col: start[1], distance: 0, parent: null });
  visited[start[0]][start[1]] = true;

  while (queue.length > 0) {
    const current = queue.shift()!;

    // Check all 4 directions
    for (const [dr, dc] of DIRECTIONS) {
      const newRow = current.row + dr;
      const newCol = current.col + dc;

      // Check bounds
      if (newRow < 0 || newRow >= rows || newCol < 0 || newCol >= cols) {
        continue;
      }

      // Check if visited or obstacle
      if (visited[newRow][newCol] || grid[newRow][newCol] === 1) {
        continue;
      }

      const newNode: BFSNode = {
        row: newRow,
        col: newCol,
        distance: current.distance + 1,
        parent: current,
      };

      // Check if reached target
      if (newRow === end[0] && newCol === end[1]) {
        // Reconstruct path
        const path: [number, number][] = [];
        let node: BFSNode | null = newNode;
        while (node !== null) {
          path.unshift([node.row, node.col]);
          node = node.parent;
        }
        return { path, distance: newNode.distance };
      }

      visited[newRow][newCol] = true;
      queue.push(newNode);
    }
  }

  // No path found
  return null;
}

/**
 * Generate all permutations of an array
 */
function permutations<T>(arr: T[]): T[][] {
  if (arr.length <= 1) return [arr];
  
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i++) {
    const current = arr[i];
    const remaining = [...arr.slice(0, i), ...arr.slice(i + 1)];
    const perms = permutations(remaining);
    for (const perm of perms) {
      result.push([current, ...perm]);
    }
  }
  return result;
}

/**
 * Main pathfinding function
 * Finds the shortest path that visits all target items
 * Uses BFS for point-to-point and permutation to find optimal visiting order
 */
export function findShortestPath(input: PathfindingInput): PathfindingOutput {
  const startTime = performance.now();

  const { grid, start, targets } = input;

  // Validate input
  if (!grid || grid.length === 0 || grid[0].length === 0) {
    return {
      total_steps: 0,
      path: [],
      target_reached: false,
      execution_time_ms: 0,
    };
  }

  // If no targets, check if start is on a target
  if (targets.length === 0) {
    const endTime = performance.now();
    return {
      total_steps: 0,
      path: [start],
      target_reached: false,
      execution_time_ms: Math.round(endTime - startTime),
    };
  }

  // Find shortest path visiting all targets
  // This is essentially the Traveling Salesman Problem variant
  // For small number of targets, we can use brute force with permutations

  let bestPath: [number, number][] = [];
  let bestDistance = Infinity;

  // Get all permutations of target orderings
  const targetPerms = permutations(targets);

  for (const perm of targetPerms) {
    let currentPos = start;
    let totalDistance = 0;
    let fullPath: [number, number][] = [];
    let validPath = true;

    for (const target of perm) {
      const result = bfsShortestPath(grid, currentPos, target);
      
      if (!result) {
        validPath = false;
        break;
      }

      // Add path (skip first point if we already have points)
      if (fullPath.length === 0) {
        fullPath = [...result.path];
      } else {
        fullPath = [...fullPath, ...result.path.slice(1)];
      }
      
      totalDistance += result.distance;
      currentPos = target;
    }

    if (validPath && totalDistance < bestDistance) {
      bestDistance = totalDistance;
      bestPath = fullPath;
    }
  }

  const endTime = performance.now();

  // If no path found to all targets, try to find partial paths
  if (bestPath.length === 0) {
    // Try to reach as many targets as possible
    let currentPos = start;
    let fullPath: [number, number][] = [start];
    let reachedTargets = 0;

    for (const target of targets) {
      const result = bfsShortestPath(grid, currentPos, target);
      if (result) {
        fullPath = [...fullPath, ...result.path.slice(1)];
        currentPos = target;
        reachedTargets++;
      }
    }

    return {
      total_steps: fullPath.length > 1 ? fullPath.length - 1 : 0,
      path: fullPath,
      target_reached: reachedTargets === targets.length,
      execution_time_ms: Math.round(endTime - startTime),
    };
  }

  return {
    total_steps: bestDistance,
    path: bestPath,
    target_reached: true,
    execution_time_ms: Math.round(endTime - startTime),
  };
}

/**
 * Validate the input JSON structure
 */
export function validateInput(input: unknown): { valid: boolean; error?: string } {
  if (typeof input !== 'object' || input === null) {
    return { valid: false, error: 'Input must be an object' };
  }

  const { grid, start, targets } = input as Record<string, unknown>;

  // Validate grid
  if (!Array.isArray(grid)) {
    return { valid: false, error: 'grid must be an array' };
  }
  
  if (grid.length === 0) {
    return { valid: false, error: 'grid cannot be empty' };
  }

  for (let i = 0; i < grid.length; i++) {
    if (!Array.isArray(grid[i])) {
      return { valid: false, error: `grid[${i}] must be an array` };
    }
    for (let j = 0; j < grid[i].length; j++) {
      const cell = grid[i][j];
      if (typeof cell !== 'number' || ![0, 1, 2].includes(cell)) {
        return { valid: false, error: `grid[${i}][${j}] must be 0, 1, or 2` };
      }
    }
  }

  // Validate start
  if (!Array.isArray(start) || start.length !== 2) {
    return { valid: false, error: 'start must be [row, col]' };
  }
  if (typeof start[0] !== 'number' || typeof start[1] !== 'number') {
    return { valid: false, error: 'start coordinates must be numbers' };
  }

  // Validate targets
  if (!Array.isArray(targets)) {
    return { valid: false, error: 'targets must be an array' };
  }
  for (let i = 0; i < targets.length; i++) {
    if (!Array.isArray(targets[i]) || targets[i].length !== 2) {
      return { valid: false, error: `targets[${i}] must be [row, col]` };
    }
  }

  return { valid: true };
}
