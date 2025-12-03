import React, { useState } from 'react';
import { Experience } from './components/Experience';
import { TreeMode } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<TreeMode>(TreeMode.SCATTERED);

  const toggleMode = () => {
    setMode((prev) => (prev === TreeMode.SCATTERED ? TreeMode.TREE_SHAPE : TreeMode.SCATTERED));
  };

  return (
    <div className="w-full h-full bg-black relative">
      <Experience mode={mode} />

      {/* Overlay UI */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10">
        
        {/* Header */}
        <header className="flex flex-col items-center md:items-start space-y-2 animate-fade-in-down">
          <h2 className="text-white/60 tracking-[0.3em] text-xs uppercase font-sans">Arix Signature Collection</h2>
          <h1 className="text-5xl md:text-7xl font-[Cinzel] text-gold-gradient drop-shadow-lg text-center md:text-left leading-tight">
            Merry <span className="font-[Playfair Display] italic text-emerald-500">Christmas</span>
          </h1>
        </header>

        {/* Controls */}
        <div className="flex flex-col items-center pointer-events-auto space-y-6">
          <button 
            onClick={toggleMode}
            className="group relative px-8 py-4 bg-black/60 border border-white/10 overflow-hidden transition-all duration-500 hover:border-amber-400/80 backdrop-blur-md rounded-sm shadow-2xl"
          >
            <span className="absolute inset-0 w-full h-full bg-amber-400/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></span>
            <span className="relative font-[Cinzel] text-amber-100 tracking-[0.2em] text-sm group-hover:text-amber-400 transition-colors">
              {mode === TreeMode.SCATTERED ? "ASSEMBLE THE TREE" : "SCATTER THE MAGIC"}
            </span>
          </button>
          
          <p className="text-white/30 text-xs tracking-widest font-sans max-w-xs text-center">
            INTERACTIVE WEB EXPERIENCE<br/>DRAG TO ROTATE • SCROLL TO ZOOM
          </p>
        </div>
      </div>
      
      {/* Decorative Borders */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none border-[1px] border-white/5 m-4 box-border rounded-lg hidden md:block"></div>
    </div>
  );
};

export default App;