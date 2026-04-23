import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

// "Dummy AI generated music" via SoundHelix (algorithmic music generator)
const TRACKS = [
  {
    id: 1,
    title: "Synth Sequence Alpha",
    artist: "AI Gen 01",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: 2,
    title: "Neon Pulse Beta",
    artist: "AI Gen 02",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: 3,
    title: "Glitch Vector Gamma",
    artist: "AI Gen 03",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3", // Using song-9 as it's typically faster paced
  }
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch((err) => {
          console.error("Autoplay prevented or audio error:", err);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  return (
    <div className="w-full border-2 border-fuchsia-500 bg-black p-5 flex flex-col gap-4 font-terminal shadow-[4px_4px_0_theme(colors.fuchsia.800)] relative">
      
      {/* Glitch Tape/Header Line */}
      <div className="absolute top-0 left-0 w-full h-[2px] bg-fuchsia-500" />
      
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onEnded={playNext}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      
      <h2 className="text-lg font-pixel uppercase tracking-widest text-cyan-400 mb-2">AUDIO_NODE</h2>

      {/* Playlist / Track Info */}
      <div className="space-y-0 border border-fuchsia-500 bg-fuchsia-500/10 p-2">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 border-2 border-cyan-400 bg-black flex items-center justify-center shrink-0">
            {isPlaying ? (
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-6 bg-cyan-400 animate-pulse" style={{ animationDelay: '50ms' }} />
                <div className="w-1.5 h-8 bg-cyan-400 animate-pulse" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-4 bg-cyan-400 animate-pulse" style={{ animationDelay: '300ms' }} />
              </div>
            ) : (
              <Music className="text-fuchsia-500" size={24} />
            )}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xl font-terminal text-white truncate uppercase">{currentTrack.title}</p>
            <p className="text-sm text-fuchsia-400 uppercase truncate font-pixel tracking-widest mt-1">[{currentTrack.artist}]</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mt-4 bg-black border border-cyan-400 p-2">
        <div className="flex items-center gap-4">
          <button 
            onClick={playPrev}
            className="text-cyan-400 hover:text-black hover:bg-cyan-400 transition-colors p-1 border border-transparent hover:border-cyan-400"
          >
            <SkipBack size={20} />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-12 h-12 bg-cyan-400 flex items-center justify-center text-black border-2 border-cyan-400 hover:bg-black hover:text-cyan-400 transition-colors"
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
          </button>
          
          <button 
            onClick={playNext}
            className="text-cyan-400 hover:text-black hover:bg-cyan-400 transition-colors p-1 border border-transparent hover:border-cyan-400"
          >
            <SkipForward size={20} />
          </button>
        </div>

        {/* Volume */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="text-fuchsia-500 hover:text-white transition-colors"
          >
            {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          
          <div className="w-24 h-4 bg-black border border-fuchsia-500 relative flex items-center group cursor-pointer overflow-hidden p-0.5">
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(Number(e.target.value));
                if (Number(e.target.value) > 0) setIsMuted(false);
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div 
              className="h-full bg-fuchsia-500" 
              style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
