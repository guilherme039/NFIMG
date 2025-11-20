import React, { useState, useEffect } from 'react';
import { generateNSFWImage, checkAPIHealth, NSFWGenerationParams, GenerationResult, APIHealth } from '../services/nsfwService';
import { NSFWStyle, NSFWPose, NSFWDetails, NSFWQuality } from '../types';
import { Button } from './Button';
import { CharacterSelector } from './CharacterSelector';
import { ImagePlus, AlertCircle, Download, Settings, Zap, Activity, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

export const NSFWGenerator: React.FC = () => {
    // Estado da API
    const [apiHealth, setApiHealth] = useState<APIHealth | null>(null);
    const [checkingAPI, setCheckingAPI] = useState(true);

    // Parâmetros de geração
    const [character, setCharacter] = useState('Bella');
    const [customPrompt, setCustomPrompt] = useState('');
    const [style, setStyle] = useState<NSFWStyle>(NSFWStyle.REALISTA);
    const [pose, setPose] = useState<NSFWPose>(NSFWPose.FRONTAL);
    const [details, setDetails] = useState<NSFWDetails>(NSFWDetails.EXPLICITO);
    const [quality, setQuality] = useState<NSFWQuality>(NSFWQuality.ULTRA);

    // Parâmetros avançados
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [steps, setSteps] = useState(30);
    const [cfgScale, setCfgScale] = useState(7);
    const [seed, setSeed] = useState(-1);

    // Estado de geração
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastPrompt, setLastPrompt] = useState<string>('');

    useEffect(() => {
        checkAPI();
    }, []);

    const checkAPI = async () => {
        setCheckingAPI(true);
        try {
            const health = await checkAPIHealth();
            setApiHealth(health);
            if (!health.sd_webui_connected) {
                setError('Stable Diffusion WebUI não está conectado. Inicie o WebUI com --api');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setCheckingAPI(false);
        }
    };

    const handleGenerate = async () => {
        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        const params: NSFWGenerationParams = {
            personagem: character,
            prompt_custom: character === 'Custom' ? customPrompt : undefined,
            estilo: style,
            pose: pose,
            detalhes: details,
            qualidade: quality,
            steps: steps,
            cfg_scale: cfgScale,
            seed: seed,
        };

        try {
            const result: GenerationResult = await generateNSFWImage(params);

            if (result.success && result.image) {
                setGeneratedImage(result.image);
                setLastPrompt(result.prompt || '');
                if (result.seed) {
                    setSeed(result.seed);
                }
            } else {
                setError(result.error || 'Erro ao gerar imagem');
            }
        } catch (err: any) {
            setError(err.message || 'Erro desconhecido');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = () => {
        if (generatedImage) {
            const link = document.createElement('a');
            link.href = generatedImage;
            link.download = `nsfw-${character}-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="max-w-6xl mx-auto w-full">
            <div className="bg-panel rounded-2xl shadow-2xl shadow-black/50 border border-white/5 overflow-hidden backdrop-blur-md">
                {/* Header */}
                <div className="p-6 border-b border-white/5 bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-cyan-500/10">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-pink-500/10 border border-pink-500/20">
                                    <Sparkles className="w-5 h-5 text-pink-400" />
                                </div>
                                NSFW Anime Generator
                            </h2>
                            <p className="text-sm text-slate-400 mt-2 font-light tracking-wide">
                                Geração de imagens NSFW estilo anime usando Stable Diffusion
                            </p>
                        </div>

                        {/* Status da API */}
                        <div className="flex items-center gap-2">
                            {checkingAPI ? (
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <div className="animate-spin rounded-full h-3 w-3 border-b border-cyan-500"></div>
                                    Verificando...
                                </div>
                            ) : apiHealth?.sd_webui_connected ? (
                                <div className="flex items-center gap-2 text-xs text-green-400 border border-green-500/30 rounded-full px-3 py-1 bg-green-500/10">
                                    <Activity className="w-3 h-3" />
                                    API Online
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 text-xs text-red-400 border border-red-500/30 rounded-full px-3 py-1 bg-red-500/10">
                                    <AlertCircle className="w-3 h-3" />
                                    API Offline
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-8 space-y-6">
                    {/* Error Alert */}
                    {error && (
                        <div className="p-4 bg-red-950/20 text-red-400 rounded-lg border border-red-500/30 flex items-center gap-3 animate-fade-in">
                            <AlertCircle className="w-5 h-5" />
                            <div className="flex-1">{error}</div>
                            <Button variant="outline" onClick={checkAPI} className="text-xs">
                                Reconectar
                            </Button>
                        </div>
                    )}

                    {/* Character Selector */}
                    <CharacterSelector selectedCharacter={character} onSelect={setCharacter} />

                    {/* Custom Prompt (se Custom selecionado) */}
                    {character === 'Custom' && (
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neon-cyan uppercase tracking-widest ml-1">
                                Prompt Customizado
                            </label>
                            <textarea
                                value={customPrompt}
                                onChange={(e) => setCustomPrompt(e.target.value)}
                                placeholder="Descreva o personagem customizado..."
                                className="w-full bg-[#0A0A0F] text-white rounded-lg border border-white/10 px-5 py-4 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 outline-none min-h-[100px] resize-none placeholder:text-slate-600"
                            />
                        </div>
                    )}

                    {/* Configurações Principais */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Estilo */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Estilo</label>
                            <div className="flex gap-2">
                                {Object.values(NSFWStyle).map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => setStyle(s)}
                                        className={clsx(
                                            "flex-1 px-4 py-2 text-xs font-bold rounded-lg transition-all",
                                            style === s
                                                ? "bg-pink-500/20 text-pink-400 border border-pink-500/50"
                                                : "bg-[#0A0A0F] text-slate-500 border border-white/10 hover:border-pink-500/30"
                                        )}
                                    >
                                        {s.replace('_', ' ').toUpperCase()}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Pose */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Pose</label>
                            <div className="grid grid-cols-2 gap-2">
                                {Object.values(NSFWPose).map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setPose(p)}
                                        className={clsx(
                                            "px-4 py-2 text-xs font-bold rounded-lg transition-all",
                                            pose === p
                                                ? "bg-purple-500/20 text-purple-400 border border-purple-500/50"
                                                : "bg-[#0A0A0F] text-slate-500 border border-white/10 hover:border-purple-500/30"
                                        )}
                                    >
                                        {p.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Detalhes */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Detalhes</label>
                            <div className="flex gap-2">
                                {Object.values(NSFWDetails).map((d) => (
                                    <button
                                        key={d}
                                        onClick={() => setDetails(d)}
                                        className={clsx(
                                            "flex-1 px-4 py-2 text-xs font-bold rounded-lg transition-all",
                                            details === d
                                                ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50"
                                                : "bg-[#0A0A0F] text-slate-500 border border-white/10 hover:border-cyan-500/30"
                                        )}
                                    >
                                        {d.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Qualidade */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Qualidade</label>
                            <div className="flex gap-2">
                                {Object.values(NSFWQuality).map((q) => (
                                    <button
                                        key={q}
                                        onClick={() => setQuality(q)}
                                        className={clsx(
                                            "flex-1 px-4 py-2 text-xs font-bold rounded-lg transition-all",
                                            quality === q
                                                ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/50"
                                                : "bg-[#0A0A0F] text-slate-500 border border-white/10 hover:border-yellow-500/30"
                                        )}
                                    >
                                        {q.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Configurações Avançadas */}
                    <div className="border-t border-white/5 pt-6">
                        <button
                            onClick={() => setShowAdvanced(!showAdvanced)}
                            className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors mb-4"
                        >
                            <Settings className="w-4 h-4" />
                            Configurações Avançadas
                            <span className="text-xs">{showAdvanced ? '▼' : '▶'}</span>
                        </button>

                        {showAdvanced && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
                                <div className="space-y-2">
                                    <label className="text-xs text-slate-500">Steps: {steps}</label>
                                    <input
                                        type="range"
                                        min="20"
                                        max="50"
                                        value={steps}
                                        onChange={(e) => setSteps(Number(e.target.value))}
                                        className="w-full"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs text-slate-500">CFG Scale: {cfgScale}</label>
                                    <input
                                        type="range"
                                        min="5"
                                        max="15"
                                        step="0.5"
                                        value={cfgScale}
                                        onChange={(e) => setCfgScale(Number(e.target.value))}
                                        className="w-full"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs text-slate-500">Seed (-1 = random)</label>
                                    <input
                                        type="number"
                                        value={seed}
                                        onChange={(e) => setSeed(Number(e.target.value))}
                                        className="w-full bg-[#0A0A0F] text-white rounded-lg border border-white/10 px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Botão Gerar */}
                    <div className="flex justify-center">
                        <Button
                            onClick={handleGenerate}
                            isLoading={isLoading}
                            disabled={!apiHealth?.sd_webui_connected || (character === 'Custom' && !customPrompt.trim())}
                            className="w-full md:w-auto shadow-[0_0_30px_-5px_rgba(236,72,153,0.5)]"
                            icon={<ImagePlus className="w-4 h-4" />}
                        >
                            Gerar Imagem NSFW
                        </Button>
                    </div>

                    {/* Resultado */}
                    <div className="border-t border-white/5 pt-6 space-y-4">
                        <div className={clsx(
                            "w-full rounded-xl overflow-hidden min-h-[500px] flex items-center justify-center relative",
                            !generatedImage ? "bg-[#0A0A0F] border-2 border-dashed border-white/10" : "bg-black border border-white/10 shadow-2xl"
                        )}>
                            {generatedImage ? (
                                <img src={generatedImage} alt="Generated NSFW" className="w-full h-auto max-h-[700px] object-contain" />
                            ) : (
                                <div className="text-center p-8">
                                    {isLoading ? (
                                        <div className="flex flex-col items-center gap-6">
                                            <div className="relative">
                                                <div className="w-20 h-20 border-4 border-pink-900/30 border-t-pink-500 rounded-full animate-spin shadow-[0_0_30px_-5px_rgba(236,72,153,0.4)]"></div>
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <Sparkles className="w-8 h-8 text-pink-500 animate-pulse" />
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-pink-400 font-mono text-sm tracking-widest animate-pulse">GERANDO...</p>
                                                <p className="text-slate-500 text-xs">Isso pode levar 30-60 segundos</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-slate-600">
                                            <Sparkles className="w-20 h-20 mx-auto mb-4 opacity-20" />
                                            <p className="font-light tracking-wide">Configure os parâmetros e clique em Gerar</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Ações e Info */}
                        {generatedImage && (
                            <div className="space-y-3 animate-fade-in">
                                <div className="flex justify-between items-center">
                                    <Button variant="primary" onClick={handleDownload} icon={<Download className="w-4 h-4" />}>
                                        Download
                                    </Button>
                                    <div className="text-xs text-slate-500">
                                        Seed: {seed}
                                    </div>
                                </div>

                                {lastPrompt && (
                                    <details className="bg-[#0A0A0F] rounded-lg border border-white/10 p-4">
                                        <summary className="text-xs text-slate-400 cursor-pointer hover:text-cyan-400 transition-colors">
                                            Ver Prompt Completo
                                        </summary>
                                        <p className="text-xs text-slate-500 mt-2 font-mono leading-relaxed">
                                            {lastPrompt}
                                        </p>
                                    </details>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
