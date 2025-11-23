import React from 'react';
import { CellData } from '../types';
import { Flag, Bomb } from 'lucide-react';

interface CellProps {
  data: CellData;
  onClick: (row: number, col: number, isShiftKey: boolean) => void;
  onRightClick: (e: React.MouseEvent, row: number, col: number) => void;
}

const getNumberColor = (count: number) => {
  switch (count) {
    case 1: return 'text-blue-500';
    case 2: return 'text-green-500';
    case 3: return 'text-red-500';
    case 4: return 'text-purple-500';
    case 5: return 'text-amber-600';
    case 6: return 'text-cyan-600';
    case 7: return 'text-black';
    case 8: return 'text-gray-600';
    default: return 'text-gray-400';
  }
};

const Cell: React.FC<CellProps> = ({ data, onClick, onRightClick }) => {
  const { isRevealed, isFlagged, isMine, neighborMines, row, col } = data;

  const handleClick = (e: React.MouseEvent) => {
    // Pass shiftKey status to parent to handle "Shift+Click to Flag"
    onClick(row, col, e.shiftKey);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    onRightClick(e, row, col);
  };

  // Base styles
  const baseClasses = "w-8 h-8 sm:w-10 sm:h-10 border border-slate-700 flex items-center justify-center cursor-pointer select-none font-bold transition-colors duration-100 text-sm sm:text-base";
  
  // Style when cell is hidden (not revealed)
  const hiddenClasses = "bg-slate-700 hover:bg-slate-600 shadow-[inset_-2px_-2px_0px_rgba(0,0,0,0.3),inset_2px_2px_0px_rgba(255,255,255,0.1)]";
  
  // Style when cell is revealed
  const revealedClasses = "bg-slate-800 shadow-none";
  
  // Style when a mine detonated (only if game over logic applies, handled by isRevealed + isMine usually)
  const mineClasses = "bg-red-500/20";

  let cellContent = null;
  let currentClass = baseClasses;

  if (isRevealed) {
    currentClass += ` ${revealedClasses}`;
    if (isMine) {
      currentClass += ` ${mineClasses}`;
      cellContent = <Bomb className="w-5 h-5 text-red-500" />;
    } else if (neighborMines > 0) {
      cellContent = (
        <span className={getNumberColor(neighborMines)}>
          {neighborMines}
        </span>
      );
    }
  } else {
    currentClass += ` ${hiddenClasses}`;
    if (isFlagged) {
      cellContent = <Flag className="w-4 h-4 text-amber-400 fill-amber-400" />;
    }
  }

  return (
    <div 
      className={currentClass}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
    >
      {cellContent}
    </div>
  );
};

export default React.memo(Cell);