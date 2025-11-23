import React, { useEffect, useState } from 'react';
import { Smile, Frown, Meh, Clock, Flag } from 'lucide-react';
import { GameStatus } from '../types';

interface GameHeaderProps {
  gameStatus: GameStatus;
  mineCount: number;
  flagCount: number;
  onReset: () => void;
}

const GameHeader: React.FC<GameHeaderProps> = ({ gameStatus, mineCount, flagCount, onReset }) => {
  const [time, setTime] = useState(0);

  useEffect(() => {
    let interval: number;
    if (gameStatus === GameStatus.Playing) {
      interval = window.setInterval(() => {
        setTime((prev) => Math.min(prev + 1, 999));
      }, 1000);
    } else if (gameStatus === GameStatus.Idle) {
      setTime(0);
    }
    // If Won or Lost, stop timer (do nothing, it clears on unmount or re-render)
    return () => clearInterval(interval);
  }, [gameStatus]);

  const getSmiley = () => {
    switch (gameStatus) {
      case GameStatus.Won: return <Smile className="w-6 h-6 text-green-500" />;
      case GameStatus.Lost: return <Frown className="w-6 h-6 text-red-500" />;
      default: return <Meh className="w-6 h-6 text-yellow-500" />;
    }
  };

  return (
    <div className="bg-slate-800 p-4 rounded-t-lg border-b-4 border-slate-900 flex justify-between items-center shadow-lg">
      {/* Mine Counter */}
      <div className="bg-slate-950 px-3 py-1 rounded border border-slate-700 flex items-center gap-2 w-24">
        <Flag className="w-4 h-4 text-red-500" />
        <span className="font-mono text-red-500 text-xl tracking-widest">
          {Math.max(0, mineCount - flagCount).toString().padStart(3, '0')}
        </span>
      </div>

      {/* Reset Button */}
      <button 
        onClick={onReset}
        className="w-12 h-12 bg-slate-700 hover:bg-slate-600 rounded shadow-[inset_-2px_-2px_0px_rgba(0,0,0,0.3),inset_2px_2px_0px_rgba(255,255,255,0.1)] active:shadow-inner active:bg-slate-800 flex items-center justify-center transition-all"
        aria-label="Reset Game"
      >
        {getSmiley()}
      </button>

      {/* Timer */}
      <div className="bg-slate-950 px-3 py-1 rounded border border-slate-700 flex items-center gap-2 w-24 justify-end">
        <span className="font-mono text-red-500 text-xl tracking-widest">
          {time.toString().padStart(3, '0')}
        </span>
        <Clock className="w-4 h-4 text-red-500" />
      </div>
    </div>
  );
};

export default GameHeader;