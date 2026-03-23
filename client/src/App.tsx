import { useState, useRef, useEffect, useCallback } from 'react';
import { createGame, nextGeneration, stopGame } from './api';
import Grid from './components/Grid';
import Controls from './components/Controls';

type GameState = 'idle' | 'running' | 'paused';

const GRID_SIZE = 20;
const TICK_MS = 500;

function createEmptyGrid(): number[][] {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0) as number[]);
}

export default function App() {
  const [grid, setGrid] = useState<number[][]>(createEmptyGrid);
  const [gameState, setGameState] = useState<GameState>('idle');
  const [hasStarted, setHasStarted] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [generation, setGeneration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  // Keep sessionId ref in sync
  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  const clearTicker = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Simulation loop
  useEffect(() => {
    if (gameState === 'running' && sessionIdRef.current) {
      clearTicker();
      const ticker = setInterval(async () => {
        const currentSessionId = sessionIdRef.current;
        if (!currentSessionId) return;
        try {
          const response = await nextGeneration(currentSessionId);
          if (sessionIdRef.current !== currentSessionId) return;
          setGrid(response.grid);
          setGeneration(response.generation);
        } catch (fetchError) {
          if (sessionIdRef.current !== currentSessionId) return;
          setError(fetchError instanceof Error ? fetchError.message : 'Failed to fetch next generation');
          setGameState('paused');
        }
      }, TICK_MS);
      intervalRef.current = ticker;
    } else {
      clearTicker();
    }
    return clearTicker;
  }, [gameState, clearTicker]);

  const handlePlay = async () => {
    if (gameState === 'running') return;
    setError(null);

    if (!hasStarted) {
      try {
        const response = await createGame(grid);
        setSessionId(response.sessionId);
        sessionIdRef.current = response.sessionId;
        setGrid(response.grid);
        setGeneration(response.generation);
        setHasStarted(true);
        setGameState('running');
      } catch (createError) {
        setError(createError instanceof Error ? createError.message : 'Failed to create game');
      }
    } else {
      // Resume from paused
      setGameState('running');
    }
  };

  const handlePause = () => {
    if (gameState !== 'running') return;
    setGameState('paused');
  };

  const handleStop = async () => {
    if (!hasStarted) return;
    clearTicker();

    if (sessionIdRef.current) {
      try {
        await stopGame(sessionIdRef.current);
      } catch {
        // Ignore stop errors — session may already be gone
      }
    }

    setSessionId(null);
    sessionIdRef.current = null;
    setGrid(createEmptyGrid());
    setGameState('idle');
    setHasStarted(false);
    setGeneration(0);
    setError(null);
  };

  const toggleCell = (row: number, col: number) => {
    if (hasStarted) return;
    setGrid((previousGrid) =>
      previousGrid.map((currentRow, rowIndex) =>
        rowIndex === row
          ? currentRow.map((cellValue, colIndex) => (colIndex === col ? (cellValue ? 0 : 1) : cellValue))
          : currentRow
      )
    );
  };

  return (
    <div className="app">
      <h1>Conway's Game of Life</h1>
      {error && <div className="error">{error}</div>}
      <div className="info">Generation: {generation}</div>
      <Controls
        gameState={gameState}
        hasStarted={hasStarted}
        onPlay={handlePlay}
        onPause={handlePause}
        onStop={handleStop}
      />
      <Grid grid={grid} onCellToggle={toggleCell} disabled={hasStarted} />
    </div>
  );
}
