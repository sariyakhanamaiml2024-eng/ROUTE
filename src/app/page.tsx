'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Copy, 
  Check, 
  Download, 
  RotateCcw,
  Route,
  Zap,
  MapPin,
  Clock,
  Target,
  AlertCircle,
  Package,
  Truck,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

// Default warehouse configuration
const DEFAULT_INPUT = {
  grid: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 1, 1, 0],
    [0, 1, 1, 0, 0, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 1, 1, 0],
    [0, 1, 1, 2, 0, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0]
  ],
  start: [0, 0],
  targets: [[6, 3]]
};

interface PathfindingOutput {
  total_steps: number;
  path: [number, number][];
  target_reached: boolean;
  execution_time_ms: number;
}

// Grid Visualizer Component
function GridVisualizer({ 
  grid, 
  path, 
  start, 
  targets,
  animationKey
}: {
  grid: number[][];
  path: [number, number][];
  start: [number, number];
  targets: [number, number][];
  animationKey: number;
}) {
  const [animatedPathIndex, setAnimatedPathIndex] = useState<number>(-1);
  const [isAnimatingState, setIsAnimatingState] = useState(false);

  // Reset animation when path or animationKey changes
  useEffect(() => {
    setAnimatedPathIndex(-1);
    if (path.length > 0) {
      setIsAnimatingState(true);
      let currentIndex = 0;
      const interval = setInterval(() => {
        if (currentIndex <= path.length) {
          setAnimatedPathIndex(currentIndex);
          currentIndex++;
        } else {
          setIsAnimatingState(false);
          clearInterval(interval);
        }
      }, 150);
      return () => clearInterval(interval);
    }
  }, [path, animationKey]);

  const rows = grid.length;
  const cols = grid[0]?.length || 0;

  const pathSet = new Set(path.map(([r, c]) => `${r},${c}`));
  const targetSet = new Set(targets.map(([r, c]) => `${r},${c}`));

  const cellSize = Math.min(44, Math.max(28, Math.floor(400 / Math.max(rows, cols))));

  const getCellStyle = (row: number, col: number, value: number) => {
    const isPath = pathSet.has(`${row},${col}`);
    const isAnimatedPath = isPath && animatedPathIndex >= 0 && 
      path.slice(0, animatedPathIndex + 1).some(([r, c]) => r === row && c === col);
    const isTarget = targetSet.has(`${row},${col}`);
    const isStart = start[0] === row && start[1] === col;

    let bg = 'bg-slate-100 dark:bg-slate-800';
    let border = 'border-slate-300 dark:border-slate-600';

    if (isStart) {
      bg = 'bg-emerald-500';
      border = 'border-emerald-600';
    } else if (isTarget && value === 2) {
      bg = isAnimatedPath ? 'bg-amber-400' : 'bg-amber-500';
      border = isAnimatedPath ? 'border-amber-500' : 'border-amber-600';
    } else if (value === 1) {
      bg = 'bg-slate-600';
      border = 'border-slate-700';
    } else if (isAnimatedPath) {
      bg = 'bg-cyan-400';
      border = 'border-cyan-500';
    } else if (isPath) {
      bg = 'bg-cyan-200';
      border = 'border-cyan-300';
    }

    return { bg, border };
  };

  const renderCellContent = (row: number, col: number, value: number) => {
    const isStart = start[0] === row && start[1] === col;
    const isTarget = targetSet.has(`${row},${col}`);
    const isAnimatedPath = pathSet.has(`${row},${col}`) && animatedPathIndex >= 0 && 
      path.slice(0, animatedPathIndex + 1).some(([r, c]) => r === row && c === col);
    
    const iconSize = cellSize * 0.5;

    if (isStart) {
      return <Truck className="text-white drop-shadow-md" style={{ width: iconSize, height: iconSize }} />;
    }
    if (isTarget && value === 2) {
      return <Target className="text-white drop-shadow-md" style={{ width: iconSize, height: iconSize }} />;
    }
    if (value === 1) {
      return <Package className="text-slate-300" style={{ width: iconSize, height: iconSize }} />;
    }
    if (isAnimatedPath && !isTarget) {
      return <div className="w-2 h-2 rounded-full bg-cyan-700 shadow-sm" />;
    }
    return null;
  };

  if (rows === 0 || cols === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-muted-foreground">
        No grid data to display
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div 
        className="inline-grid gap-1 p-3 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-900 rounded-xl shadow-inner"
        style={{ 
          gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
        }}
      >
        {grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const { bg, border } = getCellStyle(rowIndex, colIndex, cell);

            return (
              <motion.div
                key={`${rowIndex}-${colIndex}`}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ 
                  delay: (rowIndex * cols + colIndex) * 0.015,
                  type: "spring",
                  stiffness: 300,
                  damping: 20
                }}
                className={cn(
                  'flex items-center justify-center border-2 rounded-md transition-all duration-200 shadow-sm',
                  bg,
                  border
                )}
                style={{ width: cellSize, height: cellSize }}
              >
                {renderCellContent(rowIndex, colIndex, cell)}
              </motion.div>
            );
          })
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs justify-center">
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
          <div className="w-3 h-3 rounded-sm bg-emerald-500 border border-emerald-600" />
          <span className="font-medium">Start</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
          <div className="w-3 h-3 rounded-sm bg-amber-500 border border-amber-600" />
          <span className="font-medium">Target</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
          <div className="w-3 h-3 rounded-sm bg-slate-600 border border-slate-700" />
          <span className="font-medium">Obstacle</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
          <div className="w-3 h-3 rounded-sm bg-cyan-400 border border-cyan-500" />
          <span className="font-medium">Path</span>
        </div>
      </div>

      {/* Animation Progress */}
      {path.length > 0 && (
        <div className="text-sm font-medium text-muted-foreground bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
          {isAnimatingState ? (
            <span className="flex items-center gap-2">
              <motion.span
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                🚶
              </motion.span>
              Step {Math.min(animatedPathIndex + 1, path.length)} of {path.length}
            </span>
          ) : (
            <span className="flex items-center gap-1">
              ✅ Path complete: <span className="text-cyan-600 font-bold">{path.length - 1}</span> steps
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [inputJson, setInputJson] = useState(JSON.stringify(DEFAULT_INPUT, null, 2));
  const [output, setOutput] = useState<PathfindingOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [parsedInput, setParsedInput] = useState<{
    grid: number[][];
    start: [number, number];
    targets: [number, number][];
  }>(DEFAULT_INPUT);

  const handleRunPathfinding = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setOutput(null);

    try {
      const input = JSON.parse(inputJson);
      setParsedInput(input);

      const response = await fetch('/api/routemaster', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: inputJson,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Pathfinding failed');
      }

      setOutput(data);
      setAnimationKey(prev => prev + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON input');
    } finally {
      setIsLoading(false);
    }
  }, [inputJson]);

  const handleCopyOutput = useCallback(async () => {
    if (output) {
      await navigator.clipboard.writeText(JSON.stringify(output, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [output]);

  const handleDownloadOutput = useCallback(() => {
    if (output) {
      const blob = new Blob([JSON.stringify(output, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'routemaster-output.json';
      a.click();
      URL.revokeObjectURL(url);
    }
  }, [output]);

  const handleReset = useCallback(() => {
    setInputJson(JSON.stringify(DEFAULT_INPUT, null, 2));
    setParsedInput(DEFAULT_INPUT);
    setOutput(null);
    setError(null);
    setAnimationKey(0);
  }, []);

  const handleReplay = useCallback(() => {
    if (output) {
      setAnimationKey(prev => prev + 1);
    }
  }, [output]);

  // Update parsed input when JSON changes (for live preview)
  useEffect(() => {
    try {
      const parsed = JSON.parse(inputJson);
      if (parsed.grid && parsed.start && parsed.targets) {
        setParsedInput(parsed);
      }
    } catch {
      // Invalid JSON, keep previous parsed input
    }
  }, [inputJson]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-white/90 dark:bg-slate-950/90 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-cyan-500 to-emerald-500 rounded-xl shadow-lg shadow-cyan-500/25">
                <Route className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-600 to-emerald-600 bg-clip-text text-transparent">
                  RouteMaster
                </h1>
                <p className="text-xs text-muted-foreground">Warehouse Order Picker System</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1 bg-cyan-50 dark:bg-cyan-950 border-cyan-200 dark:border-cyan-800">
                <Zap className="w-3 h-3 text-cyan-600" />
                BFS Algorithm
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Panel - Input */}
          <div className="space-y-4">
            {/* JSON Input */}
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <MapPin className="w-4 h-4" />
                  Warehouse Configuration
                </CardTitle>
                <CardDescription className="text-xs">
                  Grid: 0=walkable, 1=obstacle, 2=target
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="json-input" className="text-xs font-medium">JSON Input</Label>
                  <Textarea
                    id="json-input"
                    value={inputJson}
                    onChange={(e) => setInputJson(e.target.value)}
                    placeholder='{"grid": [[0,0,1], [1,0,1]], "start": [0,0], "targets": [[1,1]]}'
                    className="font-mono text-xs min-h-[280px] resize-none bg-slate-50 dark:bg-slate-900"
                  />
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={handleRunPathfinding} 
                    disabled={isLoading}
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-600 hover:to-emerald-600 shadow-md shadow-cyan-500/25"
                  >
                    {isLoading ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="mr-2"
                      >
                        ⟳
                      </motion.div>
                    ) : (
                      <Play className="w-4 h-4 mr-2" />
                    )}
                    Calculate Path
                  </Button>
                  <Button variant="outline" onClick={handleReset} title="Reset to default">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={handleReplay} 
                    disabled={!output}
                    title="Replay animation"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Replay
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Output */}
          <div className="space-y-4">
            {/* Error Display */}
            {error && (
              <Alert variant="destructive" className="shadow-sm">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Grid Visualization */}
            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Target className="w-4 h-4" />
                  Grid Visualization
                </CardTitle>
                <CardDescription className="text-xs">
                  {output ? 'Animated path showing optimal route' : 'Live preview of warehouse layout'}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <GridVisualizer
                  grid={parsedInput.grid}
                  path={output?.path || []}
                  start={parsedInput.start}
                  targets={parsedInput.targets}
                  animationKey={animationKey}
                />
              </CardContent>
            </Card>

            {/* Results Stats */}
            {output && (
              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Clock className="w-4 h-4" />
                    Calculation Results
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-3">
                    <div className="text-center p-3 bg-gradient-to-br from-cyan-50 to-cyan-100 dark:from-cyan-950 dark:to-cyan-900 rounded-lg border border-cyan-200 dark:border-cyan-800">
                      <div className="text-2xl font-bold text-cyan-600">{output.total_steps}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Steps</div>
                    </div>
                    <div className="text-center p-3 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900 rounded-lg border border-emerald-200 dark:border-emerald-800">
                      <div className="text-2xl font-bold text-emerald-600">{output.path.length}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Path Len</div>
                    </div>
                    <div className={cn(
                      "text-center p-3 rounded-lg border",
                      output.target_reached 
                        ? "bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900 border-emerald-200 dark:border-emerald-800"
                        : "bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900 border-red-200 dark:border-red-800"
                    )}>
                      <div className={cn(
                        "text-2xl font-bold",
                        output.target_reached ? "text-emerald-600" : "text-red-500"
                      )}>
                        {output.target_reached ? "✓" : "✗"}
                      </div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Reached</div>
                    </div>
                    <div className="text-center p-3 bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950 dark:to-amber-900 rounded-lg border border-amber-200 dark:border-amber-800">
                      <div className="text-2xl font-bold text-amber-600">{output.execution_time_ms}<span className="text-sm">ms</span></div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Time</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* JSON Output */}
            {output && (
              <Card className="shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Output JSON</CardTitle>
                    <div className="flex gap-1.5">
                      <Button variant="outline" size="sm" onClick={handleCopyOutput} className="h-7 text-xs">
                        {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                        {copied ? 'Copied!' : 'Copy'}
                      </Button>
                      <Button variant="outline" size="sm" onClick={handleDownloadOutput} className="h-7 text-xs">
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="formatted">
                    <TabsList className="mb-2 h-8">
                      <TabsTrigger value="formatted" className="text-xs">Formatted</TabsTrigger>
                      <TabsTrigger value="raw" className="text-xs">Raw</TabsTrigger>
                    </TabsList>
                    <TabsContent value="formatted" className="mt-0">
                      <div className="bg-slate-900 text-slate-100 p-3 rounded-lg overflow-auto max-h-48 text-xs font-mono">
                        <pre>{JSON.stringify(output, null, 2)}</pre>
                      </div>
                    </TabsContent>
                    <TabsContent value="raw" className="mt-0">
                      <div className="bg-slate-900 text-slate-100 p-3 rounded-lg overflow-auto max-h-48 text-xs font-mono break-all">
                        <pre>{JSON.stringify(output)}</pre>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm mt-auto">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-semibold">HACKARENA 2026</span>
              <span>•</span>
              <span>RouteMaster Order Picker</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                BFS Queue-Based
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                TSP Optimization
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
