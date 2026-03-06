import { NextRequest, NextResponse } from 'next/server';
import { findShortestPath, validateInput, PathfindingInput } from '@/lib/pathfinding';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = validateInput(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Run pathfinding algorithm
    const result = findShortestPath(body as PathfindingInput);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Pathfinding error:', error);
    return NextResponse.json(
      { error: 'Invalid JSON input' },
      { status: 400 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'RouteMaster API',
    description: 'POST a JSON payload with grid, start, and targets to calculate the shortest path',
    example: {
      grid: [
        [0, 0, 1],
        [1, 0, 1],
        [0, 2, 0]
      ],
      start: [0, 0],
      targets: [[2, 1]]
    }
  });
}
