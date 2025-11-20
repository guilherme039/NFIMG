import React, { useState } from 'react';
import { AppMode } from './types';
import { ImageEditor } from './components/ImageEditor';
import { ImageGenerator } from './components/ImageGenerator';
import { SearchAssistant } from './components/SearchAssistant';
import { NSFWGenerator } from './components/NSFWGenerator';
import { Wand2, ImagePlus, Globe, Cpu, Sparkles, Flame } from 'lucide-react';
import { clsx } from 'clsx';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.NSFW);

  const navItems = [
    { id: AppMode.GENERATE, label: 'Generate', icon: <ImagePlus className="w-5 h-5" /> },
    { id: AppMode.EDIT, label: 'Edit', icon: <Wand2 className="w-5 h-5" /> },
    { id: AppMode.SEARCH, label: 'Search', icon: <Globe className="w-5 h-5" /> },
    { id: AppMode.NSFW, label: 'NSFW Anime', icon: <Flame className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Header - Glassmorphism */}
      <header className="bg-[#05050A]/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 group cursor-default">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-neon-cyan to-neon-purple rounded-xl opacity-50 blur group-hover:opacity-80 transition duration-1000 group-hover:duration-200 animate-pulse-slow"></div>
              <div className="relative w-10 h-10 bg-[#0A0A0F] rounded-xl flex items-center justify-center border border-white/10 shadow-2xl">
                <Cpu className="w-6 h-6 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 leading-tight tracking-tight flex items-center gap-2">
                NFWIMG <span className="text-xs px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-400 font-mono border border-pink-500/30">AI</span>
              </h1>
              <p className="text-[10px] text-pink-400/80 font-medium uppercase tracking-[0.2em] flex items-center gap-1">
                <Sparkles className="w-2 h-2" /> NSFW Anime Generator v1.0
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col">
        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <nav className="flex justify-center mb-10">
            <div className="bg-panel border border-white/5 p-1 rounded-2xl inline-flex relative backdrop-blur-sm shadow-2xl shadow-black/50">
              {navItems.map((item) => {
                const isActive = mode === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setMode(item.id)}
                    className={clsx(
                      "relative px-6 py-3 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 z-10",
                      isActive ? "text-white" : "text-slate-500 hover:text-slate-300"
                    )}
                  >
                    {isActive && (
                      <div className="absolute inset-0 bg-white/5 rounded-xl border border-white/10 shadow-[0_0_15px_-3px_rgba(255,255,255,0.1)]" />
                    )}
                    <span className={clsx("relative z-10", isActive && "text-neon-cyan drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]")}>
                      {item.icon}
                    </span>
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Content Area */}
          <div className="animate-fade-in">
            {mode === AppMode.GENERATE && <ImageGenerator />}
            {mode === AppMode.EDIT && <ImageEditor />}
            {mode === AppMode.SEARCH && <SearchAssistant />}
            {mode === AppMode.NSFW && <NSFWGenerator />}
          </div>
        </div>
      </main>

      <footer className="py-8 text-center text-xs text-slate-700 border-t border-white/5 bg-[#020205]">
        <p className="font-mono">SYSTEM STATUS: ONLINE // NFWIMG AI v1.0</p>
      </footer>
    </div>
  );
};

export default App;