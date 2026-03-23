export const ROWS = 20;
export const COLS = 20;

export function createEmptyGrid(): number[][] {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
}

export function countNeighbors(grid: number[][], row: number, col: number): number {
  let count = 0;
  for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
    for (let colOffset = -1; colOffset <= 1; colOffset++) {
      if (rowOffset === 0 && colOffset === 0) continue;
      const neighborRow = row + rowOffset;
      const neighborCol = col + colOffset;
      if (neighborRow >= 0 && neighborRow < ROWS && neighborCol >= 0 && neighborCol < COLS) {
        count += grid[neighborRow][neighborCol];
      }
    }
  }
  return count;
}

export function nextGeneration(grid: number[][]): number[][] {
  const newGrid = createEmptyGrid();
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const neighbors = countNeighbors(grid, row, col);
      if (grid[row][col] === 1) {
        newGrid[row][col] = neighbors === 2 || neighbors === 3 ? 1 : 0;
      } else {
        newGrid[row][col] = neighbors === 3 ? 1 : 0;
      }
    }
  }
  return newGrid;
}

export function validateGrid(grid: unknown): grid is number[][] {
  if (!Array.isArray(grid)) return false;
  if (grid.length !== ROWS) return false;
  for (const row of grid) {
    if (!Array.isArray(row)) return false;
    if (row.length !== COLS) return false;
    for (const cell of row) {
      if (cell !== 0 && cell !== 1) return false;
    }
  }
  return true;
}
