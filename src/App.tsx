import { MusicPlayer } from './components/MusicPlayer';
import { SnakeGame } from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-cyan-400 font-terminal flex flex-col relative overflow-hidden">
      
      {/* Glitch overlays */}
      <div className="absolute inset-0 z-0 pointer-events-none static-noise" />
      <div className="absolute inset-0 z-0 pointer-events-none scanlines" />

      {/* Header */}
      <header className="relative z-10 border-b-4 border-fuchsia-500 bg-black py-4 px-8 flex flex-col items-center justify-center text-center">
        <h1 
          className="text-2xl md:text-3xl font-pixel uppercase tracking-widest text-white glitch-text mb-2" 
          data-text="SYS.GRID_RUNNER"
        >
          SYS.GRID_RUNNER
        </h1>
        <p className="text-cyan-400 font-terminal text-lg uppercase tracking-[0.3em] bg-fuchsia-500/20 px-2 py-1">
          &gt; STATUS: SIMULATION ONLINE
        </p>
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-[1024px] mx-auto flex-1 flex flex-col md:flex-row items-stretch justify-center gap-6 z-10 relative p-6">
        
        {/* Left/Game Area */}
        <section className="flex-1 w-full flex justify-center order-2 md:order-1 flex-col gap-6">
          <SnakeGame />
        </section>

        {/* Right/Side Panel */}
        <aside className="w-full md:w-72 flex flex-col gap-6 order-1 md:order-2">
          
          <div className="border-2 border-cyan-400 bg-black p-5 flex flex-col justify-center items-start text-left hidden md:flex shadow-[4px_4px_0_theme(colors.cyan.700)]">
            <h1 className="text-xl uppercase tracking-widest text-fuchsia-500 mb-2 font-pixel border-b-2 border-fuchsia-500 pb-2 w-full">
              DIAGNOSTICS
            </h1>
            <ul className="text-lg font-terminal text-cyan-400 space-y-1 mt-2 w-full">
              <li className="flex justify-between"><span>CPU:</span> <span className="text-white">98.4%</span></li>
              <li className="flex justify-between"><span>MEM:</span> <span className="text-white">ERR_OVERFLOW</span></li>
              <li className="flex justify-between"><span>LINK:</span> <span className="text-fuchsia-500 animate-pulse">UNSTABLE</span></li>
            </ul>
          </div>

          <MusicPlayer />
          
        </aside>
      </main>

    </div>
  );
}
