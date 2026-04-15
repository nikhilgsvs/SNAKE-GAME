import React, { useState, useEffect, useCallback, useRef } from 'react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 180; // Slower snake

const TRACKS = [
  { id: 1, title: "DATA_STREAM_01", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "DATA_STREAM_02", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "DATA_STREAM_03", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

// --- Helper Functions ---
const generateFood = (snake: {x: number, y: number}[]) => {
  let newFood;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    const onSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (!onSnake) break;
  }
  return newFood;
};

export default function App() {
  // --- Game State ---
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isGameRunning, setIsGameRunning] = useState(false);

  // --- Music Player State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement>(null);

  // --- Game Logic ---
  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameRunning(true);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
      e.preventDefault();
    }

    if (!isGameRunning && !gameOver && e.key === 'Enter') {
      setIsGameRunning(true);
      return;
    }
    if (gameOver && e.key === 'Enter') {
      resetGame();
      return;
    }

    setDirection(prev => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          return prev.y === 1 ? prev : { x: 0, y: -1 };
        case 'ArrowDown':
        case 's':
          return prev.y === -1 ? prev : { x: 0, y: 1 };
        case 'ArrowLeft':
        case 'a':
          return prev.x === 1 ? prev : { x: -1, y: 0 };
        case 'ArrowRight':
        case 'd':
          return prev.x === -1 ? prev : { x: 1, y: 0 };
        default:
          return prev;
      }
    });
  }, [isGameRunning, gameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (!isGameRunning || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = { x: head.x + direction.x, y: head.y + direction.y };

        // Wall collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true);
          setIsGameRunning(false);
          return prevSnake;
        }

        // Self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          setIsGameRunning(false);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameInterval);
  }, [direction, food, isGameRunning, gameOver]);

  // --- Music Player Logic ---
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.log("Audio play prevented:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };
  
  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  return (
    <div className="scanlines static-noise screen-tear h-screen w-full bg-black text-[#0ff] font-mono flex flex-col p-6 border-[12px] border-[#ff00ff] overflow-hidden selection:bg-[#ff00ff] selection:text-black">
      {/* Header */}
      <header className="flex justify-between items-end border-b-4 border-[#0ff] pb-4 mb-6">
        <div>
          <div className="text-[#ff00ff] text-base mb-1 tracking-widest">&gt;&gt; SYSTEM.BOOT_SEQUENCE_COMPLETE</div>
          <h1 className="text-3xl glitch font-bold" data-text="SYNTH_SNAKE.EXE">SYNTH_SNAKE.EXE</h1>
        </div>
        <div className="text-right flex flex-col items-end">
          <div className="text-[#ff00ff] text-lg bg-[#0ff]/10 px-4 py-1 border border-[#ff00ff] mb-2 animate-pulse">
            SYS.STATUS: ONLINE
          </div>
          <div className="text-xl">
            CYCLES: <span className="text-[#ff00ff]">{score.toString().padStart(4, '0')}</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex gap-8 overflow-hidden">
        {/* Sidebar / Audio Subsystem */}
        <aside className="w-80 border-r-4 border-[#0ff] pr-8 flex flex-col">
          <h2 className="text-xl mb-6 text-black bg-[#0ff] px-3 py-1 inline-block">AUDIO_SUBSYSTEM</h2>
          <div className="flex-1 flex flex-col gap-4">
            {TRACKS.map((track, i) => (
              <button
                key={track.id}
                onClick={() => { setCurrentTrackIndex(i); setIsPlaying(true); }}
                className={`text-left p-3 border-2 text-sm transition-all ${
                  currentTrackIndex === i 
                    ? 'border-[#ff00ff] text-[#ff00ff] bg-[#0ff]/10 shadow-[0_0_15px_#ff00ff]' 
                    : 'border-[#0ff] hover:bg-[#0ff] hover:text-black hover:shadow-[0_0_15px_#0ff]'
                }`}
              >
                [{i + 1}] {track.title}
              </button>
            ))}
          </div>
          
          {/* Controls */}
          <div className="border-t-4 border-[#0ff] pt-6 mt-6">
            <div className="text-[#ff00ff] text-base mb-4 text-center">
              {isPlaying ? '>> PLAYING' : '>> PAUSED'}
            </div>
            <div className="flex justify-between items-center mb-6 text-xl">
              <button onClick={prevTrack} className="hover:text-[#ff00ff] hover:scale-110 transition-transform">[&lt;&lt;]</button>
              <button onClick={togglePlay} className="hover:text-[#ff00ff] hover:scale-110 transition-transform text-2xl text-[#ff00ff]">
                {isPlaying ? '[ || ]' : '[ &gt; ]'}
              </button>
              <button onClick={nextTrack} className="hover:text-[#ff00ff] hover:scale-110 transition-transform">[&gt;&gt;]</button>
            </div>
            <div className="flex items-center gap-4 text-lg">
              <span className="text-[#ff00ff]">VOL</span>
              <input 
                type="range" 
                min="0" max="1" step="0.01" 
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="flex-1 h-4 bg-[#0ff] appearance-none cursor-pointer"
              />
            </div>
          </div>
        </aside>

        {/* Main Game Area */}
        <main className="flex-1 flex items-center justify-center relative">
          <div 
            className="w-[600px] h-[600px] border-4 border-[#ff00ff] relative bg-black"
            style={{
              boxShadow: '0 0 30px #ff00ff, inset 0 0 30px #0ff'
            }}
          >
            {/* Grid Lines for CRT effect */}
            <div className="absolute inset-0 opacity-20 pointer-events-none"
                 style={{
                   backgroundImage: 'linear-gradient(#0ff 1px, transparent 1px), linear-gradient(90deg, #0ff 1px, transparent 1px)',
                   backgroundSize: '30px 30px'
                 }}
            />

            {/* Snake */}
            {snake.map((segment, index) => (
              <div
                key={index}
                className="absolute bg-[#0ff]"
                style={{
                  left: `${(segment.x / GRID_SIZE) * 100}%`,
                  top: `${(segment.y / GRID_SIZE) * 100}%`,
                  width: `${(1 / GRID_SIZE) * 100}%`,
                  height: `${(1 / GRID_SIZE) * 100}%`,
                  boxShadow: '0 0 15px #0ff',
                  border: '1px solid #fff'
                }}
              />
            ))}

            {/* Food */}
            <div
              className="absolute bg-[#ff00ff]"
              style={{
                left: `${(food.x / GRID_SIZE) * 100}%`,
                top: `${(food.y / GRID_SIZE) * 100}%`,
                width: `${(1 / GRID_SIZE) * 100}%`,
                height: `${(1 / GRID_SIZE) * 100}%`,
                boxShadow: '0 0 20px #ff00ff',
                animation: 'pulse 1s infinite'
              }}
            />

            {/* Overlays */}
            {!isGameRunning && !gameOver && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center border-4 border-[#0ff] m-8 backdrop-blur-sm">
                <h2 className="text-3xl mb-6 glitch text-[#ff00ff] font-bold" data-text="AWAITING_INPUT">AWAITING_INPUT</h2>
                <p className="mb-10 text-lg animate-pulse">&gt;&gt; PRESS [ENTER] TO INITIALIZE</p>
                <button 
                  onClick={() => setIsGameRunning(true)}
                  className="px-10 py-4 bg-[#0ff] text-black hover:bg-[#ff00ff] hover:text-white font-bold text-xl transition-colors shadow-[0_0_20px_#0ff]"
                >
                  EXECUTE
                </button>
              </div>
            )}

            {gameOver && (
              <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center border-4 border-[#ff00ff] m-8 backdrop-blur-sm">
                <h2 className="text-4xl mb-4 glitch text-[#ff00ff] font-bold" data-text="FATAL_ERROR">FATAL_ERROR</h2>
                <p className="text-xl mb-10 text-[#0ff]">CYCLES_SURVIVED: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-10 py-4 border-4 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black font-bold text-xl transition-colors shadow-[0_0_20px_#ff00ff]"
                >
                  REBOOT_SYSTEM
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
      
      <audio 
        ref={audioRef} 
        src={TRACKS[currentTrackIndex].url} 
        onEnded={nextTrack}
      />
    </div>
  );
}
