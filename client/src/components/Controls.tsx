interface ControlsProps {
  gameState: 'idle' | 'running' | 'paused';
  hasStarted: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
}

export default function Controls({
  gameState,
  hasStarted,
  onPlay,
  onPause,
  onStop,
}: ControlsProps) {
  return (
    <div className="controls">
      <button onClick={onPlay} disabled={gameState === 'running'}>
        {hasStarted ? 'Resume' : 'Play'}
      </button>
      <button onClick={onPause} disabled={gameState !== 'running'}>
        Pause
      </button>
      <button onClick={onStop} disabled={!hasStarted}>
        Stop
      </button>
    </div>
  );
}
