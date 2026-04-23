import { useState, useCallback, useEffect, useRef } from 'react';
import { useInterval } from '../lib/useInterval';
import { Trophy, RefreshCcw, Pause, Play } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 15 },
  { x: 10, y: 16 },
  { x: 10, y: 17 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  let isOccupied = true;
  while (isOccupied) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    isOccupied = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
  }
  return newFood!;
};

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);

  // Use a ref for direction to avoid conflicting rapid keypresses reversing the snake into itself
  const directionRef = useRef(direction);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  // Initial food generation
  useEffect(() => {
    setFood(generateFood(INITIAL_SNAKE));
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
        if (gameOver) {
          resetGame();
        } else {
          setIsPaused(p => !p);
        }
        return;
      }

      if (isPaused || gameOver) return;

      const { x, y } = directionRef.current;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    },
    [isPaused, gameOver]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setFood(generateFood(INITIAL_SNAKE));
  };

  const gameLoop = () => {
    if (isPaused || gameOver) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y,
      };

      // Border collision
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        handleGameOver();
        return prevSnake;
      }

      // Self collision
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        handleGameOver();
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  };

  const handleGameOver = () => {
    setGameOver(true);
    if (score > highScore) {
      setHighScore(score);
    }
  };

  // Speed increases as score increases
  const speed = Math.max(50, 150 - Math.floor(score / 50) * 10);

  useInterval(gameLoop, isPaused || gameOver ? null : speed);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md font-terminal">
      
      {/* Header / Score Board */}
      <div className="w-full flex justify-between items-center bg-black p-4 border-2 border-fuchsia-500 shadow-[4px_4px_0_theme(colors.fuchsia.800)]">
        <div className="flex flex-col gap-1">
          <span className="text-sm uppercase tracking-widest text-white">SCORE_</span>
          <span className="text-3xl font-pixel text-cyan-400 leading-none">{score.toString().padStart(4, '0')}</span>
        </div>
        
        <div className="flex flex-col items-end gap-1">
          <span className="text-sm uppercase tracking-widest text-white flex items-center gap-2"><Trophy size={14} className="text-fuchsia-500" /> MAX_</span>
          <span className="text-3xl font-pixel text-fuchsia-500 leading-none">{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative w-full aspect-square bg-black border-[4px] border-cyan-400 overflow-hidden shadow-[8px_8px_0_theme(colors.cyan.900)] p-1">
        
        {/* Decorative Grid Lines Base */}
        <div className="absolute inset-0 z-0 opacity-30 pointer-events-none" style={{ backgroundImage: `linear-gradient(to right, #00FFFF 1px, transparent 1px), linear-gradient(to bottom, #00FFFF 1px, transparent 1px)`, backgroundSize: `${100/GRID_SIZE}% ${100/GRID_SIZE}%` }} />

        {/* Grid Cells */}
        <div 
          className="w-full h-full grid relative z-10"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`
          }}
        >
          {/* Render Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className={`${isHead ? 'bg-white' : 'bg-fuchsia-500'} ${isHead ? 'z-10' : 'z-0'}`}
                style={{
                  gridColumnStart: segment.x + 1,
                  gridRowStart: segment.y + 1,
                  boxShadow: isHead ? '0 0 10px white' : 'none',
                  borderRadius: '0px',
                  transform: 'scale(0.9)'
                }}
              />
            );
          })}

          {/* Render Food */}
          <div
            className="bg-cyan-400 z-10 animate-pulse"
            style={{
              gridColumnStart: food.x + 1,
              gridRowStart: food.y + 1,
              boxShadow: '0 0 15px #00FFFF',
              borderRadius: '0px',
              transform: 'scale(0.8)'
            }}
          />
        </div>

        {/* Overlays */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20">
            <h2 
              className="text-2xl md:text-4xl font-pixel text-white mb-4 uppercase glitch-text text-center px-2"
              data-text="SYS_FAILURE"
            >
              SYS_FAILURE
            </h2>
            <p className="text-cyan-400 text-xl mb-8 font-pixel bg-fuchsia-500 border border-black text-black px-2 py-1">ERR_CODE: {score}</p>
            <button 
              onClick={resetGame}
              className="flex items-center gap-3 px-6 py-4 bg-transparent border-2 border-cyan-400 text-cyan-400 font-pixel uppercase tracking-widest text-sm hover:bg-cyan-400 hover:text-black transition-colors"
            >
              <RefreshCcw size={18} /> REBOOT
            </button>
          </div>
        )}

        {isPaused && !gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
            <h2 className="text-3xl font-pixel text-fuchsia-500 mb-8 tracking-widest uppercase animate-pulse">PAUSED</h2>
            <button 
              onClick={() => setIsPaused(false)}
              className="flex items-center gap-3 px-6 py-4 bg-transparent border-2 border-fuchsia-500 text-fuchsia-500 font-pixel uppercase tracking-widest text-sm hover:bg-fuchsia-500 hover:text-black transition-colors"
            >
              <Play size={18} /> INIT_SEQ
            </button>
          </div>
        )}
      </div>

      {/* Controls Hint */}
      <div className="text-cyan-600 bg-cyan-900/20 px-4 py-2 border border-cyan-900 font-pixel text-[10px] uppercase flex flex-col md:flex-row gap-2 md:gap-4 mt-2 tracking-widest text-center shadow-[2px_2px_0_theme(colors.cyan.900)]">
        <span>[W/A/S/D] STEER</span>
        <span className="hidden md:inline">•</span>
        <span>[SPACE] HALT</span>
      </div>
    </div>
  );
}
