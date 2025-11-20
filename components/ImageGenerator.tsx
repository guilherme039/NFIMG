import React, { useState } from 'react';
import { generateHighQualityImage } from '../services/geminiService';
import { ImageSize } from '../types';
import { Button } from './Button';
import { ImagePlus, AlertCircle, Key, Download, Layers, Zap } from 'lucide-react';
import { clsx } from 'clsx';

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<ImageSize>(ImageSize.Size1K);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showKeyAuth, setShowKeyAuth] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    setShowKeyAuth(false);

    try {
      const result = await generateHighQualityImage(prompt, size);
      setGeneratedImage(result);
    } catch (err: any) {
      if (err.message === "API_KEY_REQUIRED") {
        setShowKeyAuth(true);
      } else {
        setError(err.message || "Failed to generate image.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthClick = async () => {
    try {
      if (window.aistudio?.openSelectKey) {
         await window.aistudio.openSelectKey();
         setShowKeyAuth(false);
      }
    } catch (e) {
      console.error("Key selection failed", e);
      setError("Failed to select API Key.");
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `generated-image-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
      <div className="bg-panel rounded-2xl shadow-2xl shadow-black/50 border border-white/5 overflow-hidden backdrop-blur-md">
        {/* Header */}
        <div className="p-6 border-b border-white/5 bg-white/[0.02] flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
                <ImagePlus className="w-5 h-5 text-neon-cyan" />
              </div>
              Pro Image Generation
            </h2>
            <p className="text-sm text-slate-400 mt-2 font-light tracking-wide">
              Generate high-fidelity assets using Nano Banana Pro engine.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 border border-white/5 rounded-full px-3 py-1 bg-[#0A0A0F]">
            <Zap className="w-3 h-3 text-yellow-500" />
            <span>High Consumption Mode</span>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Controls */}
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-neon-cyan uppercase tracking-widest ml-1">Input Prompt</label>
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-lg opacity-0 group-hover:opacity-20 transition duration-500 blur"></div>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your vision..."
                  className="relative w-full bg-[#0A0A0F] text-white rounded-lg border border-white/10 px-5 py-4 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 outline-none min-h-[120px] resize-none placeholder:text-slate-600 font-light text-lg"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
              <div className="space-y-2 w-full sm:w-auto">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Layers className="w-3 h-3" /> Resolution
                </label>
                <div className="flex bg-[#0A0A0F] p-1.5 rounded-xl border border-white/10 w-full sm:w-auto">
                  {Object.values(ImageSize).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={clsx(
                        "px-6 py-2 text-xs font-bold rounded-lg transition-all w-full sm:w-auto",
                        size === s 
                          ? "bg-white/10 text-white shadow-[0_0_10px_rgba(255,255,255,0.1)] border border-white/10" 
                          : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="flex-1 w-full text-right">
                <Button 
                  onClick={handleGenerate} 
                  isLoading={isLoading}
                  disabled={!prompt.trim()}
                  className="w-full sm:w-auto shadow-[0_0_30px_-5px_rgba(34,211,238,0.3)]"
                  icon={<ImagePlus className="w-4 h-4" />}
                >
                  Initialize Generation
                </Button>
              </div>
            </div>
          </div>

          {/* Auth Alert */}
          {showKeyAuth && (
            <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-5 flex items-start gap-4 animate-fade-in">
              <div className="bg-amber-500/10 rounded-full p-2 text-amber-500 shrink-0 shadow-[0_0_15px_-3px_rgba(245,158,11,0.2)]">
                <Key className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-amber-500 font-bold mb-1 tracking-wide">Authentication Required</h3>
                <p className="text-amber-200/70 text-sm mb-4 font-light">
                  Access to Nano Banana Pro requires a verified billing project.
                  <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline ml-1 hover:text-amber-400">Documentation</a>.
                </p>
                <Button variant="outline" onClick={handleAuthClick} className="border-amber-500/50 text-amber-500 hover:bg-amber-500/10 hover:text-amber-400">
                  Authorize API Key
                </Button>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-4 bg-red-950/20 text-red-400 rounded-lg border border-red-500/30 flex items-center gap-3 animate-fade-in">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}

          {/* Result Area */}
          <div className="border-t border-white/5 pt-8 space-y-4">
            <div className={clsx(
              "w-full rounded-xl overflow-hidden min-h-[400px] flex items-center justify-center relative group transition-all duration-500",
              !generatedImage ? "bg-[#0A0A0F] border-2 border-dashed border-white/10" : "bg-black border border-white/10 shadow-2xl"
            )}>
              {generatedImage ? (
                <img src={generatedImage} alt="Generated" className="w-full h-auto max-h-[600px] object-contain" />
              ) : (
                <div className="text-center p-8">
                  {isLoading ? (
                    <div className="flex flex-col items-center gap-6">
                      <div className="relative">
                        <div className="w-20 h-20 border-4 border-cyan-900/30 border-t-cyan-500 rounded-full animate-spin shadow-[0_0_30px_-5px_rgba(34,211,238,0.4)]"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                           <ImagePlus className="w-8 h-8 text-cyan-500 animate-pulse" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-cyan-400 font-mono text-sm tracking-widest animate-pulse">PROCESSING...</p>
                        <p className="text-slate-500 text-xs">Allocating GPU resources</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-slate-600 group-hover:text-slate-500 transition-colors">
                      <ImagePlus className="w-20 h-20 mx-auto mb-4 opacity-20" />
                      <p className="font-light tracking-wide">Awaiting input parameters</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            {generatedImage && (
               <div className="flex justify-end animate-fade-in">
                  <Button variant="primary" onClick={handleDownload} icon={<Download className="w-4 h-4" />}>
                    Download Asset
                  </Button>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};