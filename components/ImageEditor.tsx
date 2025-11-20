import React, { useState, useRef } from 'react';
import { editImage } from '../services/geminiService';
import { Button } from './Button';
import { Upload, Wand2, ArrowRight, Image as ImageIcon, X, Sparkles, Download } from 'lucide-react';
import { clsx } from 'clsx';

export const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/png');
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMimeType(file.type);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        setOriginalImage(base64Data);
        setEditedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!originalImage || !prompt.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await editImage(originalImage, prompt, mimeType);
      setEditedImage(result);
    } catch (err: any) {
      setError(err.message || "Failed to edit image.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (editedImage) {
      const link = document.createElement('a');
      link.href = editedImage;
      link.download = `edited-image-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const clearImages = () => {
    setOriginalImage(null);
    setEditedImage(null);
    setPrompt('');
    setError(null);
    setMimeType('image/png');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-6xl mx-auto w-full">
      <div className="bg-panel rounded-2xl shadow-2xl shadow-black/50 border border-white/5 overflow-hidden backdrop-blur-md">
        <div className="p-6 border-b border-white/5 bg-white/[0.02]">
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-lg bg-fuchsia-500/10 border border-fuchsia-500/20">
              <Wand2 className="w-5 h-5 text-neon-purple" />
            </div>
            Magic Editor
          </h2>
          <p className="text-sm text-slate-400 mt-2 font-light">
            Modify reality using natural language commands.
          </p>
        </div>

        <div className="p-8">
          {!originalImage ? (
            <div 
              className="border-2 border-dashed border-white/10 rounded-xl p-16 flex flex-col items-center justify-center text-center cursor-pointer hover:border-neon-purple/50 hover:bg-fuchsia-500/5 transition-all duration-300 group"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-20 h-20 bg-[#0A0A0F] border border-white/10 group-hover:border-neon-purple/30 text-slate-400 group-hover:text-neon-purple rounded-full flex items-center justify-center mb-6 shadow-lg transition-all">
                <Upload className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-medium text-white mb-2 group-hover:text-neon-purple transition-colors">Upload Source Material</h3>
              <p className="text-slate-500 text-sm mb-6">JPG, PNG, WEBP supported</p>
              <Button variant="secondary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                Select File
              </Button>
              <input 
                ref={fileInputRef} 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange} 
              />
            </div>
          ) : (
            <div className="space-y-8 animate-fade-in">
              <div className="flex flex-col lg:flex-row gap-8 items-start">
                {/* Original */}
                <div className="flex-1 w-full space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Source</span>
                    <button onClick={clearImages} className="text-slate-500 hover:text-red-400 transition-colors p-1">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-[#0A0A0F] border border-white/10 group shadow-lg">
                    <img 
                      src={`data:${mimeType};base64,${originalImage}`} 
                      alt="Original" 
                      className="w-full h-full object-contain" 
                    />
                  </div>
                </div>

                {/* Arrow */}
                <div className="w-full lg:w-12 flex lg:hidden justify-center items-center py-2">
                  <ArrowRight className="text-slate-600 rotate-90 lg:rotate-0" />
                </div>
                <div className="hidden lg:flex h-full pt-[20%] text-slate-700">
                   <ArrowRight className="w-8 h-8 opacity-20" />
                </div>

                {/* Result */}
                <div className="flex-1 w-full space-y-3">
                   <span className="text-xs font-bold text-neon-purple uppercase tracking-widest flex items-center gap-2">
                     <Sparkles className="w-3 h-3" /> Output
                   </span>
                   <div className={clsx(
                     "relative aspect-square rounded-xl overflow-hidden bg-[#0A0A0F] border border-white/10 flex items-center justify-center shadow-lg transition-all",
                     isLoading && "border-neon-purple/30 shadow-[0_0_30px_-5px_rgba(217,70,239,0.15)]"
                   )}>
                      {editedImage ? (
                        <img src={editedImage} alt="Edited" className="w-full h-full object-contain" />
                      ) : (
                        <div className="text-center p-6">
                           {isLoading ? (
                             <div className="flex flex-col items-center gap-4">
                               <div className="relative">
                                  <div className="absolute inset-0 bg-neon-purple blur-xl opacity-20 animate-pulse"></div>
                                  <Wand2 className="w-10 h-10 text-neon-purple animate-bounce relative z-10" />
                               </div>
                               <p className="text-sm text-neon-purple font-mono tracking-wider">TRANSFORMING...</p>
                             </div>
                           ) : (
                             <div className="flex flex-col items-center gap-3 text-slate-700">
                               <ImageIcon className="w-16 h-16 opacity-20" />
                               <p className="text-sm font-light">Target visual output</p>
                             </div>
                           )}
                        </div>
                      )}
                   </div>
                   
                   {editedImage && (
                      <div className="flex justify-end animate-fade-in">
                         <Button variant="secondary" onClick={handleDownload} icon={<Download className="w-4 h-4" />}>
                           Download Result
                         </Button>
                      </div>
                   )}
                </div>
              </div>

              {/* Input Bar */}
              <div className="bg-[#0A0A0F] p-1.5 rounded-2xl border border-white/10 flex flex-col sm:flex-row gap-2 items-center shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-neon-purple to-transparent opacity-50"></div>
                <div className="flex-1 w-full">
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Command: Add a cybernetic visor, Make it vaporwave style..."
                    className="w-full bg-transparent text-white px-4 py-3 outline-none placeholder:text-slate-600 font-light"
                  />
                </div>
                <Button 
                  onClick={handleEdit} 
                  isLoading={isLoading} 
                  variant="secondary"
                  disabled={!prompt.trim()}
                  className="w-full sm:w-auto rounded-xl"
                  icon={<Wand2 className="w-4 h-4" />}
                >
                  Execute
                </Button>
              </div>
              
              {error && (
                 <div className="p-4 bg-red-950/20 text-red-400 rounded-lg border border-red-500/30 flex items-center gap-2">
                   <X className="w-4 h-4" />
                   {error}
                 </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};