import { describe, it, expect } from 'vitest';
import {
  ROWS,
  COLS,
  createEmptyGrid,
  countNeighbors,
  nextGeneration,
  validateGrid,
} from '../game';

describe('createEmptyGrid', () => {
  it('returns a 20x20 grid of zeros', () => {
    const grid = createEmptyGrid();
    expect(grid.length).toBe(ROWS);
    for (const row of grid) {
      expect(row.length).toBe(COLS);
      for (const cell of row) {
        expect(cell).toBe(0);
      }
    }
  });
});

describe('countNeighbors', () => {
  it('returns 0 for an empty grid', () => {
    const grid = createEmptyGrid();
    expect(countNeighbors(grid, 10, 10)).toBe(0);
  });

  it('counts neighbors correctly in the middle', () => {
    const grid = createEmptyGrid();
    grid[4][5] = 1;
    grid[5][4] = 1;
    grid[6][5] = 1;
    expect(countNeighbors(grid, 5, 5)).toBe(3);
  });

  it('handles top-left corner (0,0)', () => {
    const grid = createEmptyGrid();
    grid[0][1] = 1;
    grid[1][0] = 1;
    grid[1][1] = 1;
    expect(countNeighbors(grid, 0, 0)).toBe(3);
  });

  it('handles top-right corner (0,19)', () => {
    const grid = createEmptyGrid();
    grid[0][18] = 1;
    grid[1][18] = 1;
    grid[1][19] = 1;
    expect(countNeighbors(grid, 0, 19)).toBe(3);
  });

  it('handles bottom-right corner (19,19)', () => {
    const grid = createEmptyGrid();
    grid[18][18] = 1;
    grid[18][19] = 1;
    grid[19][18] = 1;
    expect(countNeighbors(grid, 19, 19)).toBe(3);
  });
});

describe('nextGeneration — Conway rules', () => {
  it('underpopulation: live cell with 0 neighbors dies', () => {
    const grid = createEmptyGrid();
    grid[5][5] = 1;
    const next = nextGeneration(grid);
    expect(next[5][5]).toBe(0);
  });

  it('underpopulation: live cell with 1 neighbor dies', () => {
    const grid = createEmptyGrid();
    grid[5][5] = 1;
    grid[5][6] = 1;
    const next = nextGeneration(grid);
    expect(next[5][5]).toBe(0);
  });

  it('survival: live cell with 2 neighbors survives', () => {
    const grid = createEmptyGrid();
    // Horizontal blinker at row 5, cols 4-6
    grid[5][4] = 1;
    grid[5][5] = 1;
    grid[5][6] = 1;
    const next = nextGeneration(grid);
    // Center cell has 2 neighbors → survives
    expect(next[5][5]).toBe(1);
  });

  it('survival: live cell with 3 neighbors survives', () => {
    const grid = createEmptyGrid();
    grid[5][5] = 1;
    grid[4][5] = 1;
    grid[5][4] = 1;
    grid[4][4] = 1;
    const next = nextGeneration(grid);
    // (5,5) has neighbors at (4,4), (4,5), (5,4) = 3 → survives
    expect(next[5][5]).toBe(1);
  });

  it('overcrowding: live cell with 4+ neighbors dies', () => {
    const grid = createEmptyGrid();
    grid[5][5] = 1;
    grid[4][4] = 1;
    grid[4][5] = 1;
    grid[4][6] = 1;
    grid[5][4] = 1;
    const next = nextGeneration(grid);
    // (5,5) has 4 neighbors → dies
    expect(next[5][5]).toBe(0);
  });

  it('reproduction: dead cell with exactly 3 neighbors becomes alive', () => {
    const grid = createEmptyGrid();
    grid[4][5] = 1;
    grid[5][4] = 1;
    grid[5][6] = 1;
    const next = nextGeneration(grid);
    // (5,5) is dead, has 3 neighbors → alive
    expect(next[5][5]).toBe(1);
  });

  it('dead cell with exactly 2 neighbors stays dead', () => {
    const grid = createEmptyGrid();
    grid[4][5] = 1;
    grid[5][4] = 1;
    // (5,5) is dead, has 2 neighbors → stays dead
    const next = nextGeneration(grid);
    expect(next[5][5]).toBe(0);
  });

  it('dead cell with 4 neighbors stays dead', () => {
    const grid = createEmptyGrid();
    grid[4][5] = 1;
    grid[5][4] = 1;
    grid[5][6] = 1;
    grid[6][5] = 1;
    const next = nextGeneration(grid);
    // (5,5) is dead, has 4 neighbors → stays dead
    expect(next[5][5]).toBe(0);
  });

  it('overcrowding: live cell with 5 neighbors dies', () => {
    const grid = createEmptyGrid();
    grid[5][5] = 1;
    grid[4][4] = 1;
    grid[4][5] = 1;
    grid[4][6] = 1;
    grid[5][4] = 1;
    grid[5][6] = 1;
    const next = nextGeneration(grid);
    expect(next[5][5]).toBe(0);
  });
});

describe('nextGeneration — patterns', () => {
  it('empty grid stays empty', () => {
    const grid = createEmptyGrid();
    const next = nextGeneration(grid);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        expect(next[r][c]).toBe(0);
      }
    }
  });

  it('block still life: 2x2 block stays unchanged', () => {
    const grid = createEmptyGrid();
    grid[1][1] = 1;
    grid[1][2] = 1;
    grid[2][1] = 1;
    grid[2][2] = 1;
    const next = nextGeneration(grid);
    expect(next[1][1]).toBe(1);
    expect(next[1][2]).toBe(1);
    expect(next[2][1]).toBe(1);
    expect(next[2][2]).toBe(1);
    // Surrounding cells remain dead
    expect(next[0][0]).toBe(0);
    expect(next[0][1]).toBe(0);
    expect(next[0][2]).toBe(0);
    expect(next[3][1]).toBe(0);
  });

  it('blinker oscillator: horizontal → vertical → horizontal', () => {
    const grid = createEmptyGrid();
    // Horizontal blinker at row 1, cols 0-2
    grid[1][0] = 1;
    grid[1][1] = 1;
    grid[1][2] = 1;

    // Gen 1: should become vertical
    const gen1 = nextGeneration(grid);
    expect(gen1[0][1]).toBe(1);
    expect(gen1[1][1]).toBe(1);
    expect(gen1[2][1]).toBe(1);
    expect(gen1[1][0]).toBe(0);
    expect(gen1[1][2]).toBe(0);

    // Gen 2: back to horizontal
    const gen2 = nextGeneration(gen1);
    expect(gen2[1][0]).toBe(1);
    expect(gen2[1][1]).toBe(1);
    expect(gen2[1][2]).toBe(1);
    expect(gen2[0][1]).toBe(0);
    expect(gen2[2][1]).toBe(0);
  });

  it('glider: progresses correctly over 4 generations', () => {
    // Standard glider facing down-right
    const grid = createEmptyGrid();
    grid[0][1] = 1;
    grid[1][2] = 1;
    grid[2][0] = 1;
    grid[2][1] = 1;
    grid[2][2] = 1;

    const gen1 = nextGeneration(grid);
    expect(gen1[1][0]).toBe(1);
    expect(gen1[1][2]).toBe(1);
    expect(gen1[2][1]).toBe(1);
    expect(gen1[2][2]).toBe(1);
    expect(gen1[3][1]).toBe(1);

    const gen2 = nextGeneration(gen1);
    expect(gen2[1][2]).toBe(1);
    expect(gen2[2][0]).toBe(1);
    expect(gen2[2][2]).toBe(1);
    expect(gen2[3][1]).toBe(1);
    expect(gen2[3][2]).toBe(1);

    const gen3 = nextGeneration(gen2);
    expect(gen3[1][1]).toBe(1);
    expect(gen3[2][2]).toBe(1);
    expect(gen3[2][3]).toBe(1);
    expect(gen3[3][1]).toBe(1);
    expect(gen3[3][2]).toBe(1);

    const gen4 = nextGeneration(gen3);
    expect(gen4[1][2]).toBe(1);
    expect(gen4[2][3]).toBe(1);
    expect(gen4[3][1]).toBe(1);
    expect(gen4[3][2]).toBe(1);
    expect(gen4[3][3]).toBe(1);
  });

  it('does not mutate the original grid', () => {
    const grid = createEmptyGrid();
    grid[1][0] = 1;
    grid[1][1] = 1;
    grid[1][2] = 1;
    const copy = grid.map(row => [...row]);
    nextGeneration(grid);
    expect(grid).toEqual(copy);
  });
});

describe('validateGrid', () => {
  it('rejects non-array', () => {
    expect(validateGrid('not an array')).toBe(false);
    expect(validateGrid(42)).toBe(false);
    expect(validateGrid(null)).toBe(false);
    expect(validateGrid(undefined)).toBe(false);
  });

  it('rejects wrong row count', () => {
    const grid = Array.from({ length: 19 }, () => Array(20).fill(0));
    expect(validateGrid(grid)).toBe(false);
  });

  it('rejects wrong col count', () => {
    const grid = Array.from({ length: 20 }, () => Array(19).fill(0));
    expect(validateGrid(grid)).toBe(false);
  });

  it('rejects non-0/1 values', () => {
    const grid = createEmptyGrid();
    grid[0][0] = 2;
    expect(validateGrid(grid)).toBe(false);
  });

  it('rejects non-integer values', () => {
    const grid = createEmptyGrid();
    grid[0][0] = 0.5;
    expect(validateGrid(grid)).toBe(false);
  });

  it('rejects negative values', () => {
    const grid = createEmptyGrid();
    grid[0][0] = -1;
    expect(validateGrid(grid)).toBe(false);
  });

  it('rejects string values in cells', () => {
    const grid = createEmptyGrid() as unknown[][];
    grid[0][0] = 'alive';
    expect(validateGrid(grid)).toBe(false);
  });

  it('rejects rows that are not arrays', () => {
    const grid: unknown[] = Array.from({ length: 20 }, () => Array(20).fill(0));
    grid[5] = 'not an array';
    expect(validateGrid(grid)).toBe(false);
  });

  it('accepts a valid empty grid', () => {
    expect(validateGrid(createEmptyGrid())).toBe(true);
  });

  it('accepts a valid grid with live cells', () => {
    const grid = createEmptyGrid();
    grid[0][0] = 1;
    grid[19][19] = 1;
    grid[10][10] = 1;
    expect(validateGrid(grid)).toBe(true);
  });
});
