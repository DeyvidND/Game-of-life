interface GridProps {
  grid: number[][];
  onCellToggle: (row: number, col: number) => void;
  disabled: boolean;
}

export default function Grid({ grid, onCellToggle, disabled }: GridProps) {
  const handleKeyDown = (rowIndex: number, colIndex: number, event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!disabled) onCellToggle(rowIndex, colIndex);
    }
  };

  return (
    <div className={`grid ${disabled ? 'grid-disabled' : ''}`}>
      {grid.map((row, rowIndex) =>
        row.map((cell, colIndex) => (
          <div
            key={`${rowIndex}-${colIndex}`}
            className={`cell ${cell ? 'alive' : 'dead'}`}
            onClick={() => !disabled && onCellToggle(rowIndex, colIndex)}
            onKeyDown={(event) => handleKeyDown(rowIndex, colIndex, event)}
            role="button"
            aria-label={`Cell ${rowIndex},${colIndex} ${cell ? 'alive' : 'dead'}`}
            tabIndex={disabled ? -1 : 0}
          />
        ))
      )}
    </div>
  );
}
