// Shared synthetic example for the overview diagram and the detailed walkthrough.
export const axis = (row: number, col: number) =>
  (row === 8 && col >= 1 && col <= 10) || (col === 1 && row >= 1 && row <= 8);
export const candidate = (row: number, col: number) =>
  axis(row, col) || (row === 2 && col === 8) || (row === 4 && col === 10);

const series = [[7,3], [6,4], [6,5], [5,6], [4,7], [3,8], [2,9]];
export const plotted = (row: number, col: number) => series.some(([r,c]) => r === row && c === col);

export const rowCounts = Array.from({length: 10}, (_,r) =>
  Array.from({length: 12}, (_,c) => candidate(r,c)).filter(Boolean).length);
export const colCounts = Array.from({length: 12}, (_,c) =>
  Array.from({length: 10}, (_,r) => candidate(r,c)).filter(Boolean).length);
