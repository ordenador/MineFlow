import React, { useState, useEffect, useCallback } from 'react';
import { CellData, GameStatus, DIFFICULTIES, Difficulty } from './types';
import { generateBoard, revealCells, revealAllMines, checkWin, cloneBoard, placeMines } from './utils/gameLogic';
import Cell from './components/Cell';
import GameHeader from './components/GameHeader';

const App: React.FC = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>(DIFFICULTIES[0]);
  const [board, setBoard] = useState<CellData[][]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.Idle);
  const [flagCount, setFlagCount] = useState(0);

  // Initialize Game (Create empty grid)
  const startNewGame = useCallback(() => {
    const newBoard = generateBoard(difficulty.rows, difficulty.cols);
    setBoard(newBoard);
    setGameStatus(GameStatus.Idle);
    setFlagCount(0);
  }, [difficulty]);

  // Initial load
  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const handleCellClick = (row: number, col: number, isShiftKey: boolean) => {
    if (gameStatus === GameStatus.Won || gameStatus === GameStatus.Lost) return;

    let currentBoard = board;

    // SHIFT + CLICK Logic (Flagging)
    if (isShiftKey) {
      if (currentBoard[row][col].isRevealed) return; // Cannot flag revealed cells
      toggleFlag(row, col);
      return;
    }

    // Normal Click Logic (Reveal)
    if (currentBoard[row][col].isFlagged) return; // Protected by flag

    // Handle First Click: Place mines NOW to ensure first click is safe
    if (gameStatus === GameStatus.Idle) {
      currentBoard = placeMines(currentBoard, difficulty.mines, row, col);
      setBoard(currentBoard); // Update state with the populated board
      setGameStatus(GameStatus.Playing);
    }

    const currentCell = currentBoard[row][col];

    if (currentCell.isMine) {
      // Game Over
      const revealedBoard = revealAllMines(currentBoard);
      revealedBoard[row][col].isMine = true; // Ensure this specific mine is triggered (visually)
      setBoard(revealedBoard);
      setGameStatus(GameStatus.Lost);
    } else {
      // Reveal Safe Cell
      const newBoard = revealCells(currentBoard, row, col);
      setBoard(newBoard);
      
      if (checkWin(newBoard)) {
        setGameStatus(GameStatus.Won);
      }
    }
  };

  const toggleFlag = (row: number, col: number) => {
    if (gameStatus === GameStatus.Won || gameStatus === GameStatus.Lost) return;
    
    const newBoard = cloneBoard(board);
    const cell = newBoard[row][col];

    if (!cell.isRevealed) {
      if (cell.isFlagged) {
        cell.isFlagged = false;
        setFlagCount(prev => prev - 1);
      } else {
        cell.isFlagged = true;
        setFlagCount(prev => prev + 1);
      }
      setBoard(newBoard);
    }
  };

  const handleRightClick = (e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault(); // Stop context menu
    // We don't start the game on right click (placing flag), 
    // but if we wanted to, we could. Standard behavior is game starts on reveal.
    toggleFlag(row, col);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-slate-900 p-4 font-sans select-none">
      
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-2">
          MineSweeper Pro
        </h1>
        <p className="text-slate-400 text-sm">
          <span className="font-bold text-white bg-slate-800 px-2 py-0.5 rounded border border-slate-700">Shift + Click</span> to toggle flag
        </p>
      </div>

      <div className="w-full max-w-4xl flex flex-col items-center gap-6">
        
        {/* Controls / Difficulty Selector */}
        <div className="flex gap-2">
            {DIFFICULTIES.map((diff) => (
                <button
                    key={diff.name}
                    onClick={() => setDifficulty(diff)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                        difficulty.name === diff.name 
                        ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-500/30' 
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-white'
                    }`}
                >
                    {diff.name}
                </button>
            ))}
        </div>

        {/* Game Container */}
        <div className="bg-slate-800 p-2 rounded-xl shadow-2xl border border-slate-700 inline-block">
            
            <GameHeader 
                gameStatus={gameStatus} 
                mineCount={difficulty.mines} 
                flagCount={flagCount}
                onReset={startNewGame}
            />

            <div className="p-4 bg-slate-900 rounded-b-lg overflow-auto no-context-menu">
                <div 
                    className="grid gap-1 mx-auto"
                    style={{ 
                        gridTemplateColumns: `repeat(${difficulty.cols}, min-content)` 
                    }}
                >
                    {board.map((row, rIndex) => (
                        row.map((cell, cIndex) => (
                            <Cell 
                                key={`${rIndex}-${cIndex}`}
                                data={cell}
                                onClick={handleCellClick}
                                onRightClick={handleRightClick}
                            />
                        ))
                    ))}
                </div>
            </div>
        </div>

        {/* Status Message */}
        <div className="h-8">
            {gameStatus === GameStatus.Won && (
                <div className="text-green-400 font-bold text-xl animate-bounce">
                    🎉 You Won! Congratulations!
                </div>
            )}
            {gameStatus === GameStatus.Lost && (
                <div className="text-red-400 font-bold text-xl">
                    💥 BOOM! Game Over.
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default App;
