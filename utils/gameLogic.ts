import { CellData } from '../types';

// Directions for neighbor checking (Top, TR, Right, BR, Bottom, BL, Left, TL)
const DIRECTIONS = [
  [-1, 0], [-1, 1], [0, 1], [1, 1],
  [1, 0], [1, -1], [0, -1], [-1, -1]
];

// Creates an empty board structure without mines
export const generateBoard = (rows: number, cols: number): CellData[][] => {
  let board: CellData[][] = [];

  for (let r = 0; r < rows; r++) {
    board[r] = [];
    for (let c = 0; c < cols; c++) {
      board[r][c] = {
        row: r,
        col: c,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        neighborMines: 0,
      };
    }
  }
  return board;
};

// Places mines ensuring the first click (safeRow, safeCol) and its neighbors are safe
export const placeMines = (
  initialBoard: CellData[][], 
  mines: number, 
  safeRow: number, 
  safeCol: number
): CellData[][] => {
  const board = cloneBoard(initialBoard);
  const rows = board.length;
  const cols = board[0].length;
  
  let minesPlaced = 0;

  // Define safe zone: the clicked cell AND its neighbors (to ensure a 0 value opening)
  const isSafeZone = (r: number, c: number) => {
    if (r === safeRow && c === safeCol) return true;
    return DIRECTIONS.some(([dr, dc]) => r === safeRow + dr && c === safeCol + dc);
  };

  // If board is too small for the requested mines + safe zone, we might loop forever.
  // In standard difficulties this is fine. For custom/extreme cases, logic might need relaxation.
  // We assume standard constraints here.

  while (minesPlaced < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);

    // Skip if it's the safe zone or already a mine
    if (isSafeZone(r, c) || board[r][c].isMine) {
      continue;
    }

    board[r][c].isMine = true;
    minesPlaced++;
  }

  // Calculate neighbor counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!board[r][c].isMine) {
        let count = 0;
        DIRECTIONS.forEach(([dr, dc]) => {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].isMine) {
            count++;
          }
        });
        board[r][c].neighborMines = count;
      }
    }
  }

  return board;
};

// Returns a deep copy of the board to ensure immutability in React state
export const cloneBoard = (board: CellData[][]): CellData[][] => {
  return board.map(row => row.map(cell => ({ ...cell })));
};

// Recursive flood fill to reveal empty areas
export const revealCells = (board: CellData[][], row: number, col: number): CellData[][] => {
  const newBoard = cloneBoard(board);
  const stack = [[row, col]];
  const rows = newBoard.length;
  const cols = newBoard[0].length;

  while (stack.length > 0) {
    const [currRow, currCol] = stack.pop()!;
    const cell = newBoard[currRow][currCol];

    // Skip if already processed, flagged, or is a mine
    if (cell.isRevealed || cell.isFlagged || cell.isMine) continue;

    cell.isRevealed = true;

    // If it's an empty cell (no neighbor mines), expand to neighbors
    if (cell.neighborMines === 0) {
      DIRECTIONS.forEach(([dr, dc]) => {
        const nr = currRow + dr;
        const nc = currCol + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          if (!newBoard[nr][nc].isRevealed && !newBoard[nr][nc].isFlagged) {
            stack.push([nr, nc]);
          }
        }
      });
    }
  }

  return newBoard;
};

export const revealAllMines = (board: CellData[][]): CellData[][] => {
  const newBoard = cloneBoard(board);
  newBoard.forEach(row => {
    row.forEach(cell => {
      if (cell.isMine) {
        cell.isRevealed = true;
      }
    });
  });
  return newBoard;
};

export const checkWin = (board: CellData[][]): boolean => {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[0].length; c++) {
      const cell = board[r][c];
      // If a non-mine cell is NOT revealed, game not won yet
      if (!cell.isMine && !cell.isRevealed) {
        return false;
      }
    }
  }
  return true;
};
