import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import App from '../App';
import { createGame, nextGeneration, stopGame } from '../api';

vi.mock('../api', () => ({
  createGame: vi.fn(),
  nextGeneration: vi.fn(),
  stopGame: vi.fn(),
}));

const mockedCreateGame = createGame as ReturnType<typeof vi.fn>;
const mockedNextGeneration = nextGeneration as ReturnType<typeof vi.fn>;
const mockedStopGame = stopGame as ReturnType<typeof vi.fn>;

function emptyGrid(): number[][] {
  return Array.from({ length: 20 }, () => Array(20).fill(0));
}

function getCells(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll('.cell'));
}

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders 400 cells', () => {
    const { container } = render(<App />);
    const cells = getCells(container);
    expect(cells).toHaveLength(400);
  });

  it('toggles a cell when clicked in idle state', () => {
    render(<App />);
    const cell = screen.getByLabelText('Cell 0,0 dead');
    fireEvent.click(cell);
    expect(cell).toHaveClass('alive');
  });

  it('calls createGame on Play and starts running', async () => {
    mockedCreateGame.mockResolvedValue({
      sessionId: 'test-123',
      grid: emptyGrid(),
      generation: 0,
    });

    render(<App />);
    const playBtn = screen.getByText('Play');

    await act(async () => {
      fireEvent.click(playBtn);
    });

    expect(mockedCreateGame).toHaveBeenCalledTimes(1);
    // Play button should now be disabled (state is running)
    expect(playBtn).toBeDisabled();
  });

  it('disables cell toggle after Play', async () => {
    const grid = emptyGrid();
    mockedCreateGame.mockResolvedValue({
      sessionId: 'test-123',
      grid,
      generation: 0,
    });

    render(<App />);

    await act(async () => {
      fireEvent.click(screen.getByText('Play'));
    });

    const cell = screen.getByLabelText('Cell 0,0 dead');
    fireEvent.click(cell);
    // Cell should remain dead
    expect(cell).toHaveClass('dead');
  });

  it('Pause button is disabled when idle', () => {
    render(<App />);
    expect(screen.getByText('Pause')).toBeDisabled();
  });

  it('Stop button is disabled when not started', () => {
    render(<App />);
    expect(screen.getByText('Stop')).toBeDisabled();
  });

  it('shows Resume after pausing', async () => {
    mockedCreateGame.mockResolvedValue({
      sessionId: 'test-123',
      grid: emptyGrid(),
      generation: 0,
    });

    render(<App />);

    await act(async () => {
      fireEvent.click(screen.getByText('Play'));
    });

    await act(async () => {
      fireEvent.click(screen.getByText('Pause'));
    });

    expect(screen.getByText('Resume')).toBeInTheDocument();
  });

  it('Stop resets the grid and re-enables editing', async () => {
    mockedCreateGame.mockResolvedValue({
      sessionId: 'test-123',
      grid: emptyGrid(),
      generation: 0,
    });
    mockedStopGame.mockResolvedValue(undefined);

    const { container } = render(<App />);

    // Toggle a cell first
    const cellBefore = screen.getByLabelText('Cell 1,1 dead');
    fireEvent.click(cellBefore);
    expect(cellBefore).toHaveClass('alive');

    // Play
    await act(async () => {
      fireEvent.click(screen.getByText('Play'));
    });

    // Stop
    await act(async () => {
      fireEvent.click(screen.getByText('Stop'));
    });

    expect(mockedStopGame).toHaveBeenCalledWith('test-123');
    // Grid should be reset — all cells dead
    const cells = getCells(container);
    cells.forEach((cell: HTMLElement) => {
      expect(cell).toHaveClass('dead');
    });
    // Editing should be re-enabled
    expect(screen.getByText('Play')).toBeInTheDocument();
    expect(screen.getByText('Play')).not.toBeDisabled();
  });

  it('fetches next generation on interval while running', async () => {
    vi.useRealTimers();

    const gen1Grid = emptyGrid();
    gen1Grid[0][0] = 1;

    mockedCreateGame.mockResolvedValue({
      sessionId: 'test-123',
      grid: emptyGrid(),
      generation: 0,
    });
    mockedNextGeneration.mockResolvedValue({
      grid: gen1Grid,
      generation: 1,
    });

    render(<App />);

    await act(async () => {
      fireEvent.click(screen.getByText('Play'));
    });

    await waitFor(() => {
      expect(mockedNextGeneration).toHaveBeenCalledWith('test-123');
    }, { timeout: 2000 });
  });

  it('keeps cell editing disabled while paused', async () => {
    mockedCreateGame.mockResolvedValue({
      sessionId: 'test-123',
      grid: emptyGrid(),
      generation: 0,
    });

    render(<App />);

    // Play
    await act(async () => {
      fireEvent.click(screen.getByText('Play'));
    });

    // Pause
    await act(async () => {
      fireEvent.click(screen.getByText('Pause'));
    });

    // Try to toggle a cell while paused — should remain dead
    const cell = screen.getByLabelText('Cell 3,3 dead');
    fireEvent.click(cell);
    expect(cell).toHaveClass('dead');
  });

  it('Resume from paused restarts the interval', async () => {
    vi.useRealTimers();

    mockedCreateGame.mockResolvedValue({
      sessionId: 'test-456',
      grid: emptyGrid(),
      generation: 0,
    });
    mockedNextGeneration.mockResolvedValue({
      grid: emptyGrid(),
      generation: 1,
    });

    render(<App />);

    // Play
    await act(async () => {
      fireEvent.click(screen.getByText('Play'));
    });

    // Wait for at least one tick
    await waitFor(() => {
      expect(mockedNextGeneration).toHaveBeenCalled();
    }, { timeout: 2000 });

    mockedNextGeneration.mockClear();

    // Pause
    await act(async () => {
      fireEvent.click(screen.getByText('Pause'));
    });

    // Resume
    await act(async () => {
      fireEvent.click(screen.getByText('Resume'));
    });

    await waitFor(() => {
      expect(mockedNextGeneration).toHaveBeenCalledWith('test-456');
    }, { timeout: 2000 });
  });

  it('displays error when createGame fails', async () => {
    mockedCreateGame.mockRejectedValue(new Error('Server error'));

    render(<App />);

    await act(async () => {
      fireEvent.click(screen.getByText('Play'));
    });

    expect(screen.getByText('Server error')).toBeInTheDocument();
  });

  it('displays error and pauses when nextGeneration fails', async () => {
    vi.useRealTimers();

    mockedCreateGame.mockResolvedValue({
      sessionId: 'test-err',
      grid: emptyGrid(),
      generation: 0,
    });
    mockedNextGeneration.mockRejectedValue(new Error('Network failure'));

    render(<App />);

    await act(async () => {
      fireEvent.click(screen.getByText('Play'));
    });

    await waitFor(() => {
      expect(screen.getByText('Network failure')).toBeInTheDocument();
    }, { timeout: 2000 });

    // Should show Resume (paused state)
    expect(screen.getByText('Resume')).toBeInTheDocument();
  });

  it('displays generation counter', async () => {
    mockedCreateGame.mockResolvedValue({
      sessionId: 'test-gen',
      grid: emptyGrid(),
      generation: 0,
    });

    render(<App />);
    expect(screen.getByText('Generation: 0')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByText('Play'));
    });

    expect(screen.getByText('Generation: 0')).toBeInTheDocument();
  });
});
